import { z } from "zod";
import { getProgramDetailBySlugOrCode, queryPrograms } from "@/lib/catalog/queries";

/**
 * Alat MCP publik. Hanya membaca katalog yang sudah tampil di situs, tanpa harga dan tanpa data klien.
 * Setiap kolom keluaran dipilih satu per satu agar kolom internal baru tidak ikut terbuka.
 */
const LEVELS = ["BASIC", "INTERMEDIATE", "ADVANCED", "EXECUTIVE"] as const;
const FORMATS = ["INHOUSE", "PUBLIC", "ONLINE", "HYBRID", "WEBINAR"] as const;
const PAGE_SIZE = 10;

const searchInput = z.strictObject({
  query: z.string().trim().max(120).optional(),
  level: z.enum(LEVELS).optional(),
  format: z.enum(FORMATS).optional(),
  academy: z.string().trim().max(80).optional(),
  page: z.number().int().min(1).max(1000).default(1),
});
const programInput = z.strictObject({ code: z.string().trim().min(1).max(160) });

const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const MCP_TOOLS = [
  {
    name: "search_programs",
    title: "Cari program pelatihan",
    description:
      "Mencari program pelatihan perbankan dan lembaga jasa keuangan di katalog RTI Institute. Hasil memuat kode, judul, level, durasi, format, regulasi terkait, dan URL. Tidak memuat harga.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", maxLength: 120, description: "Kata kunci, kode program, atau kode regulasi, misalnya \"ICoFR\" atau \"manajemen risiko\"" },
        level: { type: "string", enum: LEVELS },
        format: { type: "string", enum: FORMATS },
        academy: { type: "string", maxLength: 80, description: "Kode atau slug Academy" },
        page: { type: "integer", minimum: 1, maximum: 1000, default: 1, description: `Halaman hasil, ${PAGE_SIZE} program per halaman` },
      },
      additionalProperties: false,
    },
    annotations,
  },
  {
    name: "get_program",
    title: "Lihat detail program",
    description:
      "Mengambil detail satu program pelatihan RTI Institute: sasaran peserta, tujuan, topik, keluaran, prasyarat, evaluasi, dan regulasi terkait. Tidak memuat harga.",
    inputSchema: {
      type: "object",
      properties: { code: { type: "string", minLength: 1, maxLength: 160, description: "Kode atau slug program dari search_programs" } },
      required: ["code"],
      additionalProperties: false,
    },
    annotations,
  },
];

export interface ToolResult {
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
}

const success = (data: Record<string, unknown>): ToolResult => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
  structuredContent: data,
});
const failure = (text: string): ToolResult => ({ content: [{ type: "text", text }], isError: true });

function invalidArguments(error: z.ZodError): ToolResult {
  return failure(`Argumen tidak valid. ${error.issues.map((issue) => `${issue.path.join(".") || "arguments"}: ${issue.message}`).join("; ")}`);
}

async function searchPrograms(args: unknown, siteUrl: string): Promise<ToolResult> {
  const input = searchInput.safeParse(args);
  if (!input.success) return invalidArguments(input.error);
  const { query, level, format, academy, page } = input.data;
  const result = await queryPrograms({ q: query, level, format, academy, page, pageSize: PAGE_SIZE });
  return success({
    total: result.total,
    page: result.page,
    totalPages: result.totalPages,
    programs: result.items.map((item) => ({
      code: item.code,
      title: item.titleId,
      summary: item.taglineId,
      academy: item.academy.nameId,
      level: item.level,
      days: item.days,
      formats: item.formats,
      regulations: item.regulations.map(({ code, title }) => ({ code, title })),
      url: `${siteUrl}/program/${item.slug}`,
    })),
  });
}

async function getProgram(args: unknown, siteUrl: string): Promise<ToolResult> {
  const input = programInput.safeParse(args);
  if (!input.success) return invalidArguments(input.error);
  const detail = await getProgramDetailBySlugOrCode(input.data.code);
  if (!detail) return failure("Program tidak ditemukan. Gunakan search_programs untuk mendapatkan kode yang tersedia.");
  const { program } = detail;
  return success({
    code: program.code,
    title: program.titleId,
    summary: program.taglineId,
    academy: program.academy.nameId,
    level: program.level,
    days: Number(program.days),
    formats: program.formats,
    audience: program.target,
    prerequisite: program.prerequisite,
    objectives: program.objectives,
    competencies: program.competencies,
    topics: program.topics,
    deliverables: program.deliverables,
    evaluation: program.evaluation,
    regulations: program.regulations.map(({ regulation }) => ({ code: regulation.code, title: regulation.title })),
    url: `${siteUrl}/program/${program.slug}`,
    requestQuoteUrl: `${siteUrl}/tna?tab=rfq`,
  });
}

/** Mengembalikan null bila nama alat tidak dikenal. */
export async function callTool(name: string, args: unknown, siteUrl: string): Promise<ToolResult | null> {
  if (name === "search_programs") return searchPrograms(args ?? {}, siteUrl);
  if (name === "get_program") return getProgram(args ?? {}, siteUrl);
  return null;
}
