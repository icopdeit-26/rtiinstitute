// Aturan audit SEO. Setiap aturan mengembalikan jumlah objek yang diperiksa dan daftar kegagalan
// berikut buktinya, sehingga cakupan dan hasil bisa dilaporkan terpisah.

export const SEVERITIES = ["P0", "P1", "P2", "P3"];

const TITLE_MAX = 70;
const DESCRIPTION_MIN = 70;
const DESCRIPTION_MAX = 170;
const MIN_WORDS = 200;
const PRIVATE_ROUTE = /^\/(admin|api|portal|downloads)(\/|$)/;

const REQUIRED_SCHEMA_FIELDS = {
  Organization: ["name", "url", "logo"],
  EducationalOrganization: ["name", "url", "logo"],
  WebSite: ["name", "url"],
  WebPage: ["name", "url"],
  CollectionPage: ["name", "url"],
  AboutPage: ["name", "url"],
  ContactPage: ["name", "url"],
  BreadcrumbList: ["itemListElement"],
  Course: ["name", "description", "provider"],
  Article: ["headline", "datePublished", "dateModified", "author", "publisher", "image"],
  BlogPosting: ["headline", "datePublished", "author"],
  Service: ["name", "provider", "areaServed"],
  FAQPage: ["mainEntity"],
  Event: ["name", "startDate", "location"],
  VideoObject: ["name", "description", "thumbnailUrl", "uploadDate"],
};

const typesOf = (node) => (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]).filter(Boolean);
const wordCount = (text) => (text ? text.split(/\s+/).length : 0);
const normalized = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const blocked = (page) => /\b(noindex|none)\b/i.test(`${page.html?.robots ?? ""} ${page.xRobotsTag ?? ""}`);

function duplicates(pages, select) {
  const groups = new Map();
  for (const page of pages) {
    const value = select(page);
    if (!value) continue;
    const key = normalized(value);
    groups.set(key, [...(groups.get(key) ?? []), page.route]);
  }
  return [...groups.values()].filter((routes) => routes.length > 1);
}

function robotsGroups(body) {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const match = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    if (key === "user-agent") {
      if (!lastWasAgent) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(match[2].toLowerCase());
      lastWasAgent = true;
    } else {
      if (current && (key === "allow" || key === "disallow")) current.rules.push({ key, value: match[2] });
      lastWasAgent = false;
    }
  }
  return groups;
}

function isCrawlable(body, route, agent = "*") {
  const groups = robotsGroups(body);
  const group = groups.find((item) => item.agents.includes(agent)) ?? groups.find((item) => item.agents.includes("*"));
  if (!group) return true;
  // Aturan terpanjang menang, dan Allow menang bila panjangnya sama (RFC 9309).
  const winner = group.rules
    .filter((rule) => rule.value && route.startsWith(rule.value.replace(/\*?\$?$/, "")))
    .sort((a, b) => b.value.length - a.value.length || (a.key === "allow" ? -1 : 1))[0];
  return winner?.key !== "disallow";
}

