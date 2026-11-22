import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { trainingAttachment } from "@/lib/catalog/training-asset-storage";

export async function GET(_request: Request, context: { params: Promise<{ filename: string }> }) {
  try {
    await requireAdminPermission("catalog:read");
  } catch {
    return new Response(null, { status: 404 });
  }
  const { filename } = await context.params;
  if (!filename || filename.length > 200 || /[\\/]/.test(filename)) {
    return new Response(null, { status: 404 });
  }
  const files = await prisma.trainingAssetBinary.findMany({
    where: {
      asset: { fileName: filename, deletedAt: null, program: { deletedAt: null } },
    },
    select: { assetId: true },
    take: 2,
  });
  const file = files.length === 1 && await prisma.trainingAssetBinary.findUnique({
    where: { assetId: files[0].assetId, asset: { deletedAt: null, program: { deletedAt: null } } },
    select: { content: true },
  });
  if (!file) return new Response(null, { status: 404 });
  return trainingAttachment(file.content, filename);
}
