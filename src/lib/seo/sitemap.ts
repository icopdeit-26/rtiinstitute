import { INSIGHT_ARTICLES_2027 } from "@/data/insights-2027";
import { STRATEGIC_PAGES, strategicPath } from "@/data/strategic-pages";
import { getSiteSettings } from "@/lib/cms/settings";
import { prisma } from "@/lib/db/prisma";
import { canIndexPublicSite, getPublicSiteOrigin } from "@/lib/seo/publication";
import { getTrainerDirectory } from "@/lib/trainers/directory";

/**
 * Sitemap dipecah per jenis halaman agar laporan pengindeksan di Search Console dan Bing dapat dibaca
 * per kelompok, misalnya hanya halaman program.
 */
export const SITEMAP_SECTIONS = ["halaman", "layanan", "academy", "program", "insight"] as const;
export type SitemapSection = (typeof SITEMAP_SECTIONS)[number];

export interface SitemapEntry {
  path: string;
  /** Hanya diisi bila tanggal perubahannya diketahui. Tanggal tebakan membuat perayap mengabaikan lastmod. */
  lastModified?: Date;
}

const PUBLISHED = { status: "PUBLISHED", deletedAt: null } as const;

/** Halaman yang isinya ditulis di kode. lastmod hanya dicantumkan bila tanggalnya ada di EDITORIAL_REVISIONS. */
const EDITORIAL_PATHS = [
  "/training-perbankan", "/training-lembaga-jasa-keuangan", "/in-house-training-perbankan", "/solusi-hrd-bank", "/hrd-planner", "/harga", "/tna",
  "/request-tema", "/kalender", "/regulasi", "/trust-center", "/trainer", "/dokumen", "/kontak", "/tentang",
  "/studi-kasus", "/kebijakan-editorial", "/privasi", "/terms", "/next-academy",
];

/**
 * Tanggal terakhir kode mengubah judul, isi utama, tautan, atau data terstruktur suatu jenis halaman. Tanpa ini,
 * lastmod hanya mengikuti database dan mesin pencari mengira halaman tidak berubah setelah rilis.
 * Perbarui hanya untuk perubahan yang terlihat pembaca, bukan untuk perapian kode atau gaya.
 */
const CONTENT_REVISIONS = {
  home: new Date("2026-12-29"),
  academy: new Date("2026-12-26"),
  program: new Date("2026-12-26"),
  topic: new Date("2026-12-26"),
};
const EDITORIAL_REVISIONS: Record<string, Date | undefined> = {
  "/training-perbankan": new Date("2026-12-29"),
  "/training-lembaga-jasa-keuangan": new Date("2026-12-29"),
  "/kebijakan-editorial": new Date("2026-12-26"),
  "/next-academy": new Date("2026-12-26"),
};

const latest = (dates: Date[]) => dates.reduce<Date | undefined>((max, date) => (!max || date > max ? date : max), undefined);

export function isSitemapSection(value: string): value is SitemapSection {
  return (SITEMAP_SECTIONS as readonly string[]).includes(value);
}

async function rows(model: "academy" | "program" | "flagship" | "pathway" | "hotTopic" | "segment") {
  const query = { where: PUBLISHED, select: { slug: true, updatedAt: true }, orderBy: { slug: "asc" } } as const;
  switch (model) {
    case "academy": return prisma.academy.findMany(query);
    case "program": return prisma.program.findMany({ ...query, where: { ...PUBLISHED, academy: PUBLISHED } });
    case "flagship": return prisma.flagship.findMany(query);
    case "pathway": return prisma.pathway.findMany(query);
    case "hotTopic": return prisma.hotTopic.findMany(query);
    case "segment": return prisma.segment.findMany(query);
  }
}

/** `revision` dipakai bila lebih baru daripada tanggal ubah data di database. */
export const detail = (prefix: string, items: Array<{ slug: string; updatedAt: Date }>, revision?: Date): SitemapEntry[] =>
  items.map((item) => ({ path: `${prefix}/${item.slug}`, lastModified: latest([item.updatedAt, ...(revision ? [revision] : [])]) }));

