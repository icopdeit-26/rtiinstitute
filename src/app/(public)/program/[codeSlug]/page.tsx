import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  CalendarCheck2,
  Check,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Coins,
  FileText,
  Layers,
  Network,
  Scale,
  ShieldCheck,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from "lucide-react";
import { getProgramDetailBySlugOrCode, publishProgramCard } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { prisma } from "@/lib/db/prisma";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { checkSlugRedirectOrNotFound, redirectToSlug } from "@/lib/seo/redirect";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { programFaqs, programSeoDescription, programSeoTitle, sentence } from "@/lib/seo/program-copy";
import { articlesForProgram, strategicPagesForProgram } from "@/lib/seo/related";
import { strategicPath } from "@/data/strategic-pages";
import {
  buildBreadcrumbJsonLd,
  buildCourseJsonLd,
} from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta, SeoFaqSection } from "@/components/seo/SeoLeadSection";
import { TrainingRequirementBadge } from "@/components/catalog/TrainingRequirementBadge";
import {
  getComplementaryTrainingNote,
  getProgramTrainingRequirement,
} from "@/lib/catalog/mandatory-training";
import { GatedPriceValue } from "@/components/shared/GatedPriceValue";
import {
  ProgramDetailActions,
  RelatedProgramCard,
  SidebarQuoteButton,
} from "@/components/catalog/ProgramDetailActions";
import { BreakevenCalculator } from "@/components/pricing/BreakevenCalculator";
import { ASSET_CATEGORY_META, type SyllabusSession } from "@/lib/catalog/training-kits";
import { resolveProgramCoverImage } from "@/lib/catalog/categories";
import { ClientCaseStudies } from "@/components/shared/ClientCaseStudies";
import { IndustryCases } from "@/components/shared/IndustryCases";
import { caseStudiesForProgram } from "@/data/case-studies";
import { industryCasesForProgram } from "@/data/industry-cases";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ codeSlug: string }>;
}): Promise<Metadata> {
  const { codeSlug } = await params;
  const detail = await getProgramDetailBySlugOrCode(codeSlug);
  if (!detail) {
    return {
      title: "Program tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const { program } = detail;
  const regulationTitles = program.regulations.map((r) => r.regulation.title);
  return buildPageMetadata({
    title: program.seoTitle || programSeoTitle(program.titleId, program.code),
    description: program.seoDescription || programSeoDescription({ ...program, days: Number(program.days) }),
    canonicalPath: `/program/${program.slug}`,
    useRouteOgImage: true,
    keywords: [
      program.code,
      program.titleId,
      `pelatihan ${program.titleId}`,
      `training ${program.academy.shortName}`,
      "in-house training perbankan",
      ...regulationTitles.slice(0, 4),
    ],
  });
}

const HERO_BENEFITS = [
  {
    icon: BookOpen,
    title: "Relevan & Update",
    desc: "Mengacu pada perkembangan bisnis dan regulasi perbankan",
  },
  {
    icon: Target,
    title: "Berorientasi Praktik",
    desc: "Belajar melalui studi kasus, simulasi, dan praktik",
  },
  {
    icon: Users,
    title: "Trainer Praktisi",
    desc: "Berpengalaman di industri perbankan",
  },
  {
    icon: TrendingUp,
    title: "Dampak Nyata",
    desc: "Mendukung kemampuan peserta dan kinerja bisnis",
  },
];

export default async function ProgramDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ codeSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { codeSlug } = await params;
  const [detail, settings, requestHeaders] = await Promise.all([
    getProgramDetailBySlugOrCode(codeSlug),
    getSiteSettings(),
    headers(),
  ]);

  if (!detail) {
    return await checkSlugRedirectOrNotFound(`/program/${codeSlug}`);
  }

  const { program, card, related } = detail;
  // Kode singkat seperti /program/iac-14 tetap diterima, tetapi hanya satu alamat yang diindeks.
  if (codeSlug !== program.slug) redirectToSlug(`/program/${program.slug}`, await searchParams);
  const siteUrl = resolveSiteUrl(settings);
  const [mode, sameTitle] = await Promise.all([
    getPublicPriceMode(settings.pricing),
    prisma.program.count({ where: { titleId: program.titleId, id: { not: program.id }, status: "PUBLISHED", deletedAt: null } }),
  ]);
  // Dua program boleh berjudul sama di academy berbeda; H1 menyebut academy agar keduanya terbedakan.
  const heading = sameTitle ? `${program.titleId} (${program.academy.shortName})` : program.titleId;
  const publicCard = publishProgramCard(card, mode, settings.pricing);
  const requirementDetail = getProgramTrainingRequirement(program.code);
  const complementaryNote = requirementDetail ? null : getComplementaryTrainingNote(program.code);
  const isRange = mode === "range";
  const preferredFormat = program.formats.includes("INHOUSE") ? "INHOUSE" : program.formats[0] ?? "INHOUSE";
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const durationLabel =
    card.days < 1 ? `${Math.round(card.days * 8)} Jam` : `${card.days} Hari`;

  const heroCover = resolveProgramCoverImage(
    program.academy.code,
    program.code,
    program.titleId
  );
  const courseImageUrl = heroCover.endsWith(".svg")
    ? `${siteUrl}/opengraph-image`
    : `${siteUrl}${heroCover}`;

  const courseJsonLd = buildCourseJsonLd({
    siteUrl,
    code: program.code,
    slug: program.slug,
    title: program.titleId,
    description: program.seoDescription || [sentence(program.taglineId), sentence(program.whyId)].join(" "),
    providerName: settings.brand.name,
    level: program.level,
    days: card.days,
    formats: program.formats,
    languages: program.languages,
    targetAudience: program.target,
    teaches: [...program.competencies, ...program.objectives],
    about: [program.academy.nameId, ...program.regulations.map((r) => r.regulation.title)],
    imageUrl: courseImageUrl,
    inhousePrice: card.inhousePrice,
    publicPrice: card.publicPrice,
    exposePrice: settings.pricing.visibilityMode === "PUBLIC",
    inhouseRange:
      settings.pricing.visibilityMode === "RANGE" && publicCard.inhousePrice.kind === "range"
        ? publicCard.inhousePrice.range
        : null,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Program", path: "/program" },
    { name: program.academy.shortName, path: `/academy/${program.academy.slug}` },
    { name: program.titleId, path: `/program/${program.slug}` },
  ]);

  const faqs = programFaqs({ ...program, days: card.days });
  const topicPages = strategicPagesForProgram(program.code);
  const articles = articlesForProgram({ code: program.code, academyCode: program.academy.code });

  const hasOnline =
    program.formats.includes("ONLINE") || program.formats.includes("HYBRID");
  const formatShortLabel = hasOnline ? "In-Class / Online" : "In-House / In-Class";

  const methodologyBullets = [
    program.method,
    program.activities,
    program.caseStudy ? `Studi kasus: ${program.caseStudy}` : null,
    program.evaluation ? `Evaluasi: ${program.evaluation}` : null,
  ].filter((x): x is string => Boolean(x && x.trim()));

  const primaryPathway = program.pathwaySteps[0]?.pathway ?? null;

  return (
    <div className="bg-[#F6F8FC] dark:bg-[#07101D]">
      <JsonLd data={[courseJsonLd, breadcrumbJsonLd]} nonce={nonce} />

      {/* 1. HERO BANNER (Deep Navy Left + Gold Diagonal Accent + Right Thematic Image) */}
      <section className="relative overflow-hidden bg-[#0E2240] pb-20 pt-6 sm:pb-24 sm:pt-8">
        {/* Right Cover Image */}
        <div className="absolute inset-0 lg:left-[44%]">
          <Image
            src={heroCover}
            alt={program.titleId}
            fill
            priority
            unoptimized={heroCover.endsWith(".svg")}
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1C36]/95 via-[#0E2240]/88 to-[#0E2240]/55 lg:hidden" />
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-l from-[#0B1C36]/25 via-transparent to-[#0E2240]/35 lg:block" />
        </div>

        {/* Desktop Curved Navy + Gold Diagonal Ribbon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
        >
          <svg
            viewBox="0 0 1440 400"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="detHeroNavy" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0A1B34" />
                <stop offset="60%" stopColor="#122B51" />
                <stop offset="100%" stopColor="#0D2140" />
              </linearGradient>
              <linearGradient id="detHeroGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5D37E" />
                <stop offset="52%" stopColor="#D4A039" />
                <stop offset="100%" stopColor="#B88326" />
              </linearGradient>
            </defs>

            {/* Gold accent ribbon */}
            <path
              d="M 855 0 L 892 0 C 835 135, 765 270, 680 400 L 642 400 C 728 270, 798 135, 855 0 Z"
              fill="url(#detHeroGold)"
            />

            {/* Main navy left backdrop */}
            <path
              d="M 0 0 L 866 0 C 808 135, 738 270, 654 400 L 0 400 Z"
              fill="url(#detHeroNavy)"
            />

            {/* Fine gold inner shimmer */}
            <path
              d="M 866 0 C 808 135, 738 270, 654 400"
              fill="none"
              stroke="#F6DC93"
              strokeWidth="2"
              strokeOpacity="0.65"
            />
          </svg>
        </div>

        {/* Foreground Content */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs on Dark Navy */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-300"
          >
            <Link href="/" className="transition hover:text-[#F3CB6E]">
              Beranda
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <Link href="/program" className="transition hover:text-[#F3CB6E]">
              Program
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <Link
              href={`/academy/${program.academy.slug}`}
              className="transition hover:text-[#F3CB6E]"
            >
              {program.academy.shortName}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-semibold text-white">Detail Program</span>
          </nav>

          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/academy/${program.academy.slug}`}
                className="inline-flex items-center rounded-full bg-gradient-to-r from-[#F4CE72] to-[#D9A238] px-3.5 py-1 text-xs font-extrabold text-[#0F2342] shadow-xs transition hover:brightness-105"
              >
                {program.academy.shortName}
              </Link>
              <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[11px] font-bold text-white/95">
                {program.code}
              </span>
            </div>

            <h1 className="mt-4 font-sans text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[42px]">
              {heading}
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-200/95 sm:text-[15.5px]">
              {program.taglineId}
            </p>

            {requirementDetail && (
              <aside className="mt-4 max-w-xl rounded-xl border border-white/20 bg-white/10 p-4 text-sm text-white">
                <TrainingRequirementBadge
                  requirement={requirementDetail.requirement}
                  programCode={program.code}
                  label={requirementDetail.badgeLabel}
                />
                {requirementDetail.notices.map((notice, idx) => (
                  <div
                    key={`${notice.regulator}-${idx}`}
                    className={idx === 0 ? "mt-2" : "mt-3 border-t border-white/20 pt-3"}
                  >
                    <p className="font-semibold">
                      {notice.regulator} · {notice.frequency}
                    </p>
                    <p className="mt-1 text-slate-200">{notice.scope}</p>
                    {notice.caveat && (
                      <p className="mt-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs text-amber-100">
                        {notice.caveat}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                      {notice.references.map((ref, refIdx) => (
                        <span key={ref.url} className="inline-flex items-center gap-2">
                          {refIdx > 0 && <span className="text-white/50">&middot;</span>}
                          <a
                            className="font-semibold underline underline-offset-2 hover:text-[#F3CB6E]"
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {ref.label}
                          </a>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                {requirementDetail.complementary && (
                  <div className="mt-3 border-t border-white/20 pt-3 text-xs text-slate-200">
                    <span>{requirementDetail.complementary.note} </span>
                    <Link
                      href={`/program/${requirementDetail.complementary.slug}`}
                      className="font-semibold text-[#F3CB6E] underline underline-offset-2"
                    >
                      {requirementDetail.complementary.code} · {requirementDetail.complementary.title}
                    </Link>
                  </div>
                )}
              </aside>
            )}

            {complementaryNote && (
              <aside className="mt-4 max-w-xl rounded-xl border border-white/20 bg-white/10 p-4 text-sm text-white">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-bold text-white">
                  <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{complementaryNote.badgeLabel}</span>
                </span>
                {complementaryNote.frequency && (
                  <p className="mt-2 font-semibold">
                    {complementaryNote.regulator} · {complementaryNote.frequency}
                  </p>
                )}
                <p className="mt-1.5 text-slate-200">{complementaryNote.scope}</p>
                {complementaryNote.caveat && (
                  <p className="mt-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-amber-100">
                    {complementaryNote.caveat}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  {complementaryNote.primaryProgram && (
                    <Link
                      href={`/program/${complementaryNote.primaryProgram.slug}`}
                      className="font-semibold text-[#F3CB6E] underline underline-offset-2"
                    >
                      Program utama: {complementaryNote.primaryProgram.code} · {complementaryNote.primaryProgram.title}
                    </Link>
                  )}
                  {complementaryNote.references.map((ref) => (
                    <a
                      key={ref.url}
                      className="font-semibold underline underline-offset-2 hover:text-[#F3CB6E]"
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {ref.label}
                    </a>
                  ))}
                </div>
              </aside>
            )}

            <div className="mt-7">
              <ProgramDetailActions
                id={program.id}
                code={program.code}
                title={program.titleId}
                inhousePrice={publicCard.inhousePrice}
                format={preferredFormat}
                variant="hero"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING 4-BENEFIT HIGHLIGHT BAR */}
      <div className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200/85 bg-white px-5 py-4 shadow-[0_12px_32px_-12px_rgba(15,35,66,0.16)] dark:border-white/10 dark:bg-[#0E1E36]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-200/80 dark:lg:divide-white/10">
            {HERO_BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 lg:px-5 lg:first:pl-1 lg:last:pr-1"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F7FC] text-[#102A52] dark:bg-white/5 dark:text-[#F3CB6E]">
                    <Icon className="h-5.5 w-5.5 stroke-[1.6]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. MAIN 2-COLUMN CONTENT + RIGHT SIDEBAR */}
      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="grid items-start gap-7 lg:grid-cols-12">
          {/* LEFT MAIN COLUMN (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Card 1: Latar Belakang, Relevansi Bisnis & Regulasi */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(15,35,66,0.12)] dark:border-white/10 dark:bg-[#102038]">
              <h2 className="font-sans text-xl font-extrabold tracking-tight text-[#0F2342] dark:text-white">
                Latar Belakang, Relevansi Bisnis &amp; Regulasi
              </h2>

              <div className="mt-5 grid items-center gap-5 md:grid-cols-12">
                <div className="relative h-48 overflow-hidden rounded-xl shadow-xs md:col-span-5">
                  <Image
                    src="/brand/bank-building-modern.jpg"
                    alt={`Konteks perbankan untuk ${program.titleId}`}
                    fill
                    sizes="(min-width: 768px) 28vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="md:col-span-7">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {program.whyId}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Dirancang khusus bagi <strong className="text-[#0F2342] dark:text-white">{program.target}</strong> dengan pendekatan aplikatif dan studi kasus industri jasa keuangan terkini.
                  </p>
                </div>
              </div>

              {/* 3 Pillar Sub-cards */}
              <div className="mt-5 grid gap-3.5 md:grid-cols-3">
                <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-4 dark:border-white/10 dark:bg-[#0B192E]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-[#D4A039]" />
                    <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-white">
                      Hasil Belajar
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {program.outcomes.join(" ")}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-4 dark:border-white/10 dark:bg-[#0B192E]">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4.5 w-4.5 shrink-0 text-[#1B4B8A] dark:text-[#93C5FD]" />
                    <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-white">
                      Relevansi Bisnis
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {program.businessRelevance}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-4 dark:border-white/10 dark:bg-[#0B192E]">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4.5 w-4.5 shrink-0 text-[#D4A039]" />
                    <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-white">
                      Landasan Regulasi
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {program.regulatoryRelevance}
                  </p>
                </div>
              </div>

              {/* Regulatory Reference Strip */}
              {program.regulations.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200/70 bg-[#F4F7FC] px-4 py-2.5 text-xs dark:border-white/10 dark:bg-[#0B192E]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0F2342] dark:text-white">
                    <FileText className="h-3.5 w-3.5 text-[#1B4B8A] dark:text-[#F3CB6E]" />
                    Referensi Regulasi Utama:
                  </span>
                  {program.regulations.map(({ regulation }, idx) => (
                    <span
                      key={regulation.code}
                      className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300"
                    >
                      {idx > 0 && <span className="text-slate-300">&bull;</span>}
                      <Link
                        href={`/program?regulation=${encodeURIComponent(regulation.code)}`}
                        className="underline-offset-2 transition hover:text-[#1B4B8A] hover:underline dark:hover:text-[#F3CB6E]"
                      >
                        {regulation.title}
                      </Link>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Card 2: Tujuan Pembelajaran, Kompetensi & Pokok Bahasan */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(15,35,66,0.12)] dark:border-white/10 dark:bg-[#102038]">
              <h2 className="font-sans text-xl font-extrabold tracking-tight text-[#0F2342] dark:text-white">
                Tujuan Pembelajaran, Kompetensi &amp; Pokok Bahasan
              </h2>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {/* Left box: Tujuan Pembelajaran */}
                <div className="rounded-xl border border-slate-200/70 bg-[#F7F9FC] p-5 dark:border-white/10 dark:bg-[#0B192E]">
                  <div className="flex items-center gap-2">
                    <Target className="h-4.5 w-4.5 shrink-0 text-[#D4A039]" />
                    <h3 className="font-sans text-sm font-extrabold text-[#0F2342] dark:text-white">
                      Tujuan Pembelajaran
                    </h3>
                  </div>
                  <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {program.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.4] text-[#D4A039]" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right box: Pokok Bahasan Utama */}
                <div className="rounded-xl border border-slate-200/70 bg-[#F7F9FC] p-5 dark:border-white/10 dark:bg-[#0B192E]">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4.5 w-4.5 shrink-0 text-[#D4A039]" />
                    <h3 className="font-sans text-sm font-extrabold text-[#0F2342] dark:text-white">
                      Pokok Bahasan Utama
                    </h3>
                  </div>
                  <ul className="mt-3.5 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {program.topics.map((topic, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#102A52] text-[8px] font-bold text-white dark:bg-[#D4A039] dark:text-[#091527]">
                          &bull;
                        </span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Competencies Pills */}
              {program.competencies.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <Users className="h-4.5 w-4.5 text-[#D4A039]" />
                    <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-white">
                      Kompetensi yang Dikembangkan
                    </h3>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {program.competencies.map((comp, idx) => (
                      <span
                        key={idx}
                        className="rounded-full bg-[#EBF3FE] px-3.5 py-1.5 text-xs font-bold text-[#173A6E] dark:bg-white/10 dark:text-[#93C5FD]"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Card 3: Deliverable Kegiatan, Learning Outcomes & Metodologi */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(15,35,66,0.12)] dark:border-white/10 dark:bg-[#102038]">
              <h2 className="font-sans text-xl font-extrabold tracking-tight text-[#0F2342] dark:text-white">
                Keluaran, Dampak &amp; Metodologi
              </h2>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {/* Col 1: Deliverable / Outputs (Soft Lavender) */}
                <div className="rounded-xl bg-[#F3F2FA] p-4.5 dark:bg-[#161F38]">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4.5 w-4.5 shrink-0 text-[#4C3D99] dark:text-[#A5B4FC]" />
                    <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-white">
                      Deliverable / Outputs
                    </h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {program.deliverables.map((d, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 stroke-[2.4] text-[#4C3D99] dark:text-[#A5B4FC]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 2: Learning Outcomes (Soft Ice Blue) */}
                <div className="rounded-xl bg-[#EEF6FC] p-4.5 dark:bg-[#0F223A]">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4.5 w-4.5 shrink-0 text-[#1B6CA8] dark:text-[#7DD3FC]" />
                    <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-white">
                      Dampak yang Diharapkan
                    </h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {program.impact.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 stroke-[2.4] text-[#1B6CA8] dark:text-[#7DD3FC]" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 3: Metodologi (Soft Warm Cream) */}
                <div className="rounded-xl bg-[#FBF7EE] p-4.5 dark:bg-[#221E18]">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4.5 w-4.5 shrink-0 text-[#C99632]" />
                    <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-white">
                      Metodologi
                    </h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {methodologyBullets.map((m, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C99632]" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Compact Additional Specs: Prasyarat & Kualifikasi Trainer */}
              <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2 dark:border-white/10">
                <div>
                  <p className="font-bold text-[#0F2342] dark:text-white">Prasyarat Peserta</p>
                  <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                    {program.prerequisite}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-[#0F2342] dark:text-white">Kualifikasi Trainer</p>
                  <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                    {program.trainerQual}
                  </p>
                </div>
              </div>
            </div>

            <ClientCaseStudies items={caseStudiesForProgram(program.code)} />
            <IndustryCases items={industryCasesForProgram(program.code)} />

            {/* Optional Structured Syllabus & Public Preview Assets (Managed in Admin) */}
            {(Array.isArray(program.syllabusJson) && program.syllabusJson.length > 0) ||
            program.trainingAssets.length > 0 ? (
              <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(15,35,66,0.12)] dark:border-white/10 dark:bg-[#102038]">
                {Array.isArray(program.syllabusJson) && program.syllabusJson.length > 0 && (
                  <div>
                    <h2 className="font-sans text-lg font-extrabold text-[#0F2342] dark:text-white">
                      Silabus &amp; Rundown Sesi
                    </h2>
                    <div className="mt-3.5 space-y-2.5">
                      {(program.syllabusJson as unknown as SyllabusSession[]).map((ses) => (
                        <div
                          key={ses.sessionNo}
                          className="rounded-xl border border-slate-200/75 bg-[#F7F9FC] p-4 text-xs dark:border-white/10 dark:bg-[#0B192E]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#1B4B8A] dark:text-[#F3CB6E]">
                              {ses.day} &middot; Sesi {ses.sessionNo} ({ses.timeRange})
                            </span>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                              {ses.method}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm font-bold text-[#0F2342] dark:text-white">
                            {ses.title}
                          </p>
                          {ses.subtopics?.length > 0 && (
                            <ul className="mt-2 space-y-1 text-slate-600 dark:text-slate-300">
                              {ses.subtopics.map((sub, sIdx) => (
                                <li key={sIdx}>&bull; {sub}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {program.trainingAssets.length > 0 && (
                  <div>
                    <h2 className="font-sans text-base font-extrabold text-[#0F2342] dark:text-white">
                      Pratinjau Silabus &amp; Perangkat Program
                    </h2>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {program.trainingAssets.map((asset) => (
                        <div
                          key={asset.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5 text-xs dark:border-white/10 dark:bg-[#0B192E]"
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C99632]">
                              {ASSET_CATEGORY_META[asset.category].label}
                            </span>
                            <p className="mt-0.5 truncate font-bold text-[#0F2342] dark:text-white">
                              {asset.title}
                            </p>
                          </div>
                          {asset.fileUrl && (
                            <a
                              href={asset.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 rounded-lg bg-[#102A52] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#1B4B8A]"
                            >
                              Unduh
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* RIGHT SIDEBAR RAIL (4 cols) */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Sidebar Card 1: Informasi Program */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_-12px_rgba(15,35,66,0.12)] dark:border-white/10 dark:bg-[#102038]">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3.5 dark:border-white/10">
                <CalendarCheck2 className="h-5 w-5 text-[#102A52] dark:text-[#F3CB6E]" />
                <h2 className="font-sans text-base font-extrabold text-[#0F2342] dark:text-white">
                  Informasi Program
                </h2>
              </div>

              <div className="mt-4 space-y-4">
                {/* Durasi */}
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1B4B8A] dark:text-[#93C5FD]" />
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Durasi Pelatihan
                    </p>
                    <p className="mt-0.5 font-sans text-base font-extrabold text-[#0F2342] dark:text-white">
                      {durationLabel}{" "}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        ({formatShortLabel})
                      </span>
                    </p>
                  </div>
                </div>

                {/* Investasi */}
                <div className="flex items-start gap-3 border-t border-slate-100 pt-4 dark:border-white/10">
                  <Coins className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#D4A039]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Investasi Program (In-House 25–30 peserta)
                    </p>
                    <div className="mt-0.5">
                      <GatedPriceValue
                        price={publicCard.inhousePrice}
                        compact={isRange}
                        contextLabel={`${program.code} — ${program.titleId}`}
                        lockedLabel="Buka Estimasi In-House"
                        className="font-sans text-lg font-extrabold text-[#0F2342] dark:text-[#F3CB6E]"
                      />
                    </div>

                    <p className="mt-2.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Opsi Pelaksanaan:
                    </p>
                    <ul className="mt-1.5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5] text-[#1B4B8A] dark:text-[#93C5FD]" />
                        <span>
                          In-House &middot; Tier {program.priceTier.key}
                        </span>
                      </li>
                      {card.publicPrice && (
                        <li className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5] text-[#1B4B8A] dark:text-[#93C5FD]" />
                          <span className="flex flex-wrap items-center gap-1">
                            <span>Kelas Publik / Online:</span>
                            <GatedPriceValue
                              price={publicCard.publicPrice}
                              compact={isRange}
                              contextLabel={`Kelas Publik ${program.code}`}
                              lockedLabel="Lihat Tarif"
                              className="font-bold text-[#0F2342] dark:text-white"
                            />
                            <span>/org</span>
                          </span>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <SidebarQuoteButton
                  id={program.id}
                  code={program.code}
                  title={program.titleId}
                  format={preferredFormat}
                />
              </div>
            </div>

            {/* Sidebar Card 2: Kalkulator In-House & Public */}
            <BreakevenCalculator
              compact
              tiers={[{
                key: program.id,
                tierName: program.titleId,
                refType: "program",
                format: preferredFormat,
                hasPublic: program.formats.includes("PUBLIC") && card.publicPrice !== null,
              }]}
              disclaimer={settings.pricing.disclaimerText}
            />

            {/* Sidebar Card 3: Posisi dalam jalur belajar */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_-12px_rgba(15,35,66,0.12)] dark:border-white/10 dark:bg-[#102038]">
              <div className="flex items-center gap-2">
                <Network className="h-4.5 w-4.5 shrink-0 text-[#D4A039]" />
                <h3 className="font-sans text-[15px] font-extrabold text-[#0F2342] dark:text-white">
                  Posisi dalam jalur belajar
                </h3>
              </div>

              {primaryPathway ? (
                <div className="mt-3.5">
                  <Link
                    href={`/pathway/${primaryPathway.slug}`}
                    className="mb-3 inline-block text-xs font-bold text-[#1B4B8A] hover:underline dark:text-[#93C5FD]"
                  >
                    {primaryPathway.nameId} &rarr;
                  </Link>
                  <ol className="space-y-2">
                    {primaryPathway.steps.slice(0, 5).map((st) => {
                      const isCurrent = st.program.code === program.code;
                      return (
                        <li key={st.id}>
                          <Link
                            href={`/program/${st.program.slug}`}
                            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition ${
                              isCurrent
                                ? "border border-[#DFB252] bg-[#FDF8EC] font-extrabold text-[#0F2342] dark:bg-[#D4A039]/15 dark:text-white"
                                : "bg-[#F4F7FC] font-semibold text-[#1E3354] hover:bg-[#EBF1FA] dark:bg-[#0B192E] dark:text-slate-200"
                            }`}
                          >
                            <span className="flex h-5 w-6 shrink-0 items-center justify-center rounded-md bg-[#FEF0CB] font-mono text-[10px] font-extrabold text-[#7E5F22]">
                              {String(st.stepOrder).padStart(2, "0")}
                            </span>
                            <span className="truncate">{st.program.titleId}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : (
                <ol className="mt-3.5 space-y-2">
                  {[program, ...related].slice(0, 5).map((item, idx) => (
                    <li key={item.id}>
                      <Link
                        href={`/program/${item.slug}`}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition ${
                          item.code === program.code
                            ? "border border-[#DFB252] bg-[#FDF8EC] font-extrabold text-[#0F2342] dark:bg-[#D4A039]/15 dark:text-white"
                            : "bg-[#F4F7FC] font-semibold text-[#1E3354] hover:bg-[#EBF1FA] dark:bg-[#0B192E] dark:text-slate-200"
                        }`}
                      >
                        <span className="flex h-5 w-6 shrink-0 items-center justify-center rounded-md bg-[#FEF0CB] font-mono text-[10px] font-extrabold text-[#7E5F22]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="truncate">{item.titleId}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </aside>
        </div>

        {/* 4. PROGRAM TERKAIT */}
        {related.length > 0 && (
          <div className="mt-12 border-t border-slate-200/80 pt-10 dark:border-white/10">
            <h2 className="font-sans text-2xl font-extrabold tracking-tight text-[#0F2342] dark:text-white">
              Program Terkait di {program.academy.shortName}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <RelatedProgramCard key={p.id} program={publishProgramCard(p, mode, settings.pricing)} />
              ))}
            </div>
          </div>
        )}

        {(topicPages.length > 0 || articles.length > 0) && (
          <div className="mt-12 border-t border-slate-200/80 pt-10 dark:border-white/10">
            <h2 className="font-sans text-2xl font-extrabold tracking-tight text-[#0F2342] dark:text-white">
              Pelajari lebih lanjut
            </h2>
            <ul className="mt-4 grid gap-x-10 md:grid-cols-2">
              {topicPages.map((page) => (
                <li key={page.slug} className="fx-row">
                  <Link href={strategicPath(page)} className="group block py-4">
                    <span className="font-semibold text-[var(--text-primary)] group-hover:underline">
                      {page.section === "pelatihan" ? `Pelatihan ${page.label}` : page.label}
                    </span>
                    <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">{page.teaser}</span>
                  </Link>
                </li>
              ))}
              {articles.map((article) => (
                <li key={article.slug} className="fx-row">
                  <Link href={`/insight/${article.slug}`} className="group block py-4">
                    <span className="font-semibold text-[var(--text-primary)] group-hover:underline">{article.title}</span>
                    <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">Artikel, {article.readingMinutes} menit baca</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ContextualLeadCta
          eyebrow={`IN-HOUSE & KUSTOMISASI · ${program.code}`}
          title={`Ingin Menyelenggarakan ${program.titleId} untuk Tim Anda?`}
          description="Kami menargetkan rancangan silabus 25 elemen, rekomendasi trainer praktisi, dan estimasi biaya in-house atau beberapa batch dalam tiga hari kerja."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin meminta silabus & penawaran untuk program ${program.code} — ${program.titleId}.`}
        />
      </section>

      <SeoFaqSection
        eyebrow={`FAQ PROGRAM · ${program.code}`}
        title={`Pertanyaan Umum tentang ${program.titleId}`}
        items={faqs}
        ctaHref="/tna?tab=rfq"
        ctaLabel="Minta proposal program ini"
      />
    </div>
  );
}
