import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { maskEmail } from "@/lib/utils";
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
    const canPublish = hasPermission(session.roleCode, "catalog:publish");
    if (!canPublish && parsed.data.visibility === "PUBLIC_PREVIEW") {
      return NextResponse.json({ error: "Izin publikasi materi ditolak" }, { status: 403 });
    }
    const target = { id: assetId, programId, deletedAt: null, program: { deletedAt: null } } as const;

    const status = await prisma.$transaction(async (tx) => {
      const { count } = await tx.programTrainingAsset.updateMany({
        where: { ...target, ...(!canPublish && { visibility: { not: "PUBLIC_PREVIEW" } }) },
        data: parsed.data,
      });
      if (!count) return !canPublish && await tx.programTrainingAsset.count({ where: { ...target, visibility: "PUBLIC_PREVIEW" } }) ? 403 : 404;
      await tx.auditLog.create({ data: {
        actorId: session.userId,
        actorEmail: maskEmail(session.email),
        action: "TRAINING_ASSET_UPDATED",
        entityType: "PROGRAM_TRAINING_ASSET",
        entityId: assetId,
        afterJson: parsed.data,
        userAgent: request.headers.get("user-agent")?.slice(0, 250),
      } });
      return 200;
    });
    if (status !== 200) {
      return NextResponse.json({ error: status === 403 ? "Izin publikasi materi ditolak" : "Aset tidak ditemukan" }, { status });
    }

    revalidateAllCatalogTags({ expire: 0 });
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
    const canPublish = hasPermission(session.roleCode, "catalog:publish");
    const target = { id: assetId, programId, deletedAt: null, program: { deletedAt: null } } as const;
    const status = await prisma.$transaction(async (tx) => {
      const [asset] = await tx.programTrainingAsset.updateManyAndReturn({
        where: { ...target, ...(!canPublish && { visibility: { not: "PUBLIC_PREVIEW" } }) },
        data: { deletedAt: new Date() },
        select: { title: true, category: true },
      });
      if (!asset) return !canPublish && await tx.programTrainingAsset.count({ where: { ...target, visibility: "PUBLIC_PREVIEW" } }) ? 403 : 404;
      await tx.auditLog.create({ data: {
        actorId: session.userId,
        actorEmail: maskEmail(session.email),
        action: "TRAINING_ASSET_DELETED",
        entityType: "PROGRAM_TRAINING_ASSET",
        entityId: assetId,
        beforeJson: asset,
        userAgent: request.headers.get("user-agent")?.slice(0, 250),
      } });
      return 200;
    });
    if (status !== 200) {
      return NextResponse.json({ error: status === 403 ? "Izin publikasi materi ditolak" : "Aset tidak ditemukan" }, { status });
    }

    revalidateAllCatalogTags({ expire: 0 });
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
  if (status === 500) console.error("[API training asset mutation]", error instanceof Error ? error.name : "UnknownError");
  return NextResponse.json({ error: status === 500 ? "Gagal mengubah aset" : "Akses ditolak" }, { status });
}
