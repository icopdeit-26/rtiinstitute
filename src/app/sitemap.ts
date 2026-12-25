import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { INSIGHT_ARTICLES_2027 } from "@/data/insights-2027";
import { STRATEGIC_PAGES, strategicPath } from "@/data/strategic-pages";
import { canIndexPublicSite, getPublicSiteOrigin } from "@/lib/seo/publication";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings();
  const origin = getPublicSiteOrigin();
  if (!origin || !canIndexPublicSite(settings)) return [];
  const base = origin.origin;

  const [academies, programs, flagships, pathways, topics, segments] = await Promise.all([
    prisma.academy.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.program.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.flagship.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.pathway.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.hotTopic.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.segment.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } }),
  ]);

  const latestCatalogUpdate = [
    ...academies,
    ...programs,
    ...flagships,
    ...pathways,
    ...topics,
    ...segments,
  ].reduce<Date>(
    (latest, row) => (row.updatedAt > latest ? row.updatedAt : latest),
    new Date("2026-11-21T00:00:00.000Z")
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: latestCatalogUpdate, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/training-perbankan`, lastModified: latestCatalogUpdate, changeFrequency: "weekly", priority: 0.96 },
    { url: `${base}/in-house-training-perbankan`, lastModified: latestCatalogUpdate, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/solusi-hrd-bank`, lastModified: latestCatalogUpdate, changeFrequency: "weekly", priority: 0.94 },
    { url: `${base}/hrd-planner`, lastModified: latestCatalogUpdate, changeFrequency: "weekly", priority: 0.94 },
    { url: `${base}/program`, lastModified: latestCatalogUpdate, changeFrequency: "daily", priority: 0.95 },
    { url: `${base}/flagship`, lastModified: latestCatalogUpdate, changeFrequency: "weekly", priority: 0.92 },
    { url: `${base}/harga`, lastModified: latestCatalogUpdate, changeFrequency: "weekly", priority: 0.92 },
    { url: `${base}/tna`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/request-tema`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.88 },
    { url: `${base}/kalender`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.88 },
    { url: `${base}/pathway`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.88 },
    { url: `${base}/regulasi`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.88 },
    { url: `${base}/insight`, lastModified: latestCatalogUpdate, changeFrequency: "weekly", priority: 0.88 },
    { url: `${base}/trust-center`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/trainer`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.82 },
    { url: `${base}/dokumen`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/kontak`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/tentang`, lastModified: latestCatalogUpdate, changeFrequency: "monthly", priority: 0.78 },
    { url: `${base}/privasi`, lastModified: latestCatalogUpdate, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/terms`, lastModified: latestCatalogUpdate, changeFrequency: "yearly", priority: 0.4 },
  ];

  return [
    ...staticRoutes,
    ...STRATEGIC_PAGES.map((page) => ({
      url: `${base}${strategicPath(page)}`,
      lastModified: latestCatalogUpdate,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...academies.map((a) => ({
      url: `${base}/academy/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.88,
    })),
    ...flagships.map((f) => ({
      url: `${base}/flagship/${f.slug}`,
      lastModified: f.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.88,
    })),
    ...segments.map((s) => ({
      url: `${base}/solusi/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.86,
    })),
    ...topics.map((t) => ({
      url: `${base}/topik/${t.slug}`,
      lastModified: t.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.84,
    })),
    ...pathways.map((p) => ({
      url: `${base}/pathway/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...programs.map((p) => ({
      url: `${base}/program/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.78,
    })),
    ...INSIGHT_ARTICLES_2027.filter((a) => a.status === "PUBLISHED").map((article) => ({
      url: `${base}/insight/${article.slug}`,
      lastModified: new Date(article.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
