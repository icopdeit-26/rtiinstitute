import type { Metadata } from "next";
import { headers } from "next/headers";
import { ClipboardCheck, Clock, Compass, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { HrdTrainingPlannerClient } from "@/components/planner/HrdTrainingPlannerClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "HRD Training Planner — Susun Rencana Pelatihan & Rekomendasi Program Bank",
  description:
    "Alat interaktif untuk HRD, L&D & Corporate University bank: petakan kebutuhan kompetensi, dapatkan rekomendasi dari katalog program 2027, estimasi format/skema, dan ajukan proposal resmi.",
  canonicalPath: "/hrd-planner",
  keywords: [
    "HRD training planner bank",
    "rencana pelatihan karyawan bank",
    "cara membuat training plan bank",
    "rekomendasi program training perbankan",
    "request proposal training bank",
  ],
});

export default async function HrdTrainingPlannerPage() {
  const [academies, programs, settings, requestHeaders] = await Promise.all([
    prisma.academy.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: {
        code: true,
        shortName: true,
        nameId: true,
        colorHex: true,
        _count: { select: { programs: { where: { status: "PUBLISHED", deletedAt: null } } } },
      },
    }),
    prisma.program.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: [{ isFlagship: "desc" }, { popularityScore: "desc" }, { code: "asc" }],
      select: {
        code: true,
        slug: true,
        titleId: true,
        taglineId: true,
        level: true,
        days: true,
        formats: true,
        objectives: true,
        isFlagship: true,
        popularityScore: true,
        academy: { select: { code: true, shortName: true } },
      },
    }),
    getSiteSettings(),
    headers(),
  ]);

  const academyOptions = academies.map((a) => ({
    code: a.code,
    shortName: a.shortName,
    nameId: a.nameId,
    colorHex: a.colorHex,
    programCount: a._count.programs,
  }));

  const catalogItems = programs.map((p) => ({
    code: p.code,
    slug: p.slug,
    titleId: p.titleId,
    taglineId: p.taglineId,
    level: p.level,
    days: Number(p.days),
    formats: p.formats,
    objectives: p.objectives,
    academyCode: p.academy.code,
    academyShortName: p.academy.shortName,
    isFlagship: p.isFlagship,
    popularityScore: p.popularityScore,
  }));

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const schemas = [
    buildBreadcrumbJsonLd(siteUrl, [
      { name: "Beranda", path: "/" },
      { name: "Solusi HRD Bank", path: "/solusi-hrd-bank" },
      { name: "HRD Training Planner", path: "/hrd-planner" },
    ]),
    buildServiceJsonLd({
      siteUrl,
      name: "HRD Training Planner — Perencanaan Pelatihan Perbankan 2027",
      description:
        `Alat perencanaan pelatihan interaktif untuk memilih program dari ${catalogItems.length} program RTI Institute dan mengajukan permintaan proposal resmi.`,
      path: "/hrd-planner",
      serviceType: "Interactive Banking Training Needs Planner",
      providerName: settings.brand.name,
    }),
  ];

  return (
    <div>
      <JsonLd data={schemas} nonce={nonce} />

      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Solusi HRD Bank", href: "/solusi-hrd-bank" },
              { label: "HRD Training Planner" },
            ]}
          />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
            <Compass className="h-3.5 w-3.5" /> Interactive Banking Training Planner · 3 Langkah Cepat
          </span>
          <h1 className="mt-3 max-w-4xl text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
            HRD Training Planner — Petakan Kebutuhan &amp; Dapatkan Rekomendasi Program
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Bantu Divisi HRD, L&amp;D, dan User Division menyusun ringkasan kebutuhan pelatihan,
            menemukan program paling relevan dari {catalogItems.length} program Katalog 2027, dan
            langsung mengajukan permintaan proposal resmi.
          </p>
          <div className="mt-5 flex flex-wrap gap-6 text-xs font-semibold text-[var(--text-primary)]">
            <span className="inline-flex items-center gap-1.5">
              <ClipboardCheck className="h-4 w-4 text-[#1B4B8A]" /> Rekomendasi Berbasis Katalog Resmi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[var(--gold-ink)]" /> Draft Silabus &amp; Estimasi &lt; 24 Jam Kerja
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#0F766E]" /> Kepatuhan Privasi UU PDP 27/2022
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <HrdTrainingPlannerClient academies={academyOptions} catalog={catalogItems} />
      </section>
    </div>
  );
}
