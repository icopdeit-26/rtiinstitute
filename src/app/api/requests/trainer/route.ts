import { createHash, randomBytes } from "node:crypto";
import { after, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getRateLimitClient, RequestSecurityError, requireSameOrigin } from "@/lib/auth/request-security";
import { getSiteSettings } from "@/lib/cms/settings";
import { prisma } from "@/lib/db/prisma";
import { readMultipartForm } from "@/lib/http/multipart";
import { isSmtpReady } from "@/lib/leads/lead-email";
import { formDigest, formError, publicConsentFingerprint } from "@/lib/leads/public-submissions";
import { sendTrainerRegistrationEmail } from "@/lib/trainers/notify";
import { trainerPortalVisitor } from "@/lib/trainers/portal";
import { MAX_CV_BYTES, TrainerProfileSchema, TrainerRegistrationSchema } from "@/lib/trainers/registration";

const MAX_FORM_BYTES = MAX_CV_BYTES + 64 * 1024;
const UUID_V4 = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

async function readCv(entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || !entry.size) return null;
  if (entry.size > MAX_CV_BYTES) throw new RequestSecurityError(413, "Ukuran CV maksimal 3 MB.");
  const content = new Uint8Array(await entry.arrayBuffer());
  if (Buffer.from(content.subarray(0, 5)).toString("latin1") !== "%PDF-") {
    throw new RequestSecurityError(415, "CV harus berupa berkas PDF.");
  }
  const stem = entry.name.replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N}._ -]/gu, "_").trim().slice(0, 100) || "CV";
  return { content, fileName: `${stem}.pdf`, sha256: createHash("sha256").update(content).digest("hex") };
}

function parseData(value: FormDataEntryValue | null): unknown {
  try {
    return typeof value === "string" ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const portalVisitor = trainerPortalVisitor(request.headers);
    if (!portalVisitor) requireSameOrigin(request);
    const clientIp = portalVisitor ?? getRateLimitClient(request);
    await checkRateLimit("trainer-registration", [clientIp], { limit: 10, windowSeconds: 3600 });
    const rawKey = request.headers.get("idempotency-key") ?? "";
    if (!UUID_V4.test(rawKey)) throw new RequestSecurityError(400, "Muat ulang formulir dan coba lagi.");

    const form = await readMultipartForm(request, MAX_FORM_BYTES);
    const parsed = TrainerRegistrationSchema.safeParse(parseData(form.get("data")));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Mohon lengkapi formulir" }, { status: 400 });
    }
    const { publicationConsent, linkedinUrl, note } = parsed.data;
    const profile = TrainerProfileSchema.omit({ linkedinUrl: true }).parse(parsed.data);
    const academyCodes = [...new Set(profile.academyCodes)];
    const known = await prisma.academy.count({ where: { code: { in: academyCodes }, status: "PUBLISHED", deletedAt: null } });
    if (known !== academyCodes.length) throw new RequestSecurityError(400, "Bidang academy tidak dikenali.");
    const cv = await readCv(form.get("cv"));

    const idempotencyKey = formDigest("trainer-key", rawKey.toLowerCase());
    const payloadDigest = formDigest("trainer-payload", JSON.stringify(parsed.data), cv?.sha256 ?? "");
    const findExisting = async () => {
      const row = await prisma.associateTrainer.findUnique({ where: { idempotencyKey }, select: { registrationNumber: true, payloadDigest: true } });
      if (row && row.payloadDigest !== payloadDigest) throw new RequestSecurityError(409, "Muat ulang formulir sebelum mengirim data yang berbeda.");
      return row;
    };
    const replay = await findExisting();
    if (replay) return NextResponse.json({ ok: true, registrationNumber: replay.registrationNumber });

    const { pdp: { policyVersion }, contact } = await getSiteSettings();
    const registrationNumber = `AT-${new Date().getUTCFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`;
    let id: string;
    try {
      id = await prisma.$transaction(async (tx) => {
        const consent = await tx.consentRecord.create({
          data: {
            sessionId: registrationNumber,
            categoriesJson: { essential: true, requestProcessing: true, purpose: "ASSOCIATE_TRAINER", publication: publicationConsent },
            policyVersion,
            ipHash: publicConsentFingerprint(clientIp),
            userAgent: request.headers.get("user-agent")?.slice(0, 200),
          },
          select: { id: true },
        });
        const trainer = await tx.associateTrainer.create({
          data: {
            ...profile,
            academyCodes,
            deliveryModes: [...new Set(profile.deliveryModes)],
            linkedinUrl: linkedinUrl || null,
            note: note || null,
            registrationNumber,
            idempotencyKey,
            payloadDigest,
            consentRecordId: consent.id,
            publicationConsentAt: publicationConsent ? new Date() : null,
            cv: cv ? { create: { fileName: cv.fileName, content: cv.content } } : undefined,
          },
          select: { id: true },
        });
        await tx.auditLog.create({
          data: { action: "TRAINER_REGISTERED", entityType: "ASSOCIATE_TRAINER", entityId: trainer.id, afterJson: { registrationNumber, publicationConsent, cv: Boolean(cv) } },
        });
        return trainer.id;
      });
    } catch (error) {
      const concurrent = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" ? await findExisting() : null;
      if (concurrent) return NextResponse.json({ ok: true, registrationNumber: concurrent.registrationNumber });
      throw error;
    }
    if (isSmtpReady()) after(() => sendTrainerRegistrationEmail(contact.email, { id, registrationNumber }));
    return NextResponse.json({ ok: true, registrationNumber }, { status: 201 });
  } catch (error) {
    return formError(error, "Pendaftaran belum tersimpan. Silakan coba lagi.", "trainer");
  }
}
