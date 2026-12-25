import { describe, expect, it } from "vitest";
// @ts-expect-error Skrip audit berupa modul JavaScript tanpa deklarasi tipe.
import { parsePage } from "../../scripts/seo/html.mjs";
// @ts-expect-error Skrip audit berupa modul JavaScript tanpa deklarasi tipe.
import { evaluateSite } from "../../scripts/seo/rules.mjs";

const origin = "https://rtiinstitute.id";
const organization = { "@context": "https://schema.org", "@type": "Organization", "@id": `${origin}/#organization`, name: "RTI", url: origin, logo: "x" };
const breadcrumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{}] };

function html(route: string, options: { title?: string; h1?: string; robots?: string; body?: string; schemas?: object[] } = {}) {
  return `<html lang="id"><head><title>${options.title ?? `Judul ${route}`}</title>
    <meta name="viewport" content="width=device-width"/><meta name="description" content="Deskripsi ${route} ${"yang cukup panjang ".repeat(5)}"/>
    <meta name="robots" content="${options.robots ?? "index, follow"}"/>
    ${["title", "description", "image", "url", "type"].map((key) => `<meta property="og:${key}" content="x"/>`).join("")}
    <meta name="twitter:card" content="summary"/><link rel="canonical" href="${origin}${route === "/" ? "" : route}"/>
    ${(options.schemas ?? [organization, breadcrumb]).map((item) => `<script type="application/ld+json">${JSON.stringify(item)}</script>`).join("")}</head>
    <body><main><h1>${options.h1 ?? `Heading ${route}`}</h1>${options.body ?? ""}<p>${"kata ".repeat(210)}</p></main></body></html>`;
}

function evaluate(pages: Record<string, string | { status: number }>, sitemap = Object.keys(pages), sitemapStatus = 200) {
  const map = new Map(Object.entries(pages).map(([route, value]) => {
    const parsed = typeof value === "string" ? parsePage(value) : undefined;
    return [route, {
      route, depth: 1, status: parsed ? 200 : (value as { status: number }).status, html: parsed, ms: 1,
      links: parsed?.anchors.map((anchor: { href: string; text: string }) => ({ route: anchor.href, text: anchor.text })) ?? [],
    }];
  }));
  const report = evaluateSite({
    base: origin, origin, sampled: false, pages: map, reachable: new Set(map.keys()), missingStatus: 404,
    sitemapFiles: [{ route: "/sitemap.xml", status: 200 }, { route: "/sitemaps/program", status: sitemapStatus }],
    robots: { status: 200, body: `User-Agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${origin}/sitemap.xml` },
    sitemap: sitemap.map((route) => ({ loc: origin + (route === "/" ? "" : route), lastmod: null })),
  });
  return (id: string) => report.rules.find((rule: { id: string }) => rule.id === id).failures as Array<{ url: string; evidence: string }>;
}

describe("SEO audit rules", () => {
  it("passes a healthy site", () => {
    const failures = evaluate({ "/": html("/", { body: '<a href="/a">A</a>' }), "/a": html("/a") });
    for (const id of ["TECH-01", "TECH-02", "TECH-09", "TECH-06", "LINK-01", "META-02", "CONT-01", "DATA-02", "DATA-03", "DATA-05"]) expect(failures(id), id).toEqual([]);
  });

  it("fails when a sitemap file or the homepage is down instead of skipping the empty rules", () => {
    expect(evaluate({ "/": html("/") }, ["/"], 500)("TECH-09")).toEqual([{ url: "/sitemaps/program", evidence: "HTTP 500" }]);
    expect(evaluate({ "/": { status: 500 } }, [])("TECH-09").map((item) => item.url)).toEqual(["/sitemap.xml", "/"]);
  });

  it("reports broken links with the page that contains them", () => {
    const failures = evaluate({ "/": html("/", { body: '<a href="/hilang">x</a>' }), "/hilang": { status: 404 } }, ["/"]);
    expect(failures("LINK-01")).toEqual([{ url: "/hilang", evidence: "HTTP 404, ditautkan dari /" }]);
  });

  it("catches noindex pages in the sitemap, duplicate metadata, and missing breadcrumbs", () => {
    const failures = evaluate({
      "/a": html("/a", { title: "Sama", h1: "Sama" }), "/b": html("/b", { title: "Sama", h1: "Sama" }),
      "/c": html("/c", { robots: "noindex" }), "/d": html("/d", { schemas: [organization] }),
    });
    expect(failures("TECH-02").map((item) => item.url)).toEqual(["/c"]);
    expect(failures("META-02")).toHaveLength(1);
    expect(failures("CONT-05")).toHaveLength(1);
    expect(failures("DATA-03").map((item) => item.url)).toEqual(["/d"]);
  });

  it("flags FAQ markup that visitors cannot see", () => {
    const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ name: "Pertanyaan tersembunyi?" }] };
    const page = (body: string) => evaluate({ "/a": html("/a", { schemas: [organization, breadcrumb, faq], body }) })("DATA-04");
    expect(page("")).toHaveLength(1);
    expect(page("<h3>Pertanyaan tersembunyi?</h3>")).toEqual([]);
  });
});
