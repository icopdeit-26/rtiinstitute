import { INSIGHT_DRAFTS } from "@/data/insight-drafts";
import { INSIGHT_ARTICLES_2027, INSIGHT_EDITORIAL_BACKLOG_PLANNED } from "@/data/insights-2027";
import { STRATEGIC_PAGES, strategicPath } from "@/data/strategic-pages";
import { isValidGaMeasurementId } from "@/lib/analytics/events";
import { getSiteSettings } from "@/lib/cms/settings";
import { prisma } from "@/lib/db/prisma";
import { fitDescription, TITLE_LIMIT } from "@/lib/seo/metadata";
import { programSeoDescription, programSeoTitle } from "@/lib/seo/program-copy";
import { canIndexPublicSite } from "@/lib/seo/publication";
import { getSitemapEntries, SITEMAP_SECTIONS } from "@/lib/seo/sitemap";

export const REVIEW_INTERVAL_DAYS = 180;
export const LEAD_WINDOW_DAYS = 90;
const DAY = 86_400_000;
const PUBLISHED = { status: "PUBLISHED", deletedAt: null } as const;

export function reviewDueAt(updatedAt: string): Date {
  return new Date(new Date(updatedAt).getTime() + REVIEW_INTERVAL_DAYS * DAY);
}

/** Kelompok nilai yang sama persis pada lebih dari satu halaman. */
export function duplicateGroups<T>(items: T[], select: (item: T) => string): T[][] {
  return [...Map.groupBy(items, (item) => select(item).toLowerCase().trim()).values()].filter((group) => group.length > 1);
}

/** Hanya menyatakan apakah konfigurasi tersedia. Angka dari layanan luar tidak pernah diperkirakan di sini. */
export function integrationStatus(environment: Record<string, string | undefined> = process.env) {
  return [
    {
      name: "Google Search Console",
      connected: Boolean(environment.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim()),
      provides: "Impresi, klik, CTR, posisi rata-rata, dan jumlah halaman terindeks",
      next: "Verifikasi domain di Search Console, isi NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION, lalu kirim /sitemap.xml",
    },
    {
      name: "Google Analytics 4",
      connected: isValidGaMeasurementId(environment.NEXT_PUBLIC_GA_MEASUREMENT_ID),
      provides: "Sesi organik dan peristiwa konversi dari pengunjung yang menyetujui analitik",
      next: "Isi NEXT_PUBLIC_GA_MEASUREMENT_ID dengan ID aliran web, lalu build ulang",
    },
    {
      name: "Bing Webmaster Tools",
      connected: Boolean(environment.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim()),
      provides: "Kinerja pencarian Bing, yang juga dipakai Copilot",
      next: "Impor situs dari Search Console atau isi NEXT_PUBLIC_BING_SITE_VERIFICATION",
    },
  ];
}

export async function getSeoReport(options: { includeLeads: boolean }) {
  const settings = await getSiteSettings();
  const since = new Date(Date.now() - LEAD_WINDOW_DAYS * DAY);
  const [programs, sessions, segments, redirects, sections, leads] = await Promise.all([
    prisma.program.findMany({
      where: { ...PUBLISHED, academy: PUBLISHED },
      orderBy: { code: "asc" },
      select: {
        code: true, slug: true, titleId: true, taglineId: true, level: true, days: true, topics: true, formats: true,
        seoTitle: true, seoDescription: true, syllabusJson: true,
        _count: { select: { regulations: true, trainingAssets: { where: { visibility: "PUBLIC_PREVIEW", deletedAt: null } } } },
      },
    }),
    prisma.publicSession.count({ where: { deletedAt: null, status: "OPEN", startDate: { gt: new Date() } } }),
    prisma.segment.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" }, select: { slug: true, nameId: true, status: true } }),
    prisma.slugRedirect.count(),
    Promise.all(SITEMAP_SECTIONS.map(async (section) => ({ section, urls: (await getSitemapEntries(section)).length }))),
    options.includeLeads ? getLeadReport(since) : null,
  ]);

  const pages = programs.map((program) => ({
    code: program.code,
    slug: program.slug,
    title: program.seoTitle || programSeoTitle(program.titleId, program.code),
    description: fitDescription(program.seoDescription || programSeoDescription({ ...program, days: Number(program.days) })),
  }));
  const withSyllabus = programs.filter(({ syllabusJson }) => Array.isArray(syllabusJson) && syllabusJson.length > 0).length;

  return {
    indexable: canIndexPublicSite(settings),
    integrations: integrationStatus(),
    sections,
    redirects,
    metadata: {
      duplicateTitles: duplicateGroups(pages, (page) => page.title),
      duplicateDescriptions: duplicateGroups(pages, (page) => page.description),
      longTitles: pages.filter((page) => page.title.length > TITLE_LIMIT),
    },
    completeness: [
      { label: "Silabus per sesi terisi", done: withSyllabus, total: programs.length },
      { label: "Pratinjau perangkat untuk publik", done: programs.filter(({ _count }) => _count.trainingAssets > 0).length, total: programs.length },
      { label: "Tertaut ke regulasi atau standar", done: programs.filter(({ _count }) => _count.regulations > 0).length, total: programs.length },
      { label: "Judul SEO ditulis khusus oleh editor", done: programs.filter(({ seoTitle }) => seoTitle).length, total: programs.length },
      { label: "Segmen institusi diterbitkan", done: segments.filter(({ status }) => status === "PUBLISHED").length, total: segments.length },
    ],
    openSessions: sessions,
    draftSegments: segments.filter(({ status }) => status !== "PUBLISHED"),
    landingPages: STRATEGIC_PAGES.map((page) => ({ label: page.label, path: strategicPath(page), keyword: page.keywords[0] })),
    articles: INSIGHT_ARTICLES_2027.filter((article) => article.status === "PUBLISHED")
      .map(({ slug, title, reviewer, updatedAt }) => ({ slug, title, reviewer, updatedAt, dueAt: reviewDueAt(updatedAt) }))
      .toSorted((a, b) => a.dueAt.getTime() - b.dueAt.getTime()),
    drafts: INSIGHT_DRAFTS,
    backlog: INSIGHT_EDITORIAL_BACKLOG_PLANNED,
    leads,
  };
}

