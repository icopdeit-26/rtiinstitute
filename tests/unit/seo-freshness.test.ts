import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { STRATEGIC_PAGES } from "@/data/strategic-pages";
import { detail, renderSitemapIndex, renderUrlSet } from "@/lib/seo/sitemap";
// @ts-expect-error Skrip berupa modul JavaScript tanpa deklarasi tipe.
import { parseSitemap, readOwnershipToken, selectUrls } from "../../scripts/seo/indexnow.mjs";

const origin = "https://rtiinstitute.id";
const day = (value: string) => new Date(value);

describe("sitemap lastmod", () => {
  it("uses the newer of the database date and the code revision", () => {
    const items = [{ slug: "lama", updatedAt: day("2026-11-24") }, { slug: "baru", updatedAt: day("2027-01-10") }];
    expect(detail("/program", items, day("2026-12-26")).map((entry) => entry.lastModified)).toEqual([day("2026-12-26"), day("2027-01-10")]);
    expect(detail("/flagship", items)[0].lastModified).toEqual(day("2026-11-24"));
  });

  it("only accepts valid landing page dates that are not in the future", () => {
    const dated = STRATEGIC_PAGES.flatMap((page) => page.updatedAt ?? []);
    expect(dated.length).toBeGreaterThan(0);
    for (const value of dated) {
      expect(value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Date.parse(value)).toBeLessThanOrEqual(Date.now());
    }
  });
});

describe("IndexNow submission", () => {
  it("reads the sitemap exactly as the site writes it", () => {
    expect(parseSitemap(renderSitemapIndex(origin, [{ section: "program" }]))).toEqual([{ loc: `${origin}/sitemaps/program.xml`, lastmod: undefined }]);
    expect(parseSitemap(renderUrlSet(origin, [{ path: "/a&b", lastModified: day("2026-12-26") }]))).toEqual([
      { loc: `${origin}/a&b`, lastmod: "2026-12-26T00:00:00.000Z" },
    ]);
  });

  it("selects unique pages of this site and honours the start date", () => {
    const entries = [
      { loc: `${origin}/baru`, lastmod: "2026-12-26T00:00:00.000Z" },
      { loc: `${origin}/baru`, lastmod: "2026-12-26T00:00:00.000Z" },
      { loc: `${origin}/lama`, lastmod: "2026-11-24T00:00:00.000Z" },
      { loc: `${origin}/tanpa-tanggal` },
      { loc: "https://rtiinstitute.id.contoh.com/x", lastmod: "2026-12-26" },
    ];
    expect(selectUrls(entries)).toEqual([`${origin}/baru`, `${origin}/lama`, `${origin}/tanpa-tanggal`]);
    expect(selectUrls(entries, { since: "2026-12-26" })).toEqual([`${origin}/baru`]);
    for (const since of ["26-12-2026", "kemarin", "2026-13-40"]) expect(() => selectUrls(entries, { since })).toThrow("--since");
  });

  it("requires one ownership file whose content matches its name", () => {
    expect(readOwnershipToken()).toMatch(/^[a-f0-9]{32}$/);
    const directory = mkdtempSync(path.join(tmpdir(), "indexnow-"));
    expect(() => readOwnershipToken(directory)).toThrow("tepat satu");
    writeFileSync(path.join(directory, `${"a".repeat(32)}.txt`), "berbeda");
    expect(() => readOwnershipToken(directory)).toThrow("tidak sama");
  });
});
