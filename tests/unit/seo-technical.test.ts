import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DESCRIPTION_LIMIT, TITLE_LIMIT, buildPageMetadata, fitDescription, pickTitle } from "@/lib/seo/metadata";
import { durationText, joinId, programSeoDescription, programSeoTitle } from "@/lib/seo/program-copy";
import { redirectToSlug } from "@/lib/seo/redirect";
import { isSitemapSection, renderSitemapIndex, renderUrlSet, SITEMAP_SECTIONS } from "@/lib/seo/sitemap";
import { proxy } from "@/proxy";

vi.mock("@/lib/analytics/server-consent", () => ({ sanitizeAttribution: () => undefined }));

const origin = "https://rtiinstitute.id";

describe("canonical host", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
    vi.stubEnv("RTI_INGRESS_MODE", "managed");
  });
  afterEach(() => vi.unstubAllEnvs());

  const visit = (host: string, init: { method?: string; headers?: Record<string, string> } = {}) =>
    proxy(new NextRequest(`${origin}/pelatihan/icofr?utm_source=x`, {
      method: init.method, headers: { host, "x-real-ip": "192.0.2.1", ...init.headers },
    }));

  it("redirects www page views to the canonical origin and keeps the query", async () => {
    const response = await visit("www.rtiinstitute.id");
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(`${origin}/pelatihan/icofr?utm_source=x`);
    // Respons yang tersimpan di CDN tanpa membedakan host akan membuat pengunjung host kanonis berputar.
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it("honours the forwarded host set by the CDN", async () => {
    expect((await visit("127.0.0.1:3000", { headers: { "x-forwarded-host": "www.rtiinstitute.id" } })).status).toBe(301);
    expect((await visit("www.rtiinstitute.id", { headers: { "x-forwarded-host": "rtiinstitute.id" } })).status).toBe(200);
    expect((await visit("www.rtiinstitute.id", { headers: { "x-forwarded-host": "app.internal" } })).status).toBe(301);
  });

  it("never redirects the canonical host, other hosts, or form submissions", async () => {
    expect((await visit("rtiinstitute.id")).status).toBe(200);
    expect((await visit("www.contoh.id")).status).toBe(200);
    expect((await visit("www.rtiinstitute.id", { method: "POST" })).headers.get("location")).toBeNull();
  });
});

describe("search snippets", () => {
  it("drops the brand suffix only when the full title is too long", () => {
    const page = (title: string) => buildPageMetadata({ title, description: "Uji.", canonicalPath: "/x" });
    expect(page("Katalog Program").title).toBe("Katalog Program");
    const long = "Pelatihan Internal Control over Financial Reporting (ICOFR)";
    expect(page(long).title).toEqual({ absolute: long });
    expect(page(long).openGraph?.title).toBe(`${long} | RTI Institute`);
  });

  it("cuts long descriptions at a sentence, otherwise at a word", () => {
    const first = "Kalimat pertama cukup panjang untuk berdiri sendiri sebagai ringkasan halaman di hasil pencarian Google.";
    expect(fitDescription(`${first} ${"kata ".repeat(40)}`)).toBe(first);
    const cut = fitDescription("kata panjang ".repeat(30));
    expect(cut.length).toBeLessThanOrEqual(DESCRIPTION_LIMIT);
    expect(cut).toMatch(/(kata|panjang)…$/);
    expect(fitDescription("  Pendek   saja. ")).toBe("Pendek saja.");
    expect(fitDescription(`${"kata ".repeat(24)}sesuai UU No. 27 Tahun 2022 tentang pelindungan data pribadi bagi bank.`)).not.toMatch(/No\.$/);
  });

  it("keeps the program code while it fits because it separates programs with the same name", () => {
    expect(programSeoTitle("Liquidity Risk Management", "TFB-10")).toBe("Pelatihan Liquidity Risk Management (TFB-10)");
    expect(programSeoTitle("Liquidity Risk Management", "GRC-R11")).not.toBe(programSeoTitle("Liquidity Risk Management", "TFB-10"));
    const long = "Internal Liquidity Adequacy Assessment Process (ILAAP) untuk Bank";
    expect(programSeoTitle(long, "TFB-13")).toBe(long);
    expect(pickTitle(["x".repeat(TITLE_LIMIT + 1), "pendek"])).toBe("pendek");
  });

  it("describes a program from its own catalog data", () => {
    const text = programSeoDescription({
      titleId: "Continuous Auditing", taglineId: "Audit yang berjalan terus-menerus", level: "ADVANCED", days: 2,
      topics: ["Konsep", "Indikator", "Otomasi", "Eksepsi"], formats: ["INHOUSE", "HYBRID"],
    });
    expect(text).toBe("Audit yang berjalan terus-menerus. Pelatihan tingkat lanjutan 2 hari: Konsep, Indikator, Otomasi. Tersedia in-house atau hybrid.");
    expect(durationText(0.5)).toBe("4 jam");
    expect(joinId(["a", "b", "c"])).toBe("a, b, dan c");
  });
});

describe("short program codes", () => {
  it("redirect to the full address without losing campaign parameters", () => {
    const target = (query: Record<string, string | string[] | undefined>) => {
      try { return redirectToSlug("/program/iac-14-icofr", query); } catch (error) { return (error as { digest: string }).digest.split(";")[2]; }
    };
    expect(target({})).toBe("/program/iac-14-icofr");
    expect(target({ utm_source: "li", tag: ["a", "b"], kosong: undefined })).toBe("/program/iac-14-icofr?utm_source=li&tag=a&tag=b");
  });
});

describe("sitemaps", () => {
  it("lists every section and escapes URLs", () => {
    const index = renderSitemapIndex(origin, SITEMAP_SECTIONS.map((section) => ({ section })));
    for (const section of SITEMAP_SECTIONS) expect(index).toContain(`<loc>${origin}/sitemaps/${section}.xml</loc>`);
    const urls = renderUrlSet(origin, [{ path: "/" }, { path: "/a&b", lastModified: new Date("2026-12-01T00:00:00Z") }]);
    expect(urls).toContain(`<loc>${origin}</loc></url>`);
    expect(urls).toContain(`<loc>${origin}/a&amp;b</loc><lastmod>2026-12-01T00:00:00.000Z</lastmod>`);
    expect(isSitemapSection("program")).toBe(true);
    expect(isSitemapSection("../admin")).toBe(false);
  });
});
