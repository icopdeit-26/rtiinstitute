import * as XLSX from "xlsx";
import { z } from "zod";
import type { Prisma, PrismaClient, CompetencyLevel } from "@prisma/client";
import { recordProgramSlugChange } from "../../src/lib/seo/program-redirect";
import { slugify } from "../../src/lib/utils";

export const MAX_CATALOG_WORKBOOK_BYTES = 15 * 1024 * 1024;
const maxWorksheetRows = 5000;
const maxWorksheetColumns = 160;

export class CatalogWorkbookError extends Error {}

class CatalogValidationRollback extends Error {
  constructor(readonly report: ImportSummaryReport) {
    super("Catalog did not pass validation");
  }
}

export interface ImportRowError {
  sheet: string;
  row: number;
  code?: string;
  message: string;
}

export interface ImportSummaryReport {
  fileName: string;
  startedAt: string;
  finishedAt: string;
  dryRun: boolean;
  counts: {
    priceTiersUpserted: number;
    partnershipsUpserted: number;
    programsUpserted: number;
    flagshipsUpserted: number;
    hotTopicsUpserted: number;
    regulationsUpserted: number;
  };
  errors: ImportRowError[];
}

const LevelSchema = z
  .string()
  .transform((v) => v.trim().toUpperCase())
  .refine((v) => ["BASIC", "INTERMEDIATE", "ADVANCED", "EXECUTIVE"].includes(v), {
    message: "Level harus BASIC, INTERMEDIATE, ADVANCED, atau EXECUTIVE",
  });

const ProgramRowSchema = z.object({
  code: z.string().min(3, "Kode program wajib diisi").max(32),
  academyCode: z.string().min(2, "Kode academy wajib diisi"),
  titleId: z.string().min(3, "Judul program wajib diisi").max(200),
  taglineId: z.string().max(320).optional().default(""),
  level: LevelSchema,
  days: z.coerce.number().positive("Durasi hari harus > 0").max(999.9),
  priceTierKey: z.string().min(1, "Kunci tier harga wajib diisi"),
  clusterName: z.string().optional(),
  whyId: z.string().optional(),
  businessRelevance: z.string().optional(),
  regulatoryRelevance: z.string().optional(),
  target: z.string().optional(),
  topics: z.string().optional(),
  deliverables: z.string().optional(),
  segments: z.string().optional(),
  priceOverrideInhouse: z.coerce.number().positive().optional().nullable(),
  priceOverridePublic: z.coerce.number().positive().optional().nullable(),
});

function readSheetWithSmartHeader(ws: XLSX.WorkSheet, headerTokens: string[], maxScanRows = 10): Record<string, unknown>[] {
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: "" });
  let headerRowIdx = 0;
  for (let i = 0; i < Math.min(maxScanRows, matrix.length); i++) {
    const cells = (matrix[i] || []).map((c) => String(c ?? "").trim().toLowerCase());
    if (headerTokens.some((tok) => cells.some((c) => c === tok || c.includes(tok)))) {
      headerRowIdx = i;
      break;
    }
  }
  if (headerRowIdx === 0) {
    return XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
  }
  const headers = (matrix[headerRowIdx] || []).map((h, i) => String(h ?? "").trim() || `__col_${i}`);
  const rows: Record<string, unknown>[] = [];
  for (let r = headerRowIdx + 1; r < matrix.length; r++) {
    const arr = matrix[r] || [];
    if (!arr.some((v) => String(v ?? "").trim() !== "")) break;
    const obj: Record<string, unknown> = Object.assign(Object.create(null), { __rowNum__: r });
    headers.forEach((h, cIdx) => {
      if (arr[cIdx] !== undefined && arr[cIdx] !== "") obj[h] = arr[cIdx];
    });
    rows.push(obj);
  }
  return rows;
}

function spreadsheetRow(row: Record<string, unknown>, index: number): number {
  return typeof row.__rowNum__ === "number" ? row.__rowNum__ + 1 : index + 2;
}

function pickField(row: Record<string, unknown>, candidates: string[]): unknown {
  const keys = Object.keys(row);
  for (const cand of candidates) {
    const found = keys.find((k) => k.trim().toLowerCase() === cand.toLowerCase());
    if (found && row[found] !== undefined && row[found] !== "") {
      return row[found];
    }
  }
  return undefined;
}

