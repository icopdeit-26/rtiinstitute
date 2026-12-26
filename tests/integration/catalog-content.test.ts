import { Prisma } from "@prisma/client";
import { afterAll, describe, expect, it } from "vitest";
import { applyCatalogContent } from "../../prisma/catalog-content";
import previousText from "../../prisma/data/regulation-text-before-2027.json";
import { prisma } from "@/lib/db/prisma";

afterAll(() => prisma.$disconnect());

const read = (code: string) => prisma.program.findUniqueOrThrow({ where: { code }, include: { regulations: { include: { regulation: true } } } });

describe("applyCatalogContent", () => {
  it("memulihkan program lama, menjaga suntingan editor, dan aman diulang", async () => {
    const [old, edited] = await Promise.all([read("IAC-14"), read("IAC-20")]);
    const editedText = "Landasan yang ditulis editor";
    try {
      await prisma.program.update({ where: { id: old.id }, data: { regulatoryRelevance: previousText["IAC-14"], syllabusJson: Prisma.DbNull } });
      await prisma.program.update({ where: { id: edited.id }, data: { regulatoryRelevance: editedText } });

      const preview = await applyCatalogContent(prisma, { academies: ["IAC"] });
      expect(preview).toMatchObject({ execute: false, regulationText: ["IAC-14"], syllabi: ["IAC-14"] });
      expect((await read("IAC-14")).syllabusJson).toBeNull();

      const applied = await applyCatalogContent(prisma, { execute: true, academies: ["IAC"] });
      expect(applied.skipped).toEqual([{ code: "IAC-20", reason: "landasan regulasi sudah disunting" }]);
      const restored = await read("IAC-14");
      expect(restored.regulatoryRelevance).toBe(old.regulatoryRelevance);
      expect(restored.syllabusJson).toEqual(old.syllabusJson);
      expect(restored.regulations.map(({ regulation }) => regulation.title).join()).toContain("POJK 15/2024");
      expect((await read("IAC-20")).regulatoryRelevance).toBe(editedText);

      const again = await applyCatalogContent(prisma, { execute: true, academies: ["IAC"] });
      expect(again).toMatchObject({ regulationsAdded: [], regulationText: [], regulationLinks: [], syllabi: [] });
    } finally {
      await prisma.program.update({ where: { id: old.id }, data: { regulatoryRelevance: old.regulatoryRelevance, syllabusJson: old.syllabusJson! } });
      await prisma.program.update({ where: { id: edited.id }, data: { regulatoryRelevance: edited.regulatoryRelevance } });
    }
  });

  it("tidak menyisakan pekerjaan pada katalog yang baru diinisialisasi", async () => {
    const report = await applyCatalogContent(prisma, { academies: ["GRC", "TFB", "SBG", "LHP"] });
    expect(report).toMatchObject({ regulationsAdded: [], regulationText: [], regulationLinks: [], syllabi: [], skipped: [] });
  });
});