export async function getSitemapEntries(section: SitemapSection): Promise<SitemapEntry[]> {
  switch (section) {
    case "halaman": {
      const [programs, flagships, pathways, { registrationOpen }] = await Promise.all([rows("program"), rows("flagship"), rows("pathway"), getTrainerDirectory()]);
      const updated = (items: Array<{ updatedAt: Date }>) => latest(items.map((item) => item.updatedAt));
      return [
        { path: "/", lastModified: updated([...programs, ...flagships, { updatedAt: CONTENT_REVISIONS.home }]) },
        { path: "/program", lastModified: updated(programs) },
        { path: "/flagship", lastModified: updated(flagships) },
        { path: "/pathway", lastModified: updated(pathways) },
        ...EDITORIAL_PATHS.map((path) => ({ path, lastModified: EDITORIAL_REVISIONS[path] })),
        ...(registrationOpen ? [{ path: "/trainer/daftar" }] : []),
      ];
    }
    case "layanan": {
      const [segments, topics] = await Promise.all([rows("segment"), rows("hotTopic")]);
      return [
        ...STRATEGIC_PAGES.map((page) => ({ path: strategicPath(page), lastModified: page.updatedAt ? new Date(page.updatedAt) : undefined })),
        ...detail("/solusi", segments),
        ...detail("/topik", topics, CONTENT_REVISIONS.topic),
      ];
    }
    case "academy": {
      const [academies, flagships, pathways] = await Promise.all([rows("academy"), rows("flagship"), rows("pathway")]);
      return [...detail("/academy", academies, CONTENT_REVISIONS.academy), ...detail("/flagship", flagships), ...detail("/pathway", pathways)];
    }
    case "program":
      return detail("/program", await rows("program"), CONTENT_REVISIONS.program);
    case "insight": {
      const articles = INSIGHT_ARTICLES_2027.filter((article) => article.status === "PUBLISHED");
      return [
        { path: "/insight", lastModified: latest(articles.map((article) => new Date(article.updatedAt))) },
        ...articles.map((article) => ({ path: `/insight/${article.slug}`, lastModified: new Date(article.updatedAt) })),
      ];
    }
  }
}

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char]!);

const absolute = (origin: string, path: string) => escapeXml(path === "/" ? origin : origin + path);
const XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>\n';
const NAMESPACE = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';

export function renderUrlSet(origin: string, entries: SitemapEntry[]): string {
  const urls = entries.map(({ path, lastModified }) =>
    `<url><loc>${absolute(origin, path)}</loc>${lastModified ? `<lastmod>${lastModified.toISOString()}</lastmod>` : ""}</url>\n`);
  return `${XML_HEADER}<urlset ${NAMESPACE}>\n${urls.join("")}</urlset>\n`;
}

export function renderSitemapIndex(origin: string, sections: Array<{ section: SitemapSection; lastModified?: Date }>): string {
  const items = sections.map(({ section, lastModified }) =>
    `<sitemap><loc>${absolute(origin, `/sitemaps/${section}.xml`)}</loc>${lastModified ? `<lastmod>${lastModified.toISOString()}</lastmod>` : ""}</sitemap>\n`);
  return `${XML_HEADER}<sitemapindex ${NAMESPACE}>\n${items.join("")}</sitemapindex>\n`;
}

/** Origin kanonis bila situs boleh diindeks, selain itu null (staging, pemeliharaan, konfigurasi keliru). */
export async function getSitemapOrigin(): Promise<string | null> {
  const origin = getPublicSiteOrigin();
  return origin && canIndexPublicSite(await getSiteSettings()) ? origin.origin : null;
}

export function xmlResponse(body: string): Response {
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" },
  });
}

export function lastModifiedOf(entries: SitemapEntry[]): Date | undefined {
  return latest(entries.flatMap((entry) => entry.lastModified ?? []));
}
