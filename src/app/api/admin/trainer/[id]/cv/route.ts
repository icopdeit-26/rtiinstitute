import { z } from "zod";
import { requireAdminPermission } from "@/lib/auth/session";
import { writeAuditEntry } from "@/lib/audit/logger";
import { trainingAttachment } from "@/lib/catalog/training-asset-storage";
import { prisma } from "@/lib/db/prisma";

const notFound = () => new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const staff = await requireAdminPermission("trainers:manage").catch(() => null);
  const { id } = await context.params;
  if (!staff || !z.uuid().safeParse(id).success) return notFound();
  const cv = await prisma.trainerCv.findUnique({ where: { trainerId: id }, select: { fileName: true, content: true } });
  if (!cv) return notFound();
  await writeAuditEntry(prisma, { actorId: staff.userId, actorEmail: staff.email, action: "TRAINER_CV_DOWNLOADED", entityType: "ASSOCIATE_TRAINER", entityId: id });
  return trainingAttachment(cv.content, cv.fileName);
}
