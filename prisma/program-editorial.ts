import type { PrismaClient } from "@prisma/client";
import { createContentVersion, writeAuditEntry } from "../src/lib/audit/logger";
import masterData from "./data/master-catalog-2027.json";
import { planProgramEditorial } from "./program-editorial-copy";
export { getProgramEditorialCopy, planProgramEditorial } from "./program-editorial-copy";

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
