import { randomUUID } from "node:crypto";
import { posix } from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { requestSecurityResponse, requireSameOrigin, readJsonBody } from "@/lib/auth/request-security";
import { readMultipartForm } from "@/lib/http/multipart";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";
import { maskEmail } from "@/lib/utils";
import {
  inspectTrainingFile,
  MAX_TRAINING_ASSET_BYTES,
  trainingDownloadUrl,
  trainingExternalUrl,
} from "@/lib/catalog/training-asset-storage";

const AssetSchema = z.object({
  category: z.enum([
    "SYLLABUS", "SLIDE_DECK", "WORKBOOK", "CASE_STUDY", "TOOL_TEMPLATE",
    "ASSESSMENT", "FACILITATOR_GUIDE", "OTHER_KIT",
  ]),
  visibility: z.enum(["INTERNAL_ONLY", "CLIENT_PORTAL", "PUBLIC_PREVIEW"]).default("INTERNAL_ONLY"),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(600).optional().nullable(),
  versionLabel: z.string().trim().min(1).max(32).default("v1.0"),
  fileUrl: z.string().trim().max(2048).optional().nullable(),
});

const requestLimit = MAX_TRAINING_ASSET_BYTES + 64 * 1024;
class UploadTooLarge extends Error {}

export async function POST(request: Request, context: { params: Promise<{ programId: string }> }) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("catalog:read");
    if (!hasPermission(session.roleCode, "catalog:write") && !hasPermission(session.roleCode, "sessions:manage")) {
      return NextResponse.json({ error: "Izin unggah perangkat training ditolak" }, { status: 403 });
    }

    const { programId } = await context.params;
    if (!z.string().uuid().safeParse(programId).success) {
      return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });
    }
    const program = await prisma.program.findFirst({
      where: { id: programId, deletedAt: null },
      select: { id: true, code: true },
    });
    if (!program) return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });

    const contentType = request.headers.get("content-type") ?? "";
    const form = contentType.toLowerCase().startsWith("multipart/form-data")
      ? await readMultipartForm(request, requestLimit)
      : null;
    const input = form
      ? {
          category: form.get("category"),
          visibility: form.get("visibility") || undefined,
          title: form.get("title"),
          description: form.get("description"),
          versionLabel: form.get("versionLabel") || undefined,
          fileUrl: form.get("externalUrl"),
        }
      : await readJsonBody(request, 8 * 1024);
    const parsed = AssetSchema.safeParse(input);
    if (!parsed.success) return NextResponse.json({ error: "Data aset tidak valid" }, { status: 400 });
    const { visibility, fileUrl, ...metadata } = parsed.data;
    if (visibility === "PUBLIC_PREVIEW" && !hasPermission(session.roleCode, "catalog:publish")) {
      return NextResponse.json({ error: "Izin publikasi materi ditolak" }, { status: 403 });
    }

    const assetId = randomUUID();
    const file = form?.get("file");
    const upload = file instanceof File && file.size > 0 ? file : null;
    const externalUrl = fileUrl ? trainingExternalUrl(fileUrl) : null;
    if ((fileUrl && !externalUrl) || (externalUrl && upload)) {
      return NextResponse.json({ error: "Pilih satu file atau tautan HTTPS yang valid" }, { status: 400 });
    }

    let content: Uint8Array<ArrayBuffer> | undefined;
    let fileName: string | undefined;
    let mimeType: string | undefined;
    if (upload) {
      if (upload.size > MAX_TRAINING_ASSET_BYTES) throw new UploadTooLarge();
      fileName = posix.basename(upload.name.replaceAll("\\", "/"));
      content = new Uint8Array(await upload.arrayBuffer());
      mimeType = inspectTrainingFile(fileName, content) ?? undefined;
      if (!mimeType || fileName.length > 200) {
        return NextResponse.json({ error: "Format file tidak didukung atau tidak cocok dengan ekstensi" }, { status: 400 });
      }
    }

    const asset = await prisma.$transaction(async (tx) => {
      const created = await tx.programTrainingAsset.create({
        data: {
          ...metadata,
          id: assetId,
          programId: program.id,
          visibility,
          fileUrl: content ? trainingDownloadUrl(assetId) : externalUrl,
          fileName,
          mimeType,
          fileSizeBytes: content?.byteLength,
          uploadedById: session.userId,
          binary: content ? { create: { content } } : undefined,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: session.userId,
          actorEmail: maskEmail(session.email),
          action: "TRAINING_ASSET_ADDED",
          entityType: "PROGRAM_TRAINING_ASSET",
          entityId: assetId,
          afterJson: { programCode: program.code, category: metadata.category, visibility },
          userAgent: request.headers.get("user-agent")?.slice(0, 250),
        },
      });
      return created;
    });
    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true, asset }, { status: 201 });
  } catch (error) {
    if (error instanceof UploadTooLarge) {
      return NextResponse.json({ error: "Ukuran file melebihi batas 25 MB" }, { status: 413 });
    }
    const securityResponse = requestSecurityResponse(error);
    if (securityResponse) return securityResponse;
    if (error instanceof Error && ["UNAUTHORIZED", "FORBIDDEN"].includes(error.message)) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: error.message === "FORBIDDEN" ? 403 : 401 });
    }
    console.error("Training asset creation failed", { errorType: error instanceof Error ? error.name : "Unknown" });
    return NextResponse.json({ error: "Gagal menambahkan materi/perangkat training" }, { status: 500 });
  }
}
