import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db/prisma";

const maxAttempts = 6;
const limit = 10;
const leaseMs = 2 * 60 * 1000;

export function notificationWorkerAuthorized(header: string | null, token: string) {
  if (!header?.startsWith("Bearer ")) return false;
  const expected = Buffer.from(token);
  const actual = Buffer.from(header.slice(7));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function processLeadNotifications(config: { relay: URL; secret: string }) {
  const now = new Date();
  const claimToken = randomUUID();
  const expired = await prisma.leadNotificationOutbox.updateMany({
    where: { status: "SENDING", leaseUntil: { lte: now }, attempts: { gte: maxAttempts } },
    data: { status: "DEAD", lastError: "lease_expired", claimToken: null, leaseUntil: null },
  });
  const jobs = await prisma.$queryRaw<{ leadId: string; attempts: number }[]>`
    WITH ready AS (
      SELECT "leadId" FROM "LeadNotificationOutbox"
      WHERE "attempts" < ${maxAttempts}
        AND (("status" = 'PENDING' AND "nextAttemptAt" <= ${now})
          OR ("status" = 'SENDING' AND "leaseUntil" <= ${now}))
      ORDER BY "nextAttemptAt", "leadId"
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    UPDATE "LeadNotificationOutbox" AS job
    SET "status" = 'SENDING', "attempts" = job.attempts + 1,
        "leaseUntil" = ${new Date(now.getTime() + leaseMs)}, "claimToken" = ${claimToken}::uuid
    FROM ready WHERE job."leadId" = ready."leadId"
    RETURNING job."leadId", job."attempts"
  `;
  const result = { claimed: jobs.length, sent: 0, retried: 0, dead: expired.count };
  await Promise.all(jobs.map(async (job) => {
    const submission = await prisma.publicLeadSubmission.findFirst({
      where: {
        leadId: job.leadId,
        lead: { deletedAt: null, notification: { status: "SENDING", claimToken } },
        consent: { revokedAt: null },
      },
      select: { referenceCode: true, kind: true },
    });
    let failure: string | null = "submission_unavailable";
    let retryable = false;
    if (submission) {
      const timestamp = String(Math.floor(Date.now() / 1000));
      const body = JSON.stringify({ reference_code: submission.referenceCode, kind: submission.kind });
      const signature = createHmac("sha256", config.secret).update(`${timestamp}.${body}`).digest("hex");
      try {
        const response = await fetch(config.relay, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": job.leadId,
            "X-RTI-Timestamp": timestamp,
            "X-RTI-Signature": `sha256=${signature}`,
          },
          body,
          redirect: "error",
          signal: AbortSignal.timeout(8_000),
          cache: "no-store",
        });
        failure = response.ok ? null : `relay_http_${response.status}`;
        retryable = response.status === 408 || response.status === 429 || response.status >= 500;
        await response.body?.cancel().catch(() => {});
      } catch {
        failure = "relay_unavailable";
        retryable = true;
      }
    }
    const retry = Boolean(failure && retryable && job.attempts < maxAttempts);
    const updated = await prisma.leadNotificationOutbox.updateMany({
      where: { leadId: job.leadId, claimToken, status: "SENDING" },
      data: {
        status: failure ? (retry ? "PENDING" : "DEAD") : "SENT",
        lastError: failure,
        sentAt: failure ? null : new Date(),
        nextAttemptAt: retry ? new Date(Date.now() + 60_000 * 2 ** (job.attempts - 1)) : undefined,
        claimToken: null,
        leaseUntil: null,
      },
    });
    if (updated.count) {
      if (!failure) result.sent++;
      else if (retry) result.retried++;
      else result.dead++;
    }
  }));
  const [pending, dead, oldest] = await Promise.all([
    prisma.leadNotificationOutbox.count({ where: { status: { in: ["PENDING", "SENDING"] } } }),
    prisma.leadNotificationOutbox.count({ where: { status: "DEAD" } }),
    prisma.leadNotificationOutbox.findFirst({
      where: { status: { in: ["PENDING", "SENDING"] } },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true },
    }),
  ]);
  return { ...result, queue: { pending, dead, oldestPendingAt: oldest?.createdAt ?? null } };
}
