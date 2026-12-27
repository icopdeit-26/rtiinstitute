import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { requireAdminPermission } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/cms/settings";
import { CATALOG_IMPORT_TEMPLATE, MAIN_CATALOG_DOCUMENT, MAIN_CATALOG_DOWNLOAD_NAME, isPricingDocument } from "@/lib/catalog/documents";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const contentTypes: Record<string, string> = {
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export async function GET(_request: Request, context: { params: Promise<{ filename: string }> }) {
  const { filename } = await context.params;
  const isImportTemplate = filename === CATALOG_IMPORT_TEMPLATE;
  if (!isImportTemplate && !isPricingDocument(filename)) {
    return new Response("Dokumen tidak ditemukan.", { status: 404, headers });
  }

  if (isImportTemplate) {
    try {
      await requireAdminPermission("catalog:publish");
      await requireAdminPermission("pricing:read");
    } catch {
      return new Response("Akses ditolak.", { status: 403, headers });
    }
  } else {
    const { pricing } = await getSiteSettings();
    if (await getPublicPriceMode(pricing) !== "exact") {
      return new Response("Hubungi RTI untuk memperoleh dokumen investasi resmi.", { status: 403, headers });
    }
  }

  const document = path.join(process.cwd(), "storage", "catalog-price-documents", filename);
  const file = await stat(document).catch(() => null);
  if (!file?.isFile()) return new Response("Dokumen tidak ditemukan.", { status: 404, headers });

  const downloadName = filename === MAIN_CATALOG_DOCUMENT ? MAIN_CATALOG_DOWNLOAD_NAME : filename;
  return new Response(Readable.toWeb(createReadStream(document)) as ReadableStream<Uint8Array>, {
    headers: {
      ...headers,
      "Content-Type": contentTypes[path.extname(filename)],
      "Content-Length": String(file.size),
      "Content-Disposition": `attachment; filename="${downloadName}"`,
    },
  });
}
