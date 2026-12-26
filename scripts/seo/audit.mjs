// Audit SEO berbasis perayapan. Dipakai di CI terhadap server lokal/staging dan, dengan batas
// sampel serta jeda, terhadap produksi.
//
//   node scripts/seo/audit.mjs --base http://127.0.0.1:3000 --origin https://rtiinstitute.id \
//     --json seo-report/audit.json --markdown seo-report/audit.md --fail-on P0,P1
//
// Tanpa --full, host produksi hanya diperiksa dengan sampel kecil agar tidak membebani situs.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parsePage } from "./html.mjs";
import { evaluateSite, SEVERITIES } from "./rules.mjs";

const PRODUCTION_HOST = "rtiinstitute.id";

function parseArguments(argv) {
  const options = { failOn: ["P0", "P1"], concurrency: 4, delay: 0, headers: {} };
  for (let index = 0; index < argv.length; index += 1) {
    const name = argv[index];
    const next = () => argv[(index += 1)];
    if (name === "--base") options.base = next();
    else if (name === "--origin") options.origin = next();
    else if (name === "--json") options.json = next();
    else if (name === "--markdown") options.markdown = next();
    else if (name === "--fail-on") options.failOn = next().split(",").filter(Boolean);
    else if (name === "--concurrency") options.concurrency = Math.min(8, Math.max(1, Number(next())));
    else if (name === "--delay") options.delay = Math.max(0, Number(next()));
    else if (name === "--limit") options.limit = Math.max(1, Number(next()));
    else if (name === "--full") options.full = true;
    else if (name === "--header") {
      const [key, ...value] = next().split(":");
      options.headers[key.trim()] = value.join(":").trim();
    } else throw new Error(`Argumen tidak dikenal: ${name}`);
  }
  if (!options.base) throw new Error("--base wajib diisi.");
  options.base = new URL(options.base).origin;
  options.origin = new URL(options.origin ?? options.base).origin;
  if (new URL(options.base).hostname === PRODUCTION_HOST && !options.full) {
    options.limit = Math.min(options.limit ?? 40, 40);
    options.concurrency = 1;
    options.delay = Math.max(options.delay, 500);
  }
  return options;
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function crawl({ base, origin, concurrency = 4, delay = 0, limit = Infinity, headers = {} }) {
  const request = async (route) => {
    const started = performance.now();
    const response = await fetch(base + route, {
      redirect: "manual",
      headers: { "User-Agent": "RTI-SEOAudit/1.0", Accept: "text/html,*/*;q=0.8", ...headers },
      signal: AbortSignal.timeout(30_000),
    });
    const body = await response.text();
    return { response, body, ms: Math.round(performance.now() - started) };
  };
  const toRoute = (href, from = "/") => {
    try {
      const url = new URL(href, origin + from);
      if (url.origin !== origin || !/^https?:$/.test(url.protocol)) return null;
      return url.pathname + url.search;
    } catch {
      return null;
    }
  };

  const robots = await request("/robots.txt");
  const sitemapResponse = await request("/sitemap.xml");
  let sitemapBodies = [sitemapResponse.body];
  const sitemapFiles = [{ route: "/sitemap.xml", status: sitemapResponse.response.status }];
  if (/<sitemapindex\b/i.test(sitemapResponse.body)) {
    sitemapBodies = [];
    for (const match of sitemapResponse.body.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const route = toRoute(match[1]);
      if (!route) continue;
      const child = await request(route);
      sitemapFiles.push({ route, status: child.response.status });
      sitemapBodies.push(child.response.status === 200 ? child.body : "");
    }
  }
  const sitemap = sitemapBodies.flatMap((body) =>
    [...body.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => ({
      loc: match[1].match(/<loc>([^<]+)<\/loc>/)?.[1].replaceAll("&amp;", "&") ?? "",
      lastmod: match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? null,
    })),
  );

  const pages = new Map();
  const queue = [{ route: "/", depth: 0 }];
  const known = new Map([["/", 0]]);
  const enqueue = (route, depth) => {
    if (known.has(route)) return;
    known.set(route, depth);
    queue.push({ route, depth });
  };

  const visit = async ({ route, depth }) => {
    const { response, body, ms } = await request(route);
    const type = response.headers.get("content-type") ?? "";
    const page = {
      route,
      depth,
      status: response.status,
      location: response.headers.get("location"),
      xRobotsTag: response.headers.get("x-robots-tag"),
      type,
      ms,
      bytes: Buffer.byteLength(body),
    };
    if (response.status === 200 && type.startsWith("text/html")) {
      const parsed = parsePage(body);
      page.html = parsed;
      page.links = [];
      for (const anchor of parsed.anchors) {
        if (!anchor.href || anchor.href.startsWith("#") || /^(mailto|tel|javascript):/i.test(anchor.href)) continue;
        const target = toRoute(anchor.href, route);
        if (target) page.links.push({ route: target, text: anchor.text, rel: anchor.rel });
      }
      page.mainLinks = parsed.mainAnchors
        .map((anchor) => (anchor.href.startsWith("#") ? null : toRoute(anchor.href, route)))
        .filter(Boolean);
    }
    pages.set(route, page);
    return page;
  };

  // Halaman tanpa query dirayapi penuh; varian berparameter hanya diperiksa statusnya
  // agar kombinasi filter katalog tidak membuat perayapan tanpa ujung.
  const drain = async () => {
    const active = new Set();
    while ((queue.length && pages.size + active.size < limit) || active.size) {
      while (queue.length && active.size < concurrency && pages.size + active.size < limit) {
        const item = queue.shift();
        const job = visit(item)
          .then((page) => {
            if (item.route.includes("?")) return;
            for (const link of page.links ?? []) {
              if (/^\/(api|downloads|admin|_next)(\/|$)/.test(link.route)) continue;
              enqueue(link.route, item.depth + 1);
            }
          })
          .catch((error) => pages.set(item.route, { route: item.route, depth: item.depth, status: 0, error: error.message }))
          .finally(() => active.delete(job));
        active.add(job);
        if (delay) await pause(delay);
      }
      if (active.size) await Promise.race(active);
    }
  };
  await drain();
  const reachable = new Set(pages.keys());
  // Sesudah semua tautan dari beranda habis, sisa sitemap adalah halaman yatim.
  for (const entry of sitemap) {
    const route = toRoute(entry.loc);
    if (route) enqueue(route, null);
  }
  await drain();

  const missing = await request("/seo-audit-halaman-yang-tidak-ada");
  return {
    base,
    origin,
    sampled: Number.isFinite(limit),
    robots: { status: robots.response.status, body: robots.body },
    sitemap,
    sitemapFiles,
    pages,
    reachable,
    missingStatus: missing.response.status,
    missingRobots: missing.response.status === 404 ? parsePage(missing.body).robots : "",
  };
}

export function toMarkdown(report) {
  const lines = [
    "# Laporan audit SEO otomatis",
    "",
    `- Waktu: ${report.generatedAt}`,
    `- Server yang diperiksa: ${report.base}`,
    `- Origin kanonis: ${report.origin}`,
    `- Cakupan: ${report.sampled ? "sampel" : "perayapan penuh"}, ${report.stats.pages} URL, ${report.stats.indexable} halaman dapat diindeks, ${report.stats.sitemapUrls} URL sitemap`,
    `- Temuan: ${SEVERITIES.map((severity) => `${severity} ${report.summary[severity]}`).join(", ")}`,
    "",
    "| Aturan | Tingkat | Diperiksa | Gagal | Hasil |",
    "|---|---|---:|---:|---|",
    ...report.rules.map((rule) =>
      `| ${rule.id} ${rule.title} | ${rule.severity} | ${rule.checked} | ${rule.failures.length} | ${rule.checked === 0 ? "NOT VERIFIED" : rule.failures.length ? "FAIL" : "PASS"} |`),
    "",
  ];
  for (const rule of report.rules.filter((item) => item.failures.length)) {
    lines.push(`## ${rule.id} ${rule.title} (${rule.severity})`, "");
    for (const failure of rule.failures.slice(0, 25)) lines.push(`- \`${failure.url}\`: ${failure.evidence}`);
    if (rule.failures.length > 25) lines.push(`- dan ${rule.failures.length - 25} lainnya di laporan JSON`);
    lines.push("");
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const site = await crawl(options);
  const report = { generatedAt: new Date().toISOString(), ...evaluateSite(site) };
  for (const [target, content] of [
    [options.json, `${JSON.stringify(report, null, 2)}\n`],
    [options.markdown, toMarkdown(report)],
  ]) {
    if (!target) continue;
    mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
    writeFileSync(target, content);
  }
  for (const rule of report.rules) {
    const state = rule.checked === 0 ? "----" : rule.failures.length ? "FAIL" : "PASS";
    console.log(`${state} ${rule.severity} ${rule.id} ${rule.title} (${rule.failures.length}/${rule.checked})`);
    for (const failure of rule.failures.slice(0, 5)) console.log(`       ${failure.url}: ${failure.evidence}`);
  }
  const blocking = report.rules.filter((rule) => rule.failures.length && options.failOn.includes(rule.severity));
  if (blocking.length) {
    console.error(`${blocking.length} aturan ${options.failOn.join("/")} gagal.`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
