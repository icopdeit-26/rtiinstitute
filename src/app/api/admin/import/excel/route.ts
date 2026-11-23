import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { readMultipartForm } from "@/lib/http/multipart";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";
import { CatalogWorkbookError, importCatalogWorkbook, MAX_CATALOG_WORKBOOK_BYTES } from "../../../../../../prisma/importers/catalog-excel-importer";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("catalog:publish");
    if (!hasPermission(session.roleCode, "pricing:read")) throw new Error("FORBIDDEN");
    const formData = await readMultipartForm(request, MAX_CATALOG_WORKBOOK_BYTES + 64 * 1024);
    const file = formData.get("file");
    const dryRun = formData.get("dryRun") !== "false";
    if (!dryRun && (!hasPermission(session.roleCode, "pricing:write") || !hasPermission(session.roleCode, "pricing:publish"))) {
      throw new Error("FORBIDDEN");
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File Excel (.xlsx) wajib diunggah" }, { status: 400 });
    }
    if (file.size > MAX_CATALOG_WORKBOOK_BYTES) {
      return NextResponse.json({ error: "Ukuran file melebihi batas 15 MB" }, { status: 413 });
    }

    const report = await importCatalogWorkbook(prisma, Buffer.from(await file.arrayBuffer()), file.name, { dryRun, actorId: session.userId });
    if (!dryRun && report.errors.length) {
      return NextResponse.json({
        ...report, error: "Tidak ada perubahan katalog yang disimpan. Perbaiki baris yang bermasalah.",
      }, { status: 422 });
    }
    if (!dryRun) revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json(report);
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof CatalogWorkbookError) return NextResponse.json({ error: err.message }, { status: 400 });
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    console.error("[API admin/import/excel]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal memproses file Excel" }, { status: 500 });
  }
}
