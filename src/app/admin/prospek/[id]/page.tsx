import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdminPagePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { LeadDetailView } from "@/components/admin/LeadDetailView";

export default async function PublicLeadDetails({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPagePermission("crm:manage");
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const submission = await prisma.publicLeadSubmission.findFirst({
    where: { id, lead: { deletedAt: null } },
    select: {
      name: true, email: true, whatsapp: true, title: true, organization: true, referenceCode: true, kind: true,
      consent: { select: { policyVersion: true, consentedAt: true, revokedAt: true } },
      lead: {
        select: {
          id: true, needSummary: true, stage: true, score: true, ownerId: true, notification: { select: { status: true } },
          tnaSubmissions: { select: { kpiText: true, gapsJson: true, requestedPrograms: true } },
        },
      },
    },
  });
  if (!submission) notFound();
  await prisma.auditLog.create({
    data: { action: "PROSPECT_VIEWED", actorId: session.userId, entityType: "LEAD", entityId: submission.lead.id },
  });
  const { consent, lead } = submission;
  return (
    <LeadDetailView
      id={id}
      referenceCode={submission.referenceCode}
      kind={submission.kind}
      contact={submission}
      consent={consent}
      stage={lead.stage}
      score={lead.score}
      owner={lead.ownerId === session.userId ? "Anda" : lead.ownerId ? "Staf lain" : "Belum ditugaskan"}
      needSummary={lead.needSummary ?? ""}
      canClaim={!lead.ownerId && !consent.revokedAt}
      showRetry={lead.notification?.status === "DEAD" && !consent.revokedAt}
      forms={lead.tnaSubmissions}
    />
  );
}