function splitList(val: unknown): string[] {
  if (!val) return [];
  return String(val)
    .split(/[\n;|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function importCatalogWorkbook(
  prisma: PrismaClient,
  buffer: Buffer,
  fileName: string,
  options?: { dryRun?: boolean; actorId?: string }
): Promise<ImportSummaryReport> {
  const dryRun = Boolean(options?.dryRun);
  const startedAt = new Date().toISOString();
  const ext = fileName.toLowerCase().split(".").at(-1);
  const signature = buffer.subarray(0, 8).toString("hex");
  if (
    buffer.length > MAX_CATALOG_WORKBOOK_BYTES ||
    (ext === "xlsx" ? !signature.startsWith("504b0304") : ext !== "xls" || signature !== "d0cf11e0a1b11ae1")
  ) {
    throw new CatalogWorkbookError("Gunakan workbook .xlsx atau .xls yang valid dengan ukuran maksimal 15 MB.");
  }
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buffer, { type: "buffer", sheetRows: maxWorksheetRows + 1 });
    if (!workbook.SheetNames.length || workbook.SheetNames.length > 32) {
      throw new CatalogWorkbookError("Jumlah lembar kerja harus antara 1 dan 32.");
    }
    for (const name of workbook.SheetNames) {
      const sheet = workbook.Sheets[name];
      const ref = sheet?.["!fullref"] ?? sheet?.["!ref"];
      if (!ref) continue;
      const range = XLSX.utils.decode_range(ref);
      if (range.e.r >= maxWorksheetRows || range.e.c >= maxWorksheetColumns) {
        throw new CatalogWorkbookError("Lembar kerja melebihi batas 5.000 baris atau 160 kolom.");
      }
    }
  } catch (error) {
    if (error instanceof CatalogWorkbookError) throw error;
    throw new CatalogWorkbookError("Format workbook tidak dapat dibaca.");
  }
  const importWorkbook = (db: Prisma.TransactionClient) => processWorkbook(db, workbook, fileName, startedAt, dryRun);
  if (dryRun) return importWorkbook(prisma);

  try {
    return await prisma.$transaction(async (db) => {
      const report = await importWorkbook(db);
      if (report.errors.length) throw new CatalogValidationRollback(report);
      await db.auditLog.create({
        data: {
          actorId: options?.actorId,
          action: "EXCEL_CATALOG_IMPORTED",
          entityType: "CATALOG",
          afterJson: { counts: report.counts },
        },
      });
      return report;
    }, { timeout: 60_000, isolationLevel: "Serializable" });
  } catch (error) {
    if (error instanceof CatalogValidationRollback) return error.report;
    throw error;
  }
}

async function processWorkbook(
  prisma: Prisma.TransactionClient,
  wb: XLSX.WorkBook,
  fileName: string,
  startedAt: string,
  dryRun: boolean,
): Promise<ImportSummaryReport> {
  const errors: ImportRowError[] = [];
  const counts = {
    priceTiersUpserted: 0,
    partnershipsUpserted: 0,
    programsUpserted: 0,
    flagshipsUpserted: 0,
    hotTopicsUpserted: 0,
    regulationsUpserted: 0,
  };
  const importedTierKeys = new Set<string>();

  // 1. Pricing Matrix sheet
  const pricingSheetName = wb.SheetNames.find((n) => n.toLowerCase().includes("pricing"));
  if (pricingSheetName) {
    const rows = readSheetWithSmartHeader(
      wb.Sheets[pricingSheetName],
      ["key", "tier key", "kunci (level+hari)"],
      40
    );
    for (let idx = 0; idx < rows.length; idx++) {
      const r = rows[idx];
      const key = String(pickField(r, ["Key", "Tier Key", "Kode", "Kunci", "Kunci (level+hari)"]) ?? "")
        .trim()
        .replace(",", ".");
      const tierName = String(pickField(r, ["Tier", "Tier Name", "Nama Tier"]) ?? "").trim();
      if (!tierName && key.toLowerCase().startsWith("titik impas")) continue;
      const inhouseRaw = Number(pickField(r, ["Inhouse Price", "Harga In-house", "Inhouse (Rp)"]) ?? 0);
      const publicRaw = pickField(r, ["Public Price", "Harga Publik", "Harga publik / peserta", "Public (Rp)"]);
      const daysRaw = Number(pickField(r, ["Days", "Hari", "Durasi"]) ?? 1);

      const inhousePrice = inhouseRaw < 10_000 ? inhouseRaw * 1_000_000 : inhouseRaw;
      const publicNum = publicRaw == null ? null : Number(publicRaw);
      const publicPrice = publicNum == null ? null : publicNum < 10_000 ? publicNum * 1_000_000 : publicNum;
      if (
        !key || !tierName || !Number.isFinite(inhousePrice) || inhousePrice <= 0 || inhousePrice > 999_999_999_999.99 ||
        !Number.isFinite(daysRaw) || daysRaw <= 0 || daysRaw > 999.9 ||
        (publicPrice !== null && (!Number.isFinite(publicPrice) || publicPrice <= 0 || publicPrice > 999_999_999_999.99))
      ) {
        errors.push({
          sheet: pricingSheetName,
          row: spreadsheetRow(r, idx),
          code: key || undefined,
          message: "Isi kunci, nama tier, durasi positif, dan nominal harga yang valid",
        });
        continue;
      }

      if (!dryRun) {
        await prisma.priceTier.upsert({
          where: { key },
          update: { tierName, days: daysRaw, inhousePrice, publicPrice },
          create: { key, tierName, days: daysRaw, inhousePrice, publicPrice, format: "INHOUSE" },
        });
      }
      importedTierKeys.add(key);
      counts.priceTiersUpserted++;
    }
  }

  // 2. Master Program sheet
  const masterSheetName = wb.SheetNames.find((n) => n.toLowerCase().includes("master program"));
  if (masterSheetName) {
    const [academies, tiers, clusters, segments] = await Promise.all([
      prisma.academy.findMany({ where: { deletedAt: null }, select: { id: true, code: true, nameId: true, shortName: true } }),
      prisma.priceTier.findMany({ where: { deletedAt: null }, select: { key: true } }),
      prisma.cluster.findMany({ where: { deletedAt: null }, select: { id: true, academyId: true, key: true, nameId: true } }),
      prisma.segment.findMany({ where: { deletedAt: null }, select: { id: true, slug: true } }),
    ]);
    const academyByCode = new Map<string, string>();
    for (const a of academies) {
      academyByCode.set(a.code.toUpperCase(), a.id);
      academyByCode.set(a.nameId.trim().toUpperCase(), a.id);
      academyByCode.set(a.shortName.trim().toUpperCase(), a.id);
    }
    const validTierKeys = new Set([...tiers.map((t) => t.key), ...importedTierKeys]);
    const segmentBySlug = new Map(segments.map((segment) => [segment.slug, segment.id]));

    const rows = readSheetWithSmartHeader(wb.Sheets[masterSheetName], ["code", "kode program", "1 kode program"]);
    for (let idx = 0; idx < rows.length; idx++) {
      const r = rows[idx];
      const row = spreadsheetRow(r, idx);
      const rawCode = String(pickField(r, ["Code", "Kode", "Program Code", "1 Kode program"]) ?? "").trim();
      if (rawCode.toLowerCase() === "total") continue;
      const rawTier = String(pickField(r, ["Price Tier", "Tier Key", "Kunci Harga", "Kunci tier"]) ?? "").trim().replace(",", ".");
      const candidate = {
        code: rawCode,
        academyCode: String(pickField(r, ["Academy Code", "Academy", "Kode Academy", "4 Academy"]) ?? "").trim().toUpperCase(),
        titleId: String(pickField(r, ["Title", "Judul", "Program Title", "Nama Program", "2 Judul training"]) ?? "").trim(),
        taglineId: String(pickField(r, ["Tagline", "Subjudul", "3 Tagline"]) ?? "").trim(),
        level: String(pickField(r, ["Level", "Kompetensi", "5 Competency level"]) ?? "").trim(),
        days: pickField(r, ["Days", "Durasi", "Hari", "18 Durasi (hari)"]) ?? 1,
        priceTierKey: rawTier,
        clusterName: pickField(r, ["Cluster", "Klaster"]) ? String(pickField(r, ["Cluster", "Klaster"])) : undefined,
        whyId: pickField(r, ["Why", "Latar Belakang", "6 Latar belakang & urgensi"]) ? String(pickField(r, ["Why", "Latar Belakang", "6 Latar belakang & urgensi"])) : undefined,
        businessRelevance: pickField(r, ["Business Relevance", "Relevansi Bisnis", "7 Relevansi bisnis"]) ? String(pickField(r, ["Business Relevance", "Relevansi Bisnis", "7 Relevansi bisnis"])) : undefined,
        regulatoryRelevance: pickField(r, ["Regulatory Relevance", "Relevansi Regulasi", "8 Relevansi regulasi"]) ? String(pickField(r, ["Regulatory Relevance", "Relevansi Regulasi", "8 Relevansi regulasi"])) : undefined,
        target: pickField(r, ["Target", "Target Peserta", "9 Target peserta"]) ? String(pickField(r, ["Target", "Target Peserta", "9 Target peserta"])) : undefined,
        topics: pickField(r, ["Topics", "Pokok Bahasan", "12 Pokok bahasan utama"]) ? String(pickField(r, ["Topics", "Pokok Bahasan", "12 Pokok bahasan utama"])) : undefined,
        deliverables: pickField(r, ["Deliverables", "Deliverable", "15 Practical deliverables"]) ? String(pickField(r, ["Deliverables", "Deliverable", "15 Practical deliverables"])) : undefined,
        segments: pickField(r, ["Segments", "Segmen"]) ? String(pickField(r, ["Segments", "Segmen"])) : undefined,
        priceOverrideInhouse: pickField(r, ["Override Inhouse"]) ?? null,
        priceOverridePublic: pickField(r, ["Override Public"]) ?? null,
      };

      const parsed = ProgramRowSchema.safeParse(candidate);
      if (!parsed.success) {
        errors.push({
          sheet: masterSheetName,
          row,
          code: candidate.code || undefined,
          message: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
        });
        continue;
      }

      const data = parsed.data;
      const academyId = academyByCode.get(data.academyCode);
      if (!academyId) {
        errors.push({
          sheet: masterSheetName,
          row,
          code: data.code,
          message: `Kode academy "${data.academyCode}" tidak ditemukan di database`,
        });
        continue;
      }

      if (!validTierKeys.has(data.priceTierKey)) {
        errors.push({
          sheet: masterSheetName,
          row,
          code: data.code,
          message: `Price tier "${data.priceTierKey}" tidak ditemukan pada Pricing Matrix`,
        });
        continue;
      }

      const requestedCluster = data.clusterName?.trim().toLowerCase();
      const cluster = requestedCluster ? clusters.find((item) =>
        item.academyId === academyId && [item.key.toLowerCase(), item.nameId.toLowerCase()].includes(requestedCluster)
      ) : undefined;
      if (requestedCluster && !cluster) {
        errors.push({ sheet: masterSheetName, row, code: data.code, message: "Klaster tidak ditemukan pada academy yang dipilih" });
        continue;
      }

      const segmentSlugs = Array.from(new Set(splitList(data.segments).map((slug) => slug.toLowerCase())));
      const segmentIds: string[] = [];
      for (const slug of segmentSlugs) {
        const id = segmentBySlug.get(slug);
        if (id) segmentIds.push(id);
      }
      if (segmentIds.length !== segmentSlugs.length) {
        errors.push({ sheet: masterSheetName, row, code: data.code, message: "Ada slug segmen yang tidak dikenal" });
        continue;
      }

      if (!dryRun) {
        const slug = `${data.code.toLowerCase()}-${slugify(data.titleId)}`;
        const existing = await prisma.program.findUnique({ where: { code: data.code } });
        const program = await prisma.program.upsert({
          where: { code: data.code },
          update: {
            slug,
            academyId,
            ...(cluster ? { clusterId: cluster.id } : existing?.academyId !== academyId ? { clusterId: null } : {}),
            titleId: data.titleId,
            taglineId: data.taglineId || existing?.taglineId || data.titleId,
            level: data.level as CompetencyLevel,
            days: data.days,
            priceTierKey: data.priceTierKey,
            ...(data.whyId ? { whyId: data.whyId } : {}),
            ...(data.businessRelevance ? { businessRelevance: data.businessRelevance } : {}),
            ...(data.regulatoryRelevance ? { regulatoryRelevance: data.regulatoryRelevance } : {}),
            ...(data.target ? { target: data.target } : {}),
            ...(data.topics ? { topics: splitList(data.topics) } : {}),
            ...(data.deliverables ? { deliverables: splitList(data.deliverables) } : {}),
            priceOverrideInhouse: data.priceOverrideInhouse ?? null,
            priceOverridePublic: data.priceOverridePublic ?? null,
          },
          create: {
            code: data.code,
            slug,
            academyId,
            clusterId: cluster?.id,
            titleId: data.titleId,
            taglineId: data.taglineId || `Program terapan ${data.titleId}`,
            level: data.level as CompetencyLevel,
            days: data.days,
            priceTierKey: data.priceTierKey,
            whyId: data.whyId || `Kebutuhan peningkatan kompetensi pada ${data.titleId}.`,
            businessRelevance: data.businessRelevance || "Mendukung pencapaian target bisnis dan kualitas pengendalian unit.",
            regulatoryRelevance: data.regulatoryRelevance || "Selaras dengan ketentuan OJK dan praktik terbaik industri.",
            target: data.target || "Praktisi lembaga jasa keuangan sesuai jenjang kompetensi.",
            objectives: [`Menguasai kerangka kerja dan aplikasi praktis ${data.titleId}`],
            competencies: [data.titleId],
            topics: splitList(data.topics).length ? splitList(data.topics) : [data.titleId],
            activities: "Workshop interaktif, bedah kasus, dan penyusunan rencana aksi.",
            caseStudy: "Studi kasus lembaga jasa keuangan Indonesia.",
            deliverables: splitList(data.deliverables).length ? splitList(data.deliverables) : ["Workbook & Action Plan"],
            outcomes: ["Peningkatan kesiapan implementasi di unit kerja"],
            impact: ["Indikator dampak (bukan jaminan): perbaikan konsistensi kualitas proses unit"],
            method: "Workshop terapan & studi kasus",
            trainerQual: "Praktisi senior sektor jasa keuangan Indonesia.",
            prerequisite: "Sesuai jenjang kompetensi program.",
            evaluation: "Pre/post test dan evaluasi Level 1–2.",
            packageOptions: "In-House, Publik, Online/Hybrid, atau Annual Learning Partnership.",
            formats: ["INHOUSE", "PUBLIC", "ONLINE"],
            languages: ["id"],
            tags: [data.academyCode.toLowerCase(), data.level.toLowerCase()],
            priceOverrideInhouse: data.priceOverrideInhouse ?? null,
            priceOverridePublic: data.priceOverridePublic ?? null,
            status: "PUBLISHED",
            publishedAt: new Date(),
          },
        });
        if (existing) await recordProgramSlugChange(prisma, existing.slug, slug);
        if (segmentIds.length > 0) {
          await prisma.programSegment.deleteMany({
            where: { programId: program.id, segmentId: { notIn: segmentIds } },
          });
          await prisma.programSegment.createMany({
            data: segmentIds.map((segmentId) => ({ programId: program.id, segmentId })),
            skipDuplicates: true,
          });
        }
      }
      counts.programsUpserted++;
    }
  }

  // 3. Flagship sheet
  const flagshipSheetName = wb.SheetNames.find((n) => n.toLowerCase().includes("flagship"));
  if (flagshipSheetName) {
    const rows = readSheetWithSmartHeader(wb.Sheets[flagshipSheetName], ["code", "kode"]);
    const flagships = await prisma.flagship.findMany({ where: { deletedAt: null }, select: { code: true } });
    const validCodes = new Set(flagships.map((flagship) => flagship.code));
    for (let idx = 0; idx < rows.length; idx++) {
      const r = rows[idx];
      const code = String(pickField(r, ["Code", "Kode"]) ?? "").trim();
      if (!code || (!code.startsWith("FLG-") && !validCodes.has(code) && !pickField(r, ["Title", "Judul", "Flagship"]))) {
        continue;
      }
      const titleId = String(pickField(r, ["Title", "Judul", "Flagship"]) ?? "").trim();
      const baseRaw = Number(pickField(r, ["Base Price", "Opsi A", "Opsi A (Rp jt)", "Harga"]) ?? 0);
      const basePrice = baseRaw < 10_000 ? baseRaw * 1_000_000 : baseRaw;
      if (!code || !titleId || !Number.isFinite(basePrice) || basePrice <= 0 || basePrice > 999_999_999_999.99) {
        errors.push({
          sheet: flagshipSheetName,
          row: spreadsheetRow(r, idx),
          code: code || undefined,
          message: "Baris Flagship tidak valid (code, title, basePrice wajib diisi)",
        });
        continue;
      }
      if (!validCodes.has(code)) {
        errors.push({ sheet: flagshipSheetName, row: spreadsheetRow(r, idx), code, message: "Kode Flagship tidak ditemukan" });
        continue;
      }
      if (!dryRun) {
        await prisma.flagship.updateMany({
          where: { code, deletedAt: null },
          data: { titleId, basePrice },
        });
      }
      counts.flagshipsUpserted++;
    }
  }

  if (!pricingSheetName && !masterSheetName && !flagshipSheetName) {
    errors.push({ sheet: "Workbook", row: 1, message: "Gunakan sheet Master Program, Pricing Matrix, atau Flagship" });
  }

  return {
    fileName,
    startedAt,
    finishedAt: new Date().toISOString(),
    dryRun,
    counts,
    errors,
  };
}
