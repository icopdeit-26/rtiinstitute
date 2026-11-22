import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { recordAuditLog } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";

const PatchAssetSchema = z.object({
  visibility: z.enum(["INTERNAL_ONLY", "CLIENT_PORTAL", "PUBLIC_PREVIEW"]).optional(),
  versionLabel: z.string().min(1).max(32).optional(),
  title: z.string().min(2).max(200).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ programId: string; assetId: string }> }
) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("catalog:read");
    if (
      !hasPermission(session.roleCode, "catalog:write") &&
      !hasPermission(session.roleCode, "sessions:manage")
    ) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const { programId, assetId } = await context.params;
    if (!z.string().uuid().safeParse(programId).success || !z.string().uuid().safeParse(assetId).success) {
      return NextResponse.json({ error: "Aset tidak ditemukan" }, { status: 404 });
    }
    const body = await readJsonBody(request, 4096);
    const parsed = PatchAssetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
    }
    if (parsed.data.visibility === "PUBLIC_PREVIEW" && !hasPermission(session.roleCode, "catalog:publish")) {
      return NextResponse.json({ error: "Izin publikasi materi ditolak" }, { status: 403 });
    }

    const updated = await prisma.programTrainingAsset.updateMany({
      where: { id: assetId, programId, deletedAt: null },
      data: parsed.data,
    });
    if (updated.count === 0) {
      return NextResponse.json({ error: "Aset tidak ditemukan" }, { status: 404 });
    }

    await recordAuditLog({
      actorId: session.userId,
      actorEmail: session.email,
      action: "TRAINING_ASSET_UPDATED",
      entityType: "PROGRAM_TRAINING_ASSET",
      entityId: assetId,
      after: parsed.data,
      userAgent: request.headers.get("user-agent"),
    });

    revalidateAllCatalogTags();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return assetError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ programId: string; assetId: string }> }
) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("catalog:read");
    if (
      !hasPermission(session.roleCode, "catalog:write") &&
      !hasPermission(session.roleCode, "sessions:manage")
    ) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const { programId, assetId } = await context.params;
    if (!z.string().uuid().safeParse(programId).success || !z.string().uuid().safeParse(assetId).success) {
      return NextResponse.json({ error: "Aset tidak ditemukan" }, { status: 404 });
    }
    const existing = await prisma.programTrainingAsset.findFirst({
      where: { id: assetId, programId, deletedAt: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Aset tidak ditemukan" }, { status: 404 });
    }

    await prisma.programTrainingAsset.update({
      where: { id: assetId },
      data: { deletedAt: new Date() },
    });

    await recordAuditLog({
      actorId: session.userId,
      actorEmail: session.email,
      action: "TRAINING_ASSET_DELETED",
      entityType: "PROGRAM_TRAINING_ASSET",
      entityId: assetId,
      before: { title: existing.title, category: existing.category },
      userAgent: request.headers.get("user-agent"),
    });

    revalidateAllCatalogTags();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return assetError(err);
  }
}

function assetError(error: unknown) {
  const security = requestSecurityResponse(error);
  if (security) return security;
  const status = error instanceof Error && error.message === "FORBIDDEN" ? 403
    : error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500;
  return NextResponse.json({ error: status === 500 ? "Gagal mengubah aset" : "Akses ditolak" }, { status });
}
