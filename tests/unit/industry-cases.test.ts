import { describe, expect, it } from "vitest";
import masterData from "../../prisma/data/master-catalog-2027.json";
import { CASE_STUDIES } from "@/data/case-studies";
import { INDUSTRY_CASES, INDUSTRY_CASE_THEMES, industryCasesForProgram } from "@/data/industry-cases";

const programs = new Map(masterData.programs.map((program) => [program.code, program]));

describe("kasus industri", () => {
  it("punya alamat unik yang tidak bentrok dengan studi kasus klien", () => {
    const slugs = [...INDUSTRY_CASES, ...CASE_STUDIES].map(({ slug }) => slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("selalu menautkan sumber publik lengkap dan mencatat tanggal pemeriksaan", () => {
    for (const { slug, sources, checkedOn } of INDUSTRY_CASES) {
      expect(sources.length, slug).toBeGreaterThan(0);
      for (const { label, url } of sources) {
        expect(label.length, slug).toBeGreaterThan(3);
        expect(new URL(url).protocol, url).toBe("https:");
        expect(new URL(url).pathname.length, url).toBeGreaterThan(10);
        expect(url, slug).not.toMatch(/\.\.\.|…|\s/);
      }
      expect(Date.parse(checkedOn), slug).toBeLessThanOrEqual(Date.now());
    }
  });

  it("memuat fakta, pelajaran, dan bahan diskusi", () => {
    for (const item of INDUSTRY_CASES) {
      expect(item.facts.length, item.slug).toBeGreaterThanOrEqual(2);
      expect(item.lessons.length, item.slug).toBeGreaterThanOrEqual(2);
      expect(item.questions.length, item.slug).toBeGreaterThanOrEqual(2);
      expect(item.summary.length, item.slug).toBeLessThanOrEqual(180);
    }
  });

  it("tertaut ke program nyata dan mencakup semua academy serta tema", () => {
    const covered = new Set<string>();
    for (const { slug, programCodes } of INDUSTRY_CASES) {
      expect(new Set(programCodes).size, slug).toBe(programCodes.length);
      for (const code of programCodes) {
        expect(programs.has(code), `${slug} ${code}`).toBe(true);
        covered.add(programs.get(code)!.academyCode);
      }
    }
    expect([...covered].sort()).toEqual(masterData.academies.map(({ code }) => code).sort());
    expect(new Set(INDUSTRY_CASES.map(({ theme }) => theme)).size).toBe(INDUSTRY_CASE_THEMES.length);
  });

  it("tidak menumpuk di satu halaman program", () => {
    for (const code of programs.keys()) expect(industryCasesForProgram(code).length, code).toBeLessThanOrEqual(4);
  });
});
