import type { PrismaClient } from "@prisma/client";
import { createContentVersion, writeAuditEntry } from "../src/lib/audit/logger";
import masterData from "./data/master-catalog-2027.json";
import editorialData from "./data/program-editorial-2027.json";

export interface ProgramEditorialFields {
  objectives: string[];
  outcomes: string[];
  prerequisite: string;
  activities: string;
  evaluation: string;
  trainerQual: string;
}
export type ProgramEditorialPatch = Partial<ProgramEditorialFields>;

const fields = ["objectives", "outcomes", "prerequisite", "activities", "evaluation", "trainerQual"] as const;
const baselineByCode = new Map(masterData.programs.map((p) => [p.code, p]));
const editorialByCode: Record<string, ProgramEditorialPatch> = editorialData;
const sameValue = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function getProgramEditorialCopy(code: string): ProgramEditorialPatch {
  return editorialByCode[code] ?? {};
}

/** Compare against the catalog baseline field by field. An editor's newer copy always wins. */
export function planProgramEditorial(code: string, current: ProgramEditorialFields) {
  const baseline = baselineByCode.get(code);
  const desired = getProgramEditorialCopy(code);
  const data: ProgramEditorialPatch = {};
  const before: ProgramEditorialPatch = {};
  const skipped: Array<keyof ProgramEditorialFields> = [];
  const alreadyCurrent: Array<keyof ProgramEditorialFields> = [];
  if (!baseline) return { data, before, skipped, alreadyCurrent };

  function compareField<K extends keyof ProgramEditorialFields>(field: K) {
    const proposed = desired[field];
    if (proposed === undefined) return;
    if (sameValue(current[field], proposed)) {
      alreadyCurrent.push(field);
    } else if (baseline && sameValue(current[field], baseline[field])) {
      data[field] = proposed;
      before[field] = current[field];
    } else {
      skipped.push(field);
    }
  }
  for (const field of fields) compareField(field);
  return { data, before, skipped, alreadyCurrent };
}

export async function applyProgramEditorial(
  prisma: PrismaClient,
  options: { execute?: boolean; codes?: string[]; academies?: string[] } = {},
) {
  const execute = options.execute === true;
  const catalog = masterData.programs.filter((p) =>
    (!options.codes || options.codes.includes(p.code)) &&
    (!options.academies || options.academies.includes(p.academyCode)),
  );
  if (!catalog.length) throw new Error("No matching catalog codes");
  const codes = catalog.map(({ code }) => code);
  const rows = await prisma.program.findMany({
    where: { code: { in: codes }, status: "PUBLISHED", deletedAt: null },
    select: {
      id: true, code: true, updatedAt: true, objectives: true, outcomes: true,
      prerequisite: true, activities: true, evaluation: true, trainerQual: true,
    },
  });
  const byCode = new Map(rows.map((row) => [row.code, row]));
  const report = {
    execute, reviewed: rows.length, planned: [] as Array<{ code: string; fields: string[] }>,
    applied: [] as string[], skipped: [] as Array<{ code: string; fields: string[] }>,
    notPublished: codes.filter((code) => !byCode.has(code)),
  };

  for (const code of codes) {
    const row = byCode.get(code);
    if (!row) continue;
    const plan = planProgramEditorial(code, row);
    const changed = Object.keys(plan.data);
    if (plan.skipped.length) report.skipped.push({ code, fields: plan.skipped });
    if (!changed.length) continue;
    report.planned.push({ code, fields: changed });
    if (!execute) continue;

    await prisma.$transaction(async (tx) => {
      // Optimistic concurrency prevents overwriting an editor's newer changes or a status change.
      const saved = await tx.program.update({
        where: { id: row.id, updatedAt: row.updatedAt, status: "PUBLISHED", deletedAt: null },
        data: plan.data,
      });
      await createContentVersion({
        entityType: "PROGRAM", entityId: row.id, snapshot: saved,
        note: "Penyempurnaan bahasa katalog 2027 (editorial only)",
      }, tx);
      await writeAuditEntry(tx, {
        action: "PROGRAM_EDITORIAL_APPLIED", entityType: "PROGRAM", entityId: row.id,
        before: plan.before, after: plan.data,
      });
    });
    report.applied.push(code);
  }
  return report;
}
