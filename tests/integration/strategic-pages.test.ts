import { readFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { INSIGHT_ARTICLES_2027 } from "@/data/insights-2027";
import { getStrategicPageBySlug, STRATEGIC_PAGES, strategicPath } from "@/data/strategic-pages";
import { prisma } from "@/lib/db/prisma";

afterAll(() => prisma.$disconnect());

describe("strategic landing pages", () => {
  it("have unique, complete search metadata", () => {
    for (const key of ["slug", "seoTitle", "seoDescription", "h1", "lead"] as const) {
      expect(new Set(STRATEGIC_PAGES.map((page) => page[key])).size, key).toBe(STRATEGIC_PAGES.length);
    }
    for (const page of STRATEGIC_PAGES) {
      expect(`${page.seoTitle} | RTI Institute`.length, page.slug).toBeLessThanOrEqual(75);
      expect(page.seoDescription.length, page.slug).toBeGreaterThanOrEqual(110);
      expect(page.seoDescription.length, page.slug).toBeLessThanOrEqual(175);
      expect(page.faqs.length, page.slug).toBeGreaterThanOrEqual(3);
    }
  });

  it("do not repeat body copy between pages", () => {
    const texts = STRATEGIC_PAGES.flatMap((page) => [...page.problems, ...page.approach].map((item) => item.text));
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("only reference published programs, flagships, articles, and pages", async () => {
    const codes = [...new Set(STRATEGIC_PAGES.flatMap((page) => page.programCodes))];
    const flagshipCodes = [...new Set(STRATEGIC_PAGES.flatMap((page) => page.flagshipCode ?? []))];
    const where = { status: "PUBLISHED", deletedAt: null } as const;
    expect(await prisma.program.count({ where: { ...where, code: { in: codes } } })).toBe(codes.length);
    expect(await prisma.flagship.count({ where: { ...where, code: { in: flagshipCodes } } })).toBe(flagshipCodes.length);
    const articles = new Set(INSIGHT_ARTICLES_2027.filter((item) => item.status === "PUBLISHED").map((item) => item.slug));
    for (const page of STRATEGIC_PAGES) {
      for (const slug of page.insightSlugs) expect(articles.has(slug), slug).toBe(true);
      for (const slug of page.related) expect(getStrategicPageBySlug(slug), slug).toBeDefined();
    }
  });

  it("header and home links to landing pages all exist", () => {
    const paths = new Set(STRATEGIC_PAGES.map(strategicPath));
    for (const file of ["src/components/layout/SiteHeader.tsx", "src/components/home/FluidHome.tsx", "src/components/layout/SiteFooter.tsx"]) {
      for (const [, path] of readFileSync(file, "utf8").matchAll(/"(\/(?:pelatihan|layanan)\/[a-z0-9-]+)"/g)) expect(paths.has(path), `${file}: ${path}`).toBe(true);
    }
  });
});
