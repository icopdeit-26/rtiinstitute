import type { Prisma, PrismaClient, RegulationCategory } from "@prisma/client";
import { createContentVersion } from "../src/lib/audit/logger";
import masterData from "./data/master-catalog-2027.json";
import previousText from "./data/regulation-text-before-2027.json";
import syllabi from "./data/syllabi-2027.json";
import { matchRegulationIds } from "./regulation-links";

const SYLLABI: Record<string, Prisma.InputJsonValue> = syllabi;
const PREVIOUS_TEXT: Record<string, string> = previousText;
/** Statusnya diperiksa ulang pada 26 Desember 2026; teksnya sudah benar, hanya tautan regulasinya yang kurang. */
const LINK_ONLY = ["GRC-C04", "GRC-C05", "GRC-C06", "GRC-C07"];

export const REGULATION_REVIEW_CODES = [...Object.keys(PREVIOUS_TEXT), ...LINK_ONLY].sort();

export interface CatalogContentReport {
  execute: boolean;
  regulationsAdded: string[];
  regulationText: string[];
  regulationLinks: string[];
  syllabi: string[];
  /** Tidak disentuh karena isinya sudah diubah editor. */
  skipped: Array<{ code: string; reason: string }>;
}

/**
 * Melengkapi silabus dan memperbarui landasan regulasi pada database yang sudah berisi.
 * Hanya mengisi yang kosong atau yang masih sama dengan teks lama, jadi suntingan editor tidak tertimpa
 * dan perintah aman diulang. Tidak ada baris yang dihapus.
 */
export async function applyCatalogContent(
  prisma: PrismaClient,
  options: { execute?: boolean; academies?: string[]; parts?: Array<"regulasi" | "silabus"> } = {},
): Promise<CatalogContentReport> {
  const execute = options.execute === true;
  const parts = options.parts ?? ["regulasi", "silabus"];
  const report: CatalogContentReport = {
    execute, regulationsAdded: [], regulationText: [], regulationLinks: [], syllabi: [], skipped: [],
  };

  const regulations = await prisma.regulation.findMany({ select: { id: true, code: true, title: true } });
  if (parts.includes("regulasi")) {
    const known = new Set(regulations.map(({ code }) => code));
    for (const reg of masterData.regulations) {
      if (!reg.sourceUrl || known.has(reg.code)) continue;
      report.regulationsAdded.push(reg.code);
      const data = {
        code: reg.code, title: reg.title, category: reg.category as RegulationCategory, regStatus: reg.regStatus,
        notes: reg.notes, sourceUrl: reg.sourceUrl, lastVerifiedAt: new Date(reg.verifiedAt),
      };
      regulations.push(execute
        ? await prisma.regulation.create({ data, select: { id: true, code: true, title: true } })
        : { id: reg.code, code: reg.code, title: reg.title });
    }
  }

  const catalog = masterData.programs.filter(({ academyCode }) => !options.academies || options.academies.includes(academyCode));
  const rows = await prisma.program.findMany({
    where: { code: { in: catalog.map(({ code }) => code) }, deletedAt: null },
    select: {
      id: true, code: true, days: true, topics: true, regulatoryRelevance: true, syllabusJson: true, updatedAt: true,
      regulations: { select: { regulationId: true } },
    },
  });
  const byCode = new Map(rows.map((row) => [row.code, row]));

  for (const official of catalog) {
    const program = byCode.get(official.code);
    if (!program) {
      report.skipped.push({ code: official.code, reason: "tidak ada di database" });
      continue;
    }
    const data: Prisma.ProgramUpdateInput = {};
    let links: string[] = [];

    if (parts.includes("regulasi") && REGULATION_REVIEW_CODES.includes(official.code)) {
      const current = program.regulatoryRelevance;
      if (current === official.regulatoryRelevance || current === PREVIOUS_TEXT[official.code]) {
        if (current !== official.regulatoryRelevance) {
          data.regulatoryRelevance = official.regulatoryRelevance;
          report.regulationText.push(official.code);
        }
        const linked = new Set(program.regulations.map(({ regulationId }) => regulationId));
        links = matchRegulationIds(official.regulatoryRelevance, regulations).filter((id) => !linked.has(id));
        if (links.length) report.regulationLinks.push(official.code);
      } else {
        report.skipped.push({ code: official.code, reason: "landasan regulasi sudah disunting" });
      }
    }

    const syllabus = SYLLABI[official.code];
    const filled = Array.isArray(program.syllabusJson) && program.syllabusJson.length > 0;
    if (parts.includes("silabus") && syllabus && !filled) {
      // Judul sesi berasal dari pokok bahasan. Bila editor mengubahnya, silabus ini tidak lagi cocok.
      const sameOutline = Number(program.days) === official.days && program.topics.join("\n") === official.topics.join("\n");
      if (sameOutline) {
        data.syllabusJson = syllabus;
        report.syllabi.push(official.code);
      } else {
        report.skipped.push({ code: official.code, reason: "durasi atau pokok bahasan berbeda dari katalog" });
      }
    }

    if (!execute || (!Object.keys(data).length && !links.length)) continue;
    await prisma.$transaction(async (tx) => {
      if (links.length) {
        await tx.programRegulation.createMany({
          data: links.map((regulationId) => ({ programId: program.id, regulationId })), skipDuplicates: true,
        });
      }
      // Kondisi updatedAt membatalkan transaksi bila editor menyimpan di antara pembacaan dan penulisan.
      const saved = await tx.program.update({ where: { id: program.id, updatedAt: program.updatedAt }, data });
      if (data.regulatoryRelevance) {
        await createContentVersion({ entityType: "PROGRAM", entityId: program.id, snapshot: saved, note: "Pembaruan landasan regulasi 2027" }, tx);
      }
      if (data.syllabusJson) {
        await createContentVersion({
          entityType: "PROGRAM_TRAINING_KIT", entityId: program.id, note: "Silabus per sesi 2027",
          snapshot: { syllabusJson: saved.syllabusJson, trainingChecklistJson: saved.trainingChecklistJson },
        }, tx);
      }
      await tx.auditLog.create({
        data: {
          action: "CATALOG_CONTENT_APPLIED", entityType: "PROGRAM", entityId: program.id,
          beforeJson: { regulatoryRelevance: program.regulatoryRelevance, hadSyllabus: filled },
          afterJson: { regulatoryRelevance: saved.regulatoryRelevance, hasSyllabus: filled || Boolean(data.syllabusJson), regulationLinksAdded: links.length },
        },
      });
    });
  }
  return report;
}
