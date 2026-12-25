import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminPermission } from "@/lib/auth/session";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { prisma } from "@/lib/db/prisma";
import { notifyTeamAfterResponse } from "@/lib/leads/notifications";

const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("stage"), stage: z.enum([
    "NEW", "CONTACTED", "QUALIFIED", "QUOTE_SENT", "NEGOTIATION", "WON", "LOST", "DELIVERED", "RENEWAL_UPSELL",
  ]) }),
  z.object({ action: z.literal("requeue") }),
  z.object({ action: z.literal("claim") }),
  z.object({ action: z.literal("withdraw") }),
]);

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    requireSameOrigin(request);
    const staff = await requireAdminPermission("crm:manage");
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Prospek tidak ditemukan" }, { status: 404 });
    const parsed = action.safeParse(await readJsonBody(request, 2048));
    if (!parsed.success) return NextResponse.json({ error: "Pilihan tindakan tidak valid" }, { status: 400 });
    const fields = parsed.data;
    const status = await prisma.$transaction(async (tx) => {
      const submission = await tx.publicLeadSubmission.findFirst({
        where: { id, lead: { deletedAt: null } },
        select: { leadId: true, consentRecordId: true, consent: { select: { revokedAt: true } } },
      });
      if (!submission) return 404;
      if (fields.action === "claim") {
        if (submission.consent.revokedAt) return 409;
        const claimed = await tx.lead.updateMany({ where: { id: submission.leadId, ownerId: null, deletedAt: null }, data: { ownerId: staff.userId } });
        if (!claimed.count) return 409;
      } else if (fields.action === "stage") {
        await tx.lead.update({ where: { id: submission.leadId }, data: { stage: fields.stage } });
      } else if (fields.action === "withdraw") {
        const changed = await tx.consentRecord.updateMany({
          where: { id: submission.consentRecordId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        if (!changed.count) return 409;
        await tx.leadNotificationOutbox.updateMany({
          where: { leadId: submission.leadId, status: { in: ["PENDING", "SENDING", "DEAD"] } },
          data: { status: "DEAD", lastError: "consent_withdrawn", claimToken: null, leaseUntil: null },
        });
      } else {
        if (submission.consent.revokedAt) return 409;
        const updated = await tx.leadNotificationOutbox.updateMany({
          where: { leadId: submission.leadId, status: "DEAD", lastError: { not: "consent_withdrawn" } },
          data: { status: "PENDING", attempts: 0, nextAttemptAt: new Date(), lastError: null },
        });
        if (!updated.count) return 409;
      }
      await tx.auditLog.create({
        data: {
          actorId: staff.userId,
          action: fields.action === "claim" ? "PROSPECT_CLAIMED" : fields.action === "stage" ? "PROSPECT_STAGE_CHANGED"
            : fields.action === "withdraw" ? "PROSPECT_CONSENT_WITHDRAWN" : "PROSPECT_NOTIFICATION_REQUEUED",
          entityType: "LEAD",
          entityId: submission.leadId,
          afterJson: fields.action === "stage" ? { stage: fields.stage } : undefined,
        },
      });
      return 200;
    }, { isolationLevel: "Serializable" });
    if (status === 200 && fields.action === "requeue") notifyTeamAfterResponse();
    return status === 200 ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: status === 404 ? "Prospek tidak ditemukan" : "Tindakan tidak lagi tersedia" }, { status });
  } catch (error) {
    const rejected = requestSecurityResponse(error);
    if (rejected) return rejected;
    const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401
      : error instanceof Error && error.message === "FORBIDDEN" ? 403 : 503;
    return NextResponse.json({ error: status === 503 ? "Perubahan belum tersimpan. Coba lagi." : "Akses ditolak" }, { status });
  }
}
