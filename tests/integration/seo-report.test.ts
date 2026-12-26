import { afterAll, describe, expect, it, vi } from "vitest";
import { INSIGHT_DRAFTS } from "@/data/insight-drafts";
import { prisma } from "@/lib/db/prisma";
import { getSeoReport } from "@/lib/seo/admin-report";
import { getSitemapEntries, SITEMAP_SECTIONS } from "@/lib/seo/sitemap";

// Cache Next.js tidak tersedia di luar server.
vi.mock("@/lib/cms/settings", async (load) => {
  const settings = await load<typeof import("@/lib/cms/settings")>();
  return { ...settings, getSiteSettings: async () => settings.DEFAULT_SITE_SETTINGS };
});

afterAll(() => prisma.$disconnect());

describe("SEO report from the catalog", () => {
  it("lists every published program once in the sitemap and never lists drafts", async () => {
    const entries = (await Promise.all(SITEMAP_SECTIONS.map(getSitemapEntries))).flat().map(({ path }) => path);
    expect(new Set(entries).size).toBe(entries.length);
    const published = await prisma.program.count({ where: { status: "PUBLISHED", deletedAt: null, academy: { status: "PUBLISHED", deletedAt: null } } });
    expect(entries.filter((path) => path.startsWith("/program/"))).toHaveLength(published);
    for (const { slug } of INSIGHT_DRAFTS) expect(entries).not.toContain(`/insight/${slug}`);
  });

  it("finds no duplicate program metadata and hides leads from roles without CRM access", async () => {
    const report = await getSeoReport({ includeLeads: false });
    expect(report.metadata.duplicateTitles).toEqual([]);
    expect(report.metadata.duplicateDescriptions).toEqual([]);
    // Judul katalog yang memang panjang dibiarkan utuh; jumlahnya harus tetap kecil.
    expect(report.metadata.longTitles.length).toBeLessThan(5);
    expect(report.leads).toBeNull();
    const withLeads = await getSeoReport({ includeLeads: true });
    expect(withLeads.leads).toMatchObject({ byForm: expect.any(Array), byChannel: expect.any(Array), byKind: expect.any(Array) });
  });
});
