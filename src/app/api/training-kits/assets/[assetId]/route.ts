import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { trainingAttachment } from "@/lib/catalog/training-asset-storage";

export async function GET(_request: Request, context: { params: Promise<{ assetId: string }> }) {
  const { assetId } = await context.params;
  if (!z.string().uuid().safeParse(assetId).success) return new Response(null, { status: 404 });

  const asset = await prisma.programTrainingAsset.findFirst({
    where: { id: assetId, deletedAt: null, program: { deletedAt: null } },
    select: { fileName: true, visibility: true, program: { select: { status: true } } },
  });
  if (!asset) return new Response(null, { status: 404 });
  if (asset.visibility !== "PUBLIC_PREVIEW" || asset.program.status !== "PUBLISHED") {
    try {
      await requireAdminPermission("catalog:read");
    } catch {
      return new Response(null, { status: 404 });
    }
  }
  const file = await prisma.trainingAssetBinary.findFirst({
    where: {
      assetId,
      asset: {
        deletedAt: null,
        visibility: asset.visibility,
        program: { deletedAt: null, status: asset.program.status },
      },
    },
    select: { content: true },
  });
  if (!file) return new Response(null, { status: 404 });
  return trainingAttachment(file.content, asset.fileName ?? "materi-training");
}
