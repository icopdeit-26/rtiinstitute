import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import type { PublicLeadKind } from "@prisma/client";
import { getSiteSettings } from "@/lib/cms/settings";
import { prisma } from "@/lib/db/prisma";
import { EMAIL_LEAD_KINDS, isSmtpReady, sendLeadEmail } from "./lead-email";
import {
  getWhatsAppConfig, sendLeadWhatsApp, WHATSAPP_LEAD_KINDS, type DeliveryResult, type WhatsAppConfig,
} from "./whatsapp";

const maxAttempts = 6;
const limit = 10;
const leaseMs = 2 * 60 * 1000;

export function notificationWorkerAuthorized(header: string | null, token: string) {
  if (!header?.startsWith("Bearer ")) return false;
  const expected = Buffer.from(token);
  const actual = Buffer.from(header.slice(7));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

async function sendToRelay(
  config: { relay: URL; secret: string },
  job: { leadId: string },
  submission: { referenceCode: string; kind: PublicLeadKind },
): Promise<DeliveryResult> {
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
    await response.body?.cancel().catch(() => {});
    return {
      failure: response.ok ? null : `relay_http_${response.status}`,
      retryable: response.status === 408 || response.status === 429 || response.status >= 500,
    };
  } catch {
    return { failure: "relay_unavailable", retryable: true };
  }
}

export interface NotificationChannels {
  relay?: { relay: URL; secret: string } | null;
  whatsapp?: (WhatsAppConfig & { to: string }) | null;
  /** Kotak masuk tim. Dipakai bila WhatsApp belum aktif atau gagal permanen. */
  email?: { to: string } | null;
}

/** Kanal WhatsApp beserta penerimanya: nomor WhatsApp resmi yang tersimpan di CMS. */
export async function getWhatsAppChannel(): Promise<NotificationChannels["whatsapp"]> {
  const config = getWhatsAppConfig();
  return config && { ...config, to: (await getSiteSettings()).contact.whatsappNumber };
}

/** Beri tahu tim lewat WhatsApp (TNA/RFQ) atau email setelah respons selesai. Kegagalan tidak memengaruhi pengajuan yang sudah tersimpan. */
export function notifyTeamAfterResponse() {
  if (!getWhatsAppConfig() && !isSmtpReady()) return;
  after(async () => {
    try {
      const whatsapp = await getWhatsAppChannel();
      const email = isSmtpReady() ? { to: (await getSiteSettings()).contact.email } : null;
      const first = await processLeadNotifications({ whatsapp, email });
      if (first.retried > 0) {
        await new Promise((resolve) => setTimeout(resolve, 65_000));
        await processLeadNotifications({ whatsapp, email });
      }
    } catch (error) {
      console.error("Lead notifications failed", { errorType: error instanceof Error ? error.name : "Unknown" });
    }
  });
}

export async function processLeadNotifications(config: NotificationChannels) {
  const now = new Date();
  const claimToken = randomUUID();
  const directKinds: PublicLeadKind[] = config.email ? [...EMAIL_LEAD_KINDS] : config.whatsapp ? [...WHATSAPP_LEAD_KINDS] : [];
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
        AND (${Boolean(config.relay)} OR EXISTS (
          SELECT 1 FROM "PublicLeadSubmission" AS submission
          WHERE submission."leadId" = "LeadNotificationOutbox"."leadId"
            AND submission."kind"::text = ANY(${directKinds}::text[])
        ))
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
      const viaWhatsApp = config.whatsapp && (WHATSAPP_LEAD_KINDS as readonly PublicLeadKind[]).includes(submission.kind);
      const delivery = viaWhatsApp
        ? await sendLeadWhatsApp(config.whatsapp!, { to: config.whatsapp!.to, ...submission })
        : config.relay
          ? await sendToRelay(config.relay, job, submission)
          : config.email
            ? await sendLeadEmail(config.email.to, { leadId: job.leadId, ...submission })
            : { failure: "channel_unavailable", retryable: true };
      ({ failure, retryable } = delivery);
      // Email mengambil alih bila WhatsApp ditolak permanen atau percobaannya habis.
      if (failure && viaWhatsApp && config.email && (!retryable || job.attempts >= maxAttempts)) {
        console.error("WhatsApp lead notification fell back to email", { failure });
        ({ failure, retryable } = await sendLeadEmail(config.email.to, { leadId: job.leadId, ...submission }));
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
