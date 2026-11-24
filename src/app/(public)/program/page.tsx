import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Layers,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getFilterFacets, queryPublicPrograms } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { ProgramExplorerClient } from "@/components/catalog/ProgramExplorerClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo/structured-data";

const FILTER_QUERY_KEYS = [
  "q", "category", "academy", "cluster", "level", "days", "duration",
  "format", "segment", "regulation", "flagship", "lang", "sort", "page", "mandatory",
] as const;

async function getPublishedProgramCount(): Promise<number> {
  try {
    const count = await prisma.program.count({
      where: { status: "PUBLISHED", deletedAt: null },
    });
    return count;
  } catch {
    return 0;
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const [sp, totalPrograms] = await Promise.all([searchParams, getPublishedProgramCount()]);
  const hasFacetParams = FILTER_QUERY_KEYS.some((key) => {
    const val = sp[key];
    if (typeof val !== "string" || !val.trim()) return false;
    if (key === "page" && val === "1") return false;
    return true;
  });

  return buildPageMetadata({
    title: `Katalog ${totalPrograms || ""} Program Pelatihan Perbankan 2027 (In-House, Online & Publik)`.replace(/\s+/g, " "),
    description: `Jelajahi ${totalPrograms || "beragam"} program pelatihan perbankan & LJK, termasuk program terkait regulasi OJK/BI dari level Basic hingga Executive. Ajukan konsultasi dan penawaran.`,
    canonicalPath: "/program",
    noIndex: hasFacetParams,
    keywords: [
      "katalog pelatihan perbankan 2027",
      "daftar training perbankan",
      "pelatihan in-house bank",
      "pelatihan regulasi OJK",
      "program kompetensi bank",
    ],
  });
}

const PROCESS_STEPS = [
  {
    icon: Target,
    title: "Pilih Program",
    desc: "Sesuai kebutuhan kompetensi & prioritas bank Anda.",
  },
  {
    icon: CalendarDays,
    title: "Tentukan Skema",
    desc: "In-Class, Online, Blended, atau In-House.",
  },
  {
    icon: Users,
    title: "Diskusikan Kustomisasi",
    desc: "Sesuaikan materi, studi kasus, dan target kompetensi.",
  },
  {
    icon: TrendingUp,
    title: "Dapatkan Dampak Nyata",
    desc: "Peningkatan kompetensi & kinerja organisasi.",
  },
];

export default async function ProgramExplorerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  const facetsTask = getFilterFacets();
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const { pricing } = settings;
  const mode = await getPublicPriceMode(pricing);
  const [results, facets] = await Promise.all([
    queryPublicPrograms({
      q: pick("q"),
      mandatory: pick("mandatory"),
      category: pick("category"),
      academy: pick("academy"),
      cluster: pick("cluster"),
      level: pick("level"),
      days: pick("days"),
      duration: pick("duration"),
      format: pick("format"),
      segment: pick("segment"),
      regulation: pick("regulation"),
      flagship: pick("flagship"),
      lang: pick("lang"),
      sort: pick("sort") as
        | "relevance"
        | "popular"
        | "price_asc"
        | "price_desc"
        | "duration_asc"
        | "newest"
        | undefined,
      page: pick("page") ? Number(pick("page")) : 1,
      pageSize: 9,
    }, mode, pricing),
    facetsTask,
  ]);

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Katalog Program 2027", path: "/program" },
  ]);
  const publishedCount = await getPublishedProgramCount();
  const itemListJsonLd = buildItemListJsonLd({
    siteUrl,
    name: `Katalog ${publishedCount || ""} Program Pelatihan Perbankan 2027`.replace(/\s+/g, " "),
    description:
      "Daftar program pelatihan perbankan & jasa keuangan RTI Institute berbasis kebutuhan industri dan regulasi OJK/BI.",
    path: "/program",
    items: results.items.map((p) => ({
      name: `${p.code} — ${p.titleId}`,
      url: `/program/${p.slug}`,
      description: p.taglineId,
    })),
  });

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, itemListJsonLd]} nonce={nonce} />
      {/* Curved Navy & Gold Catalog Hero Banner */}
      <section className="relative overflow-hidden bg-[#0E2240] pb-20 pt-10 sm:pb-24 sm:pt-12">
        {/* Right Bank Building Background Image */}
        <div className="absolute inset-0 lg:left-[44%]">
          <Image
            src="/brand/bank-building-modern.jpg"
            alt="Gedung perbankan modern Katalog Program Pengembangan Kompetensi RTI Institute"
            fill
            priority
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C1E3A]/95 via-[#0E2240]/88 to-[#0E2240]/50 lg:hidden" />
        </div>

        {/* Desktop Sweeping Navy + Gold Diagonal Curve Divider */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
        >
          <svg
            viewBox="0 0 1440 360"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="catHeroNavy" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0B1C36" />
                <stop offset="60%" stopColor="#122B51" />
                <stop offset="100%" stopColor="#0E2240" />
              </linearGradient>
              <linearGradient id="catHeroGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5D37E" />
                <stop offset="50%" stopColor="#D4A039" />
                <stop offset="100%" stopColor="#B88326" />
              </linearGradient>
            </defs>

            {/* Sweeping gold accent ribbon */}
            <path
              d="M 960 0 L 1015 0 C 960 115, 895 240, 815 360 L 758 360 C 838 240, 905 115, 960 0 Z"
              fill="url(#catHeroGold)"
            />

            {/* Deep navy left surface */}
            <path
              d="M 0 0 L 972 0 C 915 118, 845 242, 768 360 L 0 360 Z"
              fill="url(#catHeroNavy)"
            />

            {/* Crisp gold edge highlight */}
            <path
              d="M 972 0 C 915 118, 845 242, 768 360"
              fill="none"
              stroke="#F6DC93"
              strokeWidth="2"
              strokeOpacity="0.65"
            />
          </svg>
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-[2px] w-7 bg-[#EBC266]" aria-hidden="true" />
              <span className="font-sans text-xs font-bold tracking-wide text-[#EBC266] sm:text-sm">
                Katalog Program 2027
              </span>
            </div>

            <h1 className="mt-3 font-sans text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[42px]">
              <span className="text-[#B8CFE8]">Program</span> Pengembangan
              <br />
              Kompetensi Perbankan
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-[15px]">
              Pilihan program training yang komprehensif, relevan dengan regulasi
              dan kebutuhan bisnis bank, dari level Basic – Intermediate – Advanced.
            </p>

            {/* 3 Inline Highlights */}
            <div className="mt-6 flex flex-wrap items-center gap-y-3 divide-white/20 sm:divide-x">
              <div className="flex items-center gap-2.5 pr-5">
                <Target className="h-6 w-6 shrink-0 stroke-[1.6] text-[#EBC266]" />
                <p className="text-xs leading-tight text-white">
                  <strong className="block font-bold">Berbasis</strong>
                  <span className="text-slate-200/85">Kebutuhan Industri</span>
                </p>
              </div>
              <div className="flex items-center gap-2.5 pr-5 sm:px-5">
                <Layers className="h-6 w-6 shrink-0 stroke-[1.6] text-[#EBC266]" />
                <p className="text-xs leading-tight text-white">
                  <strong className="block font-bold">Terkini</strong>
                  <span className="text-slate-200/85">Regulasi &amp; Praktik</span>
                </p>
              </div>
              <div className="flex items-center gap-2.5 sm:pl-5">
                <BarChart3 className="h-6 w-6 shrink-0 stroke-[1.6] text-[#EBC266]" />
                <p className="text-xs leading-tight text-white">
                  <strong className="block font-bold">Berdampak pada</strong>
                  <span className="text-slate-200/85">Kinerja Bisnis</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Explorer */}
      <ProgramExplorerClient
        initialItems={results.items}
        total={results.total}
        page={results.page}
        totalPages={results.totalPages}
        facets={facets}
        allowPriceSort={mode === "exact"}
      />

      {/* Crawlable catalogue pagination, preserving the current filters. */}
      {results.totalPages > 1 && (
        <nav aria-label="Halaman katalog" className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-4 pb-8 text-sm">
          {[results.page - 1, results.page + 1].filter((page) => page >= 1 && page <= results.totalPages).map((page) => {
            const params = new URLSearchParams();
            for (const key of FILTER_QUERY_KEYS) {
              const value = pick(key);
              if (key !== "page" && value) params.set(key, value);
            }
            if (page > 1) params.set("page", String(page));
            const query = params.toString();
            return <Link key={page} href={query ? `/program?${query}` : "/program"} className="rounded-lg border border-[var(--border-strong)] px-4 py-2 font-semibold">{page < results.page ? "Halaman sebelumnya" : "Halaman berikutnya"}</Link>;
          })}
        </nav>
      )}

      {/* Bottom 4-Step Process Strip */}
      <section
        aria-label="Alur Pemilihan Program Pelatihan"
        className="bg-gradient-to-r from-[#0C1E3A] via-[#122C54] to-[#0C1E3A] py-8 text-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="relative flex items-center gap-3.5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EBC266]/45 bg-[#EBC266]/15 text-[#F3CB6E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1 pr-2">
                    <h3 className="font-sans text-[13.5px] font-extrabold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-slate-300">
                      {step.desc}
                    </p>
                  </div>
                  {idx < PROCESS_STEPS.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden h-4 w-4 shrink-0 text-white/45 lg:block"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
