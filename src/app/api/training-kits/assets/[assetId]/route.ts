import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { trainingAttachment } from "@/lib/catalog/training-asset-storage";

function notFound() {
  return new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(_request: Request, context: { params: Promise<{ assetId: string }> }) {
  const { assetId } = await context.params;
  if (!z.string().uuid().safeParse(assetId).success) return notFound();

  const asset = await prisma.programTrainingAsset.findFirst({
    where: { id: assetId, deletedAt: null, program: { deletedAt: null } },
    select: {
      visibility: true,
      program: { select: { status: true, academy: { select: { status: true, deletedAt: true } } } },
    },
  });
  if (!asset) return notFound();
  const publicPreview = asset.visibility === "PUBLIC_PREVIEW" && asset.program.status === "PUBLISHED"
    && asset.program.academy.status === "PUBLISHED" && !asset.program.academy.deletedAt;
  if (!publicPreview) {
    try {
      await requireAdminPermission("catalog:read");
    } catch {
      return notFound();
    }
  }
  const file = await prisma.trainingAssetBinary.findFirst({
    where: {
      assetId,
      asset: {
        deletedAt: null,
        ...(publicPreview ? { visibility: "PUBLIC_PREVIEW" } : {}),
        program: {
          deletedAt: null,
          ...(publicPreview ? { status: "PUBLISHED", academy: { status: "PUBLISHED", deletedAt: null } } : {}),
        },
      },
    },
    select: { content: true, asset: { select: { fileName: true } } },
  });
  if (!file) return notFound();
  return trainingAttachment(file.content, file.asset.fileName ?? "materi-training");
}
