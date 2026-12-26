import { describe, expect, it } from "vitest";
import masterData from "../../prisma/data/master-catalog-2027.json";
import previousText from "../../prisma/data/regulation-text-before-2027.json";
import syllabi from "../../prisma/data/syllabi-2027.json";
import { matchRegulationIds } from "../../prisma/regulation-links";
import { CASE_STUDIES } from "@/data/case-studies";
import { EXPERTS, findReviewer, type PublicationConsent } from "@/data/experts";
import { INSIGHT_ARTICLES_2027 } from "@/data/insights-2027";
import type { SyllabusSession } from "@/lib/catalog/training-kits";

const SYLLABI = syllabi as Record<string, SyllabusSession[]>;
const programs = masterData.programs;
const byCode = new Map(programs.map((program) => [program.code, program]));

describe("silabus per sesi", () => {
  it("tersedia untuk semua program selain SBG-L13, yang silabusnya disusun terpisah", () => {
    expect(Object.keys(SYLLABI).sort()).toEqual(programs.map(({ code }) => code).filter((code) => code !== "SBG-L13").sort());
  });

  it("mengikuti durasi dan memuat setiap pokok bahasan, kasus, serta keluaran resmi", () => {
    for (const [code, sessions] of Object.entries(SYLLABI)) {
      const program = byCode.get(code)!;
      expect(sessions.map(({ sessionNo }) => sessionNo), code).toEqual(sessions.map((_, index) => index + 1));
      expect(new Set(sessions.map(({ day }) => day)).size, code).toBe(program.days);
      expect(new Set(sessions.map(({ day, timeRange }) => day + timeRange)).size, code).toBe(sessions.length);
      // Program lima hari memecah tiap pokok bahasan menjadi beberapa sesi dengan judul sendiri.
      if (program.days <= 3) expect(sessions.slice(0, -1).map(({ title }) => title), code).toEqual(program.topics);
      for (const deliverable of program.deliverables) expect(sessions.at(-1)!.subtopics.join(" "), code).toContain(deliverable);
      for (const session of sessions) {
        expect(session.subtopics.length, `${code} sesi ${session.sessionNo}`).toBeGreaterThanOrEqual(2);
        expect(session.title.length, code).toBeLessThanOrEqual(240);
      }
    }
  });

  it("ditulis khas per program, bukan templat berulang", () => {
    const uses = new Map<string, number>();
    const subtopics = Object.values(SYLLABI).flatMap((sessions) => sessions.flatMap((session) => session.subtopics));
    for (const text of subtopics) uses.set(text.toLowerCase(), (uses.get(text.toLowerCase()) ?? 0) + 1);
    expect([...uses.values()].filter((count) => count > 1).length / uses.size).toBeLessThan(0.05);
    expect(Math.max(...uses.values())).toBeLessThanOrEqual(5);
  });
});

describe("landasan regulasi", () => {
  it("memasangkan aturan khusus dengan aturan payung atau perubahannya", () => {
    for (const { code, regulatoryRelevance: text } of programs) {
      if (/POJK (1\/POJK\.03\/2019|46\/POJK\.03\/2017)/.test(text)) expect(text, code).toContain("POJK 17/2023");
      if (text.includes("42/POJK.03/2015")) expect(text, code).toContain("POJK 19/2024");
      if (text.includes("50/POJK.03/2017")) expect(text, code).toContain("POJK 20/2024");
    }
    expect(byCode.get("IAC-14")!.regulatoryRelevance).toContain("POJK 15/2024");
    for (const [code, before] of Object.entries(previousText)) expect(byCode.get(code)!.regulatoryRelevance, code).not.toBe(before);
  });

  it("menautkan regulasi baru tanpa tertukar dengan nomor yang mirip", () => {
    const regs = masterData.regulations.map(({ code, title }) => ({ id: code.slice(0, 6), code, title }));
    expect(matchRegulationIds("POJK 15/2024; COSO 2013", regs)).toEqual(["REG-33", "REG-25"]);
    expect(matchRegulationIds("POJK 42/POJK.03/2017 (PPKPB); POJK 40/2019 (kualitas aset)", regs)).toEqual([]);
    expect(matchRegulationIds(byCode.get("TFB-11")!.regulatoryRelevance, regs)).toEqual(["REG-34", "REG-24"]);
    expect(matchRegulationIds(byCode.get("GRC-C14")!.regulatoryRelevance, regs)).toEqual(["REG-03", "REG-04"]);
  });
});

describe("peninjau, trainer, dan studi kasus", () => {
  const academies = new Set(masterData.academies.map(({ code }) => code));
  const checkConsent = (consent: PublicationConsent, label: string) => {
    expect(consent.signedOn, label).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Date.parse(consent.signedOn), label).toBeLessThanOrEqual(Date.now());
    expect(consent.reference.trim().length, label).toBeGreaterThan(3);
  };

  it("hanya memuat ahli berizin dan tanpa kontak pribadi", () => {
    expect(new Set(EXPERTS.map(({ slug }) => slug)).size).toBe(EXPERTS.length);
    for (const expert of EXPERTS) {
      checkConsent(expert.consent, expert.slug);
      expect(expert.academyCodes.length && expert.academyCodes.every((code) => academies.has(code)), expert.slug).toBe(true);
      expect(JSON.stringify(expert), expert.slug).not.toMatch(/@|\+62|\b08\d{7,}/);
    }
  });

  it("hanya memuat studi kasus berizin yang tertaut ke program nyata", () => {
    for (const item of CASE_STUDIES) {
      checkConsent(item.consent, item.slug);
      expect(item.results.length, item.slug).toBeGreaterThan(0);
      expect(item.programCodes.length && item.programCodes.every((code) => byCode.has(code)), item.slug).toBe(true);
    }
  });

  it("peninjau artikel terdaftar dan menguasai bidangnya", () => {
    for (const article of INSIGHT_ARTICLES_2027.filter(({ reviewedBy }) => reviewedBy)) {
      const reviewer = findReviewer(article.reviewedBy);
      expect(reviewer, article.slug).toBeDefined();
      expect(article.relatedAcademyCodes.some((code) => reviewer!.academyCodes.includes(code)), article.slug).toBe(true);
    }
  });
});