export function evaluateSite(site) {
  const { origin, pages, sitemap, robots, reachable, sampled } = site;
  const all = [...pages.values()];
  const htmlPages = all.filter((page) => page.html);
  const indexable = htmlPages.filter((page) => !blocked(page) && !page.route.includes("?"));
  const rules = [];
  const rule = (id, severity, title, checked, failures) =>
    rules.push({ id, severity, title, checked, failures });
  const each = (id, severity, title, items, test, url = (item) => item.route) => {
    const failures = [];
    for (const item of items) {
      const evidence = test(item);
      if (evidence) failures.push({ url: url(item), evidence });
    }
    rule(id, severity, title, items.length, failures);
  };

  const sitemapRoutes = sitemap.map((entry) => {
    try {
      const url = new URL(entry.loc);
      return { ...entry, route: url.pathname + url.search, origin: url.origin };
    } catch {
      return { ...entry, route: entry.loc, origin: null };
    }
  });
  const inSitemap = new Set(sitemapRoutes.map((entry) => entry.route));
  const visitedSitemap = sitemapRoutes.filter((entry) => pages.has(entry.route));

  // --- Perayapan dan pengindeksan
  rule("TECH-01", "P0", "robots.txt valid dan tidak menutup situs", 1, [
    ...(robots.status === 200 ? [] : [{ url: "/robots.txt", evidence: `HTTP ${robots.status}` }]),
    ...(isCrawlable(robots.body, "/") ? [] : [{ url: "/robots.txt", evidence: "Beranda ditutup dari perayapan" }]),
    ...(robots.body.includes(`Sitemap: ${origin}/sitemap.xml`) ? [] : [{ url: "/robots.txt", evidence: "Baris Sitemap kanonis tidak ada" }]),
  ]);
  // Tanpa aturan ini, sitemap atau beranda yang mati hanya mengosongkan aturan lain dan audit tetap lulus.
  const home = pages.get("/");
  rule("TECH-09", "P0", "Beranda dan seluruh berkas sitemap dapat dibuka", site.sitemapFiles.length + 1, [
    ...site.sitemapFiles.filter((file) => file.status !== 200).map((file) => ({ url: file.route, evidence: `HTTP ${file.status}` })),
    ...(sitemap.length ? [] : [{ url: "/sitemap.xml", evidence: "Tidak memuat URL satu pun" }]),
    ...(home?.status === 200 && home.html ? [] : [{ url: "/", evidence: `HTTP ${home?.status ?? 0}` }]),
  ]);
  each("TECH-02", "P0", "URL sitemap kanonis, HTTP 200, dan dapat diindeks", visitedSitemap, (entry) => {
    const page = pages.get(entry.route);
    if (entry.origin !== origin) return `Origin ${entry.origin}`;
    if (page.status !== 200) return `HTTP ${page.status}${page.location ? ` ke ${page.location}` : ""}`;
    if (!page.html) return `Bukan HTML (${page.type})`;
    if (blocked(page)) return "noindex";
    if (!isCrawlable(robots.body, entry.route)) return "Ditutup robots.txt";
    if (PRIVATE_ROUTE.test(entry.route)) return "Rute privat";
    return null;
  });
  rule("TECH-03", "P1", "Sitemap tanpa URL ganda", sitemapRoutes.length,
    sitemapRoutes.filter((entry, index) => sitemapRoutes.findIndex((other) => other.route === entry.route) !== index)
      .map((entry) => ({ url: entry.route, evidence: "Muncul lebih dari sekali" })));
  each("TECH-04", "P1", "Halaman yang dapat diindeks tercantum di sitemap", sampled ? [] : indexable, (page) =>
    inSitemap.has(page.route) || page.html.canonicals[0] !== absolute(origin, page.route) ? null : "Tidak ada di sitemap");
  rule("TECH-05", "P2", "Tanggal lastmod tidak seragam untuk semua URL", sitemapRoutes.length ? 1 : 0,
    sitemapRoutes.length > 20 && new Set(sitemapRoutes.map((entry) => entry.lastmod)).size === 1
      ? [{ url: "/sitemap.xml", evidence: `Semua ${sitemapRoutes.length} URL memakai lastmod ${sitemapRoutes[0].lastmod}` }]
      : []);
  each("TECH-06", "P0", "Canonical tunggal, absolut, dan menunjuk ke diri sendiri", indexable, (page) => {
    const { canonicals } = page.html;
    if (canonicals.length !== 1) return `${canonicals.length} canonical`;
    return canonicals[0] === absolute(origin, page.route) ? null : `Canonical ${canonicals[0]}`;
  });
  rule("TECH-07", "P1", "Halaman yang tidak ada mengembalikan 404", 1,
    site.missingStatus === 404 ? [] : [{ url: "/seo-audit-halaman-yang-tidak-ada", evidence: `HTTP ${site.missingStatus}` }]);
  each("TECH-08", "P2", "Varian berparameter tidak diindeks atau berkanonik ke halaman utama",
    htmlPages.filter((page) => page.route.includes("?")), (page) => {
      const target = absolute(origin, page.route.split("?")[0]);
      return blocked(page) || page.html.canonicals[0] === target ? null : `Canonical ${page.html.canonicals[0] ?? "tidak ada"}`;
    });

  // --- Tautan
  const sources = new Map();
  for (const page of htmlPages) {
    for (const link of page.links ?? []) {
      if (!sources.has(link.route)) sources.set(link.route, new Set());
      sources.get(link.route).add(page.route);
    }
  }
  each("LINK-01", "P0", "Tautan internal tidak rusak", all.filter((page) => sources.has(page.route)), (page) =>
    page.status >= 400 || page.status === 0
      ? `HTTP ${page.status}, ditautkan dari ${[...sources.get(page.route)].slice(0, 3).join(", ")}`
      : null);
  each("LINK-02", "P2", "Tautan internal tidak melewati redirect", all.filter((page) => sources.has(page.route)), (page) =>
    page.status >= 300 && page.status < 400
      ? `HTTP ${page.status} ke ${page.location}, dari ${[...sources.get(page.route)].slice(0, 3).join(", ")}`
      : null);
  each("LINK-03", "P1", "Tidak ada halaman yatim di sitemap", sampled ? [] : visitedSitemap, (entry) =>
    reachable.has(entry.route) ? null : "Tidak dapat dicapai lewat tautan dari beranda");
  each("LINK-04", "P2", "Halaman sitemap berjarak paling jauh 3 klik dari beranda", sampled ? [] : visitedSitemap, (entry) => {
    const depth = pages.get(entry.route).depth;
    return depth !== null && depth > 3 ? `${depth} klik` : null;
  });
  each("LINK-05", "P2", "Tautan memiliki teks", htmlPages, (page) => {
    const empty = page.links.filter((link) => !link.text);
    return empty.length ? `${empty.length} tautan tanpa teks, contoh ${empty[0].route}` : null;
  });

  // --- Metadata
  each("META-01", "P0", "Title tersedia", indexable, (page) => (page.html.titles[0] ? null : "Title kosong"));
  each("META-02", "P1", "Title unik", duplicates(indexable, (page) => page.html.titles[0]),
    (routes) => `Sama dengan ${routes.slice(1, 4).join(", ")}`, (routes) => routes[0]);
  rules.at(-1).checked = indexable.length;
  each("META-03", "P2", `Title paling panjang ${TITLE_MAX} karakter`, indexable, (page) => {
    const length = page.html.titles[0]?.length ?? 0;
    return length > TITLE_MAX ? `${length} karakter: ${page.html.titles[0]}` : null;
  });
  each("META-04", "P1", "Meta description tersedia", indexable, (page) => (page.html.description ? null : "Kosong"));
  each("META-05", "P1", "Meta description unik", duplicates(indexable, (page) => page.html.description),
    (routes) => `Sama dengan ${routes.slice(1, 4).join(", ")}`, (routes) => routes[0]);
  rules.at(-1).checked = indexable.length;
  each("META-06", "P2", `Meta description ${DESCRIPTION_MIN}–${DESCRIPTION_MAX} karakter`, indexable, (page) => {
    const length = page.html.description?.length ?? 0;
    return length < DESCRIPTION_MIN || length > DESCRIPTION_MAX ? `${length} karakter` : null;
  });
  each("META-07", "P1", "Open Graph dan kartu sosial lengkap", indexable, (page) => {
    const missing = Object.entries(page.html.og).filter(([, value]) => !value).map(([key]) => `og:${key}`);
    if (!page.html.twitterCard) missing.push("twitter:card");
    return missing.length ? `Tidak ada ${missing.join(", ")}` : null;
  });
  each("META-08", "P1", "Atribut lang dan viewport tersedia", indexable, (page) =>
    page.html.lang && page.html.viewport ? null : `lang=${page.html.lang}, viewport=${page.html.viewport}`);

  // --- Konten
  each("CONT-01", "P1", "Tepat satu H1", indexable, (page) => {
    const count = page.html.headings.filter((heading) => heading.level === 1).length;
    return count === 1 ? null : `${count} H1`;
  });
  each("CONT-02", "P2", "Tingkat heading tidak melompat", indexable, (page) => {
    let previous = 0;
    for (const heading of page.html.headings) {
      if (heading.level > previous + 1) return `H${previous} ke H${heading.level}: ${heading.text.slice(0, 60)}`;
      previous = heading.level;
    }
    return null;
  });
  each("CONT-03", "P2", "Gambar memiliki atribut alt", indexable, (page) => {
    const missing = page.html.images.filter((image) => image.alt === undefined);
    return missing.length ? `${missing.length} gambar tanpa alt` : null;
  });
  each("CONT-04", "P2", `Konten utama paling sedikit ${MIN_WORDS} kata`, indexable, (page) => {
    const count = wordCount(page.html.mainText);
    return count < MIN_WORDS ? `${count} kata` : null;
  });
  rule("CONT-05", "P1", "H1 unik", indexable.length,
    duplicates(indexable, (page) => page.html.headings.find((heading) => heading.level === 1)?.text)
      .map((routes) => ({ url: routes[0], evidence: `H1 sama dengan ${routes.slice(1, 4).join(", ")}` })));

  // --- Data terstruktur
  each("DATA-01", "P0", "JSON-LD dapat diurai", htmlPages, (page) => page.html.jsonLdErrors[0] ?? null);
  each("DATA-02", "P1", "Properti wajib schema.org terisi", indexable, (page) => {
    const problems = [];
    for (const node of page.html.jsonLd) {
      if (node["@context"] !== "https://schema.org") problems.push("@context tidak valid");
      for (const type of typesOf(node)) {
        for (const field of REQUIRED_SCHEMA_FIELDS[type] ?? []) {
          const value = node[field];
          if (value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length)) {
            problems.push(`${type}.${field}`);
          }
        }
      }
    }
    return problems.length ? [...new Set(problems)].join(", ") : null;
  });
  each("DATA-03", "P1", "Breadcrumb terstruktur pada halaman dalam", indexable.filter((page) => page.route !== "/"), (page) =>
    page.html.jsonLd.some((node) => typesOf(node).includes("BreadcrumbList")) ? null : "BreadcrumbList tidak ada");
  each("DATA-04", "P1", "FAQ terstruktur sama dengan yang tampil",
    indexable.filter((page) => page.html.jsonLd.some((node) => typesOf(node).includes("FAQPage"))), (page) => {
      const text = normalized(page.html.mainText);
      const hidden = page.html.jsonLd
        .filter((node) => typesOf(node).includes("FAQPage"))
        .flatMap((node) => node.mainEntity ?? [])
        .filter((item) => !text.includes(normalized(item.name ?? "")));
      return hidden.length ? `${hidden.length} pertanyaan tidak tampil: ${hidden[0].name}` : null;
    });
  each("DATA-05", "P1", "Entitas organisasi konsisten", indexable, (page) => {
    const organizations = page.html.jsonLd.filter((node) => typesOf(node).includes("Organization"));
    if (organizations.length !== 1) return `${organizations.length} entitas Organization`;
    return organizations[0]["@id"] === `${origin}/#organization` ? null : `@id ${organizations[0]["@id"]}`;
  });

  const summary = Object.fromEntries(SEVERITIES.map((severity) => [
    severity,
    rules.filter((item) => item.severity === severity).reduce((total, item) => total + item.failures.length, 0),
  ]));
  const times = indexable.map((page) => page.ms).sort((a, b) => a - b);
  return {
    base: site.base,
    origin,
    sampled,
    summary,
    stats: {
      pages: all.length,
      indexable: indexable.length,
      sitemapUrls: sitemap.length,
      sitemapFiles: site.sitemapFiles,
      medianMs: times[Math.floor(times.length / 2)] ?? null,
      p95Ms: times[Math.floor(times.length * 0.95)] ?? null,
    },
    rules,
  };
}

function absolute(origin, route) {
  return route === "/" ? origin : origin + route;
}