async function getLeadReport(since: Date) {
  type Row = { label: string; total: bigint; quoted: bigint };
  // Kolom yang dipilih hanya sumber dan tahap; tidak ada data pribadi yang dibaca untuk laporan ini.
  const [byForm, byChannel, byKind] = await Promise.all([
    prisma.$queryRaw<Row[]>`
      SELECT COALESCE(NULLIF(left(form."gapsJson"->>'formSource', 64), ''), lower(NULLIF(left(form."gapsJson"->>'requestOrigin', 64), '')), lower(submission.kind::text)) AS label,
        COUNT(DISTINCT lead.id) AS total,
        COUNT(DISTINCT lead.id) FILTER (WHERE lead.stage::text IN ('QUOTE_SENT', 'NEGOTIATION', 'WON', 'DELIVERED', 'RENEWAL_UPSELL')) AS quoted
      FROM "PublicLeadSubmission" submission
      JOIN "Lead" lead ON lead.id = submission."leadId"
      LEFT JOIN "TnaSubmission" form ON form.id = submission."formRecordId"
      WHERE lead."deletedAt" IS NULL AND submission."createdAt" >= ${since}
      GROUP BY 1 ORDER BY total DESC, label LIMIT 15`,
    prisma.$queryRaw<Row[]>`
      SELECT COALESCE(NULLIF(lower(left(btrim(lead."utmJson"->>'utm_source'), 40)), '')
          || COALESCE(' / ' || NULLIF(lower(left(btrim(lead."utmJson"->>'utm_medium'), 40)), ''), ''), 'tanpa UTM') AS label,
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE lead.stage::text IN ('QUOTE_SENT', 'NEGOTIATION', 'WON', 'DELIVERED', 'RENEWAL_UPSELL')) AS quoted
      FROM "PublicLeadSubmission" submission JOIN "Lead" lead ON lead.id = submission."leadId"
      WHERE lead."deletedAt" IS NULL AND submission."createdAt" >= ${since}
      GROUP BY 1 ORDER BY total DESC, label LIMIT 10`,
    prisma.$queryRaw<Row[]>`
      SELECT submission.kind::text AS label, COUNT(*) AS total,
        COUNT(*) FILTER (WHERE lead.stage::text IN ('QUOTE_SENT', 'NEGOTIATION', 'WON', 'DELIVERED', 'RENEWAL_UPSELL')) AS quoted
      FROM "PublicLeadSubmission" submission JOIN "Lead" lead ON lead.id = submission."leadId"
      WHERE lead."deletedAt" IS NULL AND submission."createdAt" >= ${since}
      GROUP BY 1 ORDER BY total DESC, label`,
  ]);
  const clean = (rows: Row[]) => rows.map(({ label, total, quoted }) => ({ label, total: Number(total), quoted: Number(quoted) }));
  return { byForm: clean(byForm), byChannel: clean(byChannel), byKind: clean(byKind) };
}
