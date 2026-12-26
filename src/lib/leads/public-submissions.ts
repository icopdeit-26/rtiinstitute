import { createHmac, randomBytes } from "node:crypto";
import { Prisma, type LeadSource, type LeadStage, type PublicLeadKind } from "@prisma/client";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getRateLimitClient, readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { getAuthSecret } from "@/lib/auth/secrets";
import { ATTRIBUTION_COOKIE, CONSENT_SESSION_COOKIE, getActiveAnalyticsConsent, sanitizeAttribution } from "@/lib/analytics/server-consent";

export const FREE_EMAIL_DOMAINS = new Set(["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"]);

const legacyRetryWindowMs = 15 * 60 * 1000;
const submissionSelection = {
  payloadDigest: true,
  referenceCode: true,
  formRecordId: true,
  organization: true,
  lead: { select: { code: true, deletedAt: true } },
  consent: { select: { revokedAt: true } },
} satisfies Prisma.PublicLeadSubmissionSelect;

class SubmissionConflict extends Error {}

/** HMAC untuk kunci idempoten, sidik jari isi formulir, dan sidik jari IP. Nilai aslinya tidak disimpan. */
export function formDigest(...parts: string[]): string {
  return createHmac("sha256", getAuthSecret("AUTH_RATE_LIMIT_SECRET"))
    .update(JSON.stringify(parts)).digest("hex");
}

export async function readPublicForm(request: Request, maxBytes: number, namespace = "public-forms") {
  requireSameOrigin(request);
  const clientIp = getRateLimitClient(request);
  await checkRateLimit(namespace, [clientIp], { limit: 120, windowSeconds: 600 });
  return { body: await readJsonBody(request, maxBytes), clientIp };
}

export function publicConsentFingerprint(clientIp: string) {
  return formDigest("request-ip", clientIp).slice(0, 32);
}

export function formError(error: unknown, message: string, route: string) {
  if (error instanceof SubmissionConflict) {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }
  const securityResponse = requestSecurityResponse(error);
  if (securityResponse) return securityResponse;
  console.error("Public form failed", { route, errorType: error instanceof Error ? error.name : "Unknown" });
  return NextResponse.json({ error: message }, { status: 500 });
}

async function readAttribution(policyVersion: string) {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ATTRIBUTION_COOKIE)?.value;
  if (!raw || raw.length > 2048) return undefined;
  if (!await getActiveAnalyticsConsent(cookieStore.get(CONSENT_SESSION_COOKIE)?.value, policyVersion).catch(() => null)) return undefined;
  try {
    const input: unknown = JSON.parse(raw);
    if (typeof input !== "object" || input === null || Array.isArray(input)) return undefined;
    return sanitizeAttribution((key) => (input as Record<string, unknown>)[key]);
  } catch {
    return undefined;
  }
}

interface SubmissionInput {
  request: Request;
  clientIp: string;
  kind: PublicLeadKind;
  payload: object;
  policyVersion: string;
  contact: { name: string; email: string; title: string; organization: string; whatsapp: string };
  source: LeadSource;
  stage: LeadStage;
  segment: string;
  score: number;
  summary: (referenceCode: string) => string;
  formRecord?: (referenceCode: string) => Omit<Prisma.TnaSubmissionUncheckedCreateInput, "leadId">;
}

export async function savePublicSubmission(input: SubmissionInput) {
  const rawKey = input.request.headers.get("idempotency-key");
  if (rawKey && !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(rawKey)) {
    throw new SubmissionConflict("Kunci pengajuan tidak valid. Muat ulang formulir dan coba lagi.");
  }
  const payloadDigest = formDigest("form-payload", input.kind, JSON.stringify(input.payload));
  const idempotencyKey = rawKey
    ? formDigest("form-key", input.kind, rawKey.toLowerCase())
    : formDigest("form-legacy", input.kind, input.clientIp, payloadDigest, String(Math.floor(Date.now() / legacyRetryWindowMs)));
  const verifyReplay = (submission: Prisma.PublicLeadSubmissionGetPayload<{ select: typeof submissionSelection }>) => {
    if (submission.payloadDigest !== payloadDigest) {
      throw new SubmissionConflict("Kunci pengajuan sudah digunakan untuk data berbeda.");
    }
    if (submission.consent.revokedAt || submission.lead.deletedAt) {
      throw new SubmissionConflict("Pengajuan ini sudah ditutup. Muat ulang formulir untuk membuat pengajuan baru.");
    }
    return submission;
  };
  const findExisting = () => prisma.publicLeadSubmission.findUnique({ where: { idempotencyKey }, select: submissionSelection });
  const alreadySaved = await findExisting();
  if (alreadySaved) return verifyReplay(alreadySaved);

  const attribution = await readAttribution(input.policyVersion);
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(10).toString("hex").toUpperCase();
  const leadCode = `LD-${year}-${suffix}`;
  const referenceCode = input.kind === "PRICE_UNLOCK" ? leadCode : `${input.kind === "TOPIC" ? "REQ" : input.kind}-${year}-${suffix}`;

  try {
    return await prisma.$transaction(async (tx) => {
      // Anonymous claims are retained on this submission only. Promotion into CRM is a separate staff decision.
      const lead = await tx.lead.create({
        data: {
          code: leadCode,
          source: input.source,
          segment: input.segment,
          needSummary: input.summary(referenceCode).slice(0, 500),
          score: input.score,
          stage: input.stage,
          utmJson: attribution,
        },
        select: { id: true },
      });
      const formRecord = input.formRecord && await tx.tnaSubmission.create({
        data: { ...input.formRecord(referenceCode), leadId: lead.id },
        select: { id: true },
      });
      const consent = await tx.consentRecord.create({
        data: {
          sessionId: referenceCode,
          categoriesJson: { essential: true, requestProcessing: true, purpose: input.kind },
          policyVersion: input.policyVersion,
          ipHash: publicConsentFingerprint(input.clientIp),
          userAgent: input.request.headers.get("user-agent")?.slice(0, 200),
        },
        select: { id: true },
      });
      const submission = await tx.publicLeadSubmission.create({
        data: {
          ...input.contact,
          email: input.contact.email.toLowerCase(),
          leadId: lead.id,
          consentRecordId: consent.id,
          kind: input.kind,
          idempotencyKey,
          payloadDigest,
          referenceCode,
          formRecordId: formRecord?.id,
        },
        select: submissionSelection,
      });
      await tx.leadNotificationOutbox.create({ data: { leadId: lead.id } });
      await tx.auditLog.create({
        data: {
          action: "PUBLIC_REQUEST_SUBMITTED",
          entityType: "LEAD",
          entityId: lead.id,
          afterJson: { referenceCode, leadCode, kind: input.kind },
        },
      });
      return submission;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const concurrent = await findExisting();
      if (concurrent) return verifyReplay(concurrent);
    }
    throw error;
  }
}
