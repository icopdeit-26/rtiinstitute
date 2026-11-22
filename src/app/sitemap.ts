import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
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

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/program`, changeFrequency: "daily", priority: 0.95 },
    { url: `${base}/flagship`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/kalender`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/pathway`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/regulasi`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/harga`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/tna`, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/dokumen`, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/request-tema`, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/tentang`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/kontak`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/privasi`, changeFrequency: "yearly", priority: 0.4 },
  ];

  return [
    ...staticRoutes,
    ...academies.map((a) => ({ url: `${base}/academy/${a.slug}`, lastModified: a.updatedAt, priority: 0.85 })),
    ...flagships.map((f) => ({ url: `${base}/flagship/${f.slug}`, lastModified: f.updatedAt, priority: 0.85 })),
    ...topics.map((t) => ({ url: `${base}/topik/${t.slug}`, lastModified: t.updatedAt, priority: 0.8 })),
    ...pathways.map((p) => ({ url: `${base}/pathway/${p.slug}`, lastModified: p.updatedAt, priority: 0.75 })),
    ...segments.map((s) => ({ url: `${base}/solusi/${s.slug}`, lastModified: s.updatedAt, priority: 0.8 })),
    ...programs.map((p) => ({ url: `${base}/program/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
  ];
}
