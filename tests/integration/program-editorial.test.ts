import { afterAll, describe, expect, it } from "vitest";
import { applyProgramEditorial, getProgramEditorialCopy } from "../../prisma/program-editorial";
import masterData from "../../prisma/data/master-catalog-2027.json";
import { prisma } from "@/lib/db/prisma";
import { getProgramDetailBySlugOrCode } from "@/lib/catalog/queries";

afterAll(() => prisma.$disconnect());

describe("program editorial reconciliation", () => {
  it("previews without writes, preserves editor changes, applies safely and is idempotent", async () => {
    const code = "SBG-F01";
    const baseline = masterData.programs.find((p) => p.code === code)!;
    const before = await prisma.program.findUniqueOrThrow({ where: { code } });
    const edited = ["Tujuan yang telah dikonfirmasi editor."];
    try {
      await prisma.program.update({
        where: { code },
        data: { objectives: edited, outcomes: baseline.outcomes },
      });
      const preview = await applyProgramEditorial(prisma, { codes: [code] });
      expect(preview.execute).toBe(false);
      expect(preview.applied).toEqual([]);
      expect(preview.planned).toEqual([{ code, fields: ["outcomes"] }]);
      expect(preview.skipped).toEqual([{ code, fields: ["objectives"] }]);
      expect((await prisma.program.findUniqueOrThrow({ where: { code } })).outcomes).toEqual(baseline.outcomes);

      const publicDetail = await getProgramDetailBySlugOrCode(code);
      expect(publicDetail?.program.objectives).toEqual(edited);
      expect(publicDetail?.program.outcomes).toEqual(getProgramEditorialCopy(code).outcomes);
      expect(publicDetail?.program.syllabusJson).toEqual(before.syllabusJson);
      expect((await prisma.program.findUniqueOrThrow({ where: { code } })).outcomes).toEqual(baseline.outcomes);

      const applied = await applyProgramEditorial(prisma, { codes: [code], execute: true });
      expect(applied.applied).toEqual([code]);
      const after = await prisma.program.findUniqueOrThrow({ where: { code } });
      expect(after.objectives).toEqual(edited);
      expect(after.outcomes).toEqual(getProgramEditorialCopy(code).outcomes);
      expect(after.topics).toEqual(before.topics);
      expect(after.days.toString()).toBe(before.days.toString());
      expect(after.priceTierKey).toBe(before.priceTierKey);
      expect(after.regulatoryRelevance).toBe(before.regulatoryRelevance);
      expect(after.syllabusJson).toEqual(before.syllabusJson);
      expect((await applyProgramEditorial(prisma, { codes: [code], execute: true })).applied).toEqual([]);
    } finally {
      await prisma.program.update({
        where: { code },
        data: { objectives: before.objectives, outcomes: before.outcomes },
      });
    }
  });
});
