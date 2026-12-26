import { CatalogDownloadLink } from "@/components/shared/CatalogDownloadLink";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Download, Layers, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings, getPricingRulesConfig } from "@/lib/cms/settings";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { projectPrice } from "@/lib/pricing/visibility";
import { checkSlugRedirectOrNotFound, redirectToSlug } from "@/lib/seo/redirect";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { sentence } from "@/lib/seo/program-copy";
import {
  buildBreadcrumbJsonLd,
  buildCourseJsonLd,
  buildFaqJsonLd,
  type FaqSchemaItem,
} from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { SeoFaqSection } from "@/components/seo/SeoLeadSection";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { GatedPriceValue } from "@/components/shared/GatedPriceValue";
import { ProgramDetailActions } from "@/components/catalog/ProgramDetailActions";
import { calculatePricing } from "@/lib/pricing/engine";
import { FLAGSHIP_EXTRA_META } from "@/data/catalog-reference-2027";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const flg = await prisma.flagship.findFirst({
    where: { status: "PUBLISHED", deletedAt: null, OR: [{ slug: code.toLowerCase() }, { code: { equals: code, mode: "insensitive" } }] },
  });
  if (!flg) {
    return {
      title: "Flagship tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata({
    title: `${flg.titleId}: Flagship`,
    description: `${sentence(flg.taglineId)} Durasi ${flg.durationLabel} · Learning Journey 4 Tahap (Diagnose, Learn, Apply, Review) & Opsi Investasi A/B/C.`,
    canonicalPath: `/flagship/${flg.slug}`,
    useRouteOgImage: true,
    keywords: [
      flg.code,
      flg.titleId,
      `flagship training ${flg.titleId}`,
      "in-house training perbankan",
    ],
  });
}

export default async function FlagshipDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { code } = await params;
  const [flg, settings, rules, requestHeaders] = await Promise.all([
    prisma.flagship.findFirst({
      where: {
        OR: [{ slug: code.toLowerCase() }, { code: { equals: code, mode: "insensitive" } }],
        deletedAt: null,
        status: "PUBLISHED",
      },
      include: {
        academy: true,
        programs: {
          where: { program: { status: "PUBLISHED", deletedAt: null } },
          orderBy: { sortOrder: "asc" },
          include: {
            program: { select: { code: true, slug: true, titleId: true, level: true, days: true } },
          },
        },
      },
    }),
    getSiteSettings(),
    getPricingRulesConfig(),
    headers(),
  ]);

  if (!flg) {
    return await checkSlugRedirectOrNotFound(`/flagship/${code}`);
  }

  if (code !== flg.slug) redirectToSlug(`/flagship/${flg.slug}`, await searchParams);

  // Flagship dapat berjudul sama dengan program inti di katalog.
  const heading = flg.programs.some(({ program }) => program.titleId === flg.titleId) ? `${flg.titleId}: Program Flagship` : flg.titleId;
  const extraMeta = FLAGSHIP_EXTRA_META.find((m) => m.code === flg.code);
  const mode = await getPublicPriceMode(settings.pricing);

  const basePrice = Number(flg.basePrice);
  const addonPrice = Number(flg.addonPrice);
  const optionBPrice = basePrice + addonPrice;
  const optionCCalc = calculatePricing(
    [
      {
        refType: "flagship",
        refId: flg.id,
        code: flg.code,
        title: flg.titleId,
        format: "INHOUSE",
        participants: 25,
        batches: flg.rolloutBatches,
        customUnitPrice: basePrice,
      },
    ],
    rules
  );

  const journey = (flg.journeyJson as Array<{ stage: string; title: string; description: string; outputs?: string[] }>) || [];
  const agenda = (flg.agendaJson as Array<{ day: string; title: string; topics: string[] }>) || [];
  const accent = flg.academy?.colorHex ?? "#10243D";
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const basePriceProjected = projectPrice(basePrice, mode, settings.pricing);
  const daysMatch = flg.durationLabel.match(/\d+/);
  const parsedDays = daysMatch ? Number(daysMatch[0]) : 3;

  const courseJsonLd = buildCourseJsonLd({
    siteUrl,
    code: flg.code,
    slug: flg.slug,
    pathPrefix: "/flagship",
    title: flg.titleId,
    description: flg.overview || flg.taglineId,
    providerName: settings.brand.name,
    level: flg.level,
    days: parsedDays,
    formats: ["INHOUSE", "HYBRID"],
    targetAudience: flg.target,
    teaches: [...flg.deliverables, ...journey.map((j) => `${j.stage}: ${j.title}`)],
    about: [flg.academy?.nameId ?? "Flagship Perbankan 2027"],
    imageUrl: `${siteUrl}/opengraph-image`,
    inhousePrice: basePrice,
    publicPrice: null,
    exposePrice: settings.pricing.visibilityMode === "PUBLIC",
    inhouseRange:
      settings.pricing.visibilityMode === "RANGE" && basePriceProjected.kind === "range"
        ? basePriceProjected.range
        : null,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "15 Program Flagship", path: "/flagship" },
    { name: flg.titleId, path: `/flagship/${flg.slug}` },
  ]);

  const flagshipFaqs: FaqSchemaItem[] = [
    {
      question: `Apa perbedaan Opsi A, Opsi B, dan Opsi C pada ${flg.code} (${flg.titleId})?`,
      answer: `Opsi A adalah pelaksanaan 1 batch in-house (${flg.durationLabel}, 25–30 peserta) lengkap dengan workbook dan evaluasi Level 1–2. Opsi B menambahkan pendampingan implementasi (${flg.addonLabel}) agar materi diterapkan di unit kerja. Opsi C mencakup rollout ${flg.rolloutBatches} batch lintas cabang/divisi dengan potongan multi-batch otomatis.`,
    },
    {
      question: "Apakah program Flagship ini bisa menggunakan Learning Credit Annual Learning Partnership?",
      answer: extraMeta?.learningCredit
        ? `Ya. ${flg.code} setara dengan ${extraMeta.learningCredit} Learning Credit dalam skema Annual Learning Partnership RTI Institute.`
        : "Ya. Seluruh program Flagship dapat dikonversi menggunakan Learning Credit pada kontrak Annual Learning Partnership sesuai tabel konversi resmi 2027.",
    },
    {
      question: `Siapa target peserta utama untuk ${flg.titleId}?`,
      answer: `Program level ${flg.level} ini dirancang untuk ${flg.target}, dengan fokus menjawab tantangan operasional dan kepatuhan di industri jasa keuangan.`,
    },
  ];
  const faqJsonLd = buildFaqJsonLd(flagshipFaqs);

  return (
    <div>
      <JsonLd data={[courseJsonLd, breadcrumbJsonLd, faqJsonLd]} nonce={nonce} />
      <section
        className="rti-fluid-hero py-12 text-white sm:py-16"
        style={{ background: `linear-gradient(135deg, #10243D 0%, ${accent} 100%)` }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="[&_a]:text-white/75 [&_span]:text-white">
            <Breadcrumbs items={[{ label: "Flagship", href: "/flagship" }, { label: flg.code }]} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--gold)] px-3 py-1 font-mono text-xs font-extrabold text-[#10243D]">
              {flg.code}
            </span>
            <LevelBadge level={flg.level} />
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {flg.durationLabel} · {flg.format}
            </span>
          </div>
          <h1 className="mt-4 max-w-4xl text-3xl font-bold text-white sm:text-4xl">{heading}</h1>
          <p className="mt-3 max-w-3xl text-base text-white/90">{flg.taglineId}</p>
          <p className="mt-4 text-xs text-white/75">
            <strong>Target Peserta:</strong> {flg.target}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Program Overview, Challenges & Regulatory Relevance */}
        <div className="mb-10 grid gap-6 lg:grid-cols-12">
          <div className="rti-card p-6 lg:col-span-7">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
              PROGRAM OVERVIEW &amp; BUSINESS CHALLENGES
            </span>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
              {flg.overview}
            </p>
            {flg.challenges.length > 0 && (
              <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
                  Tantangan Bisnis yang Dijawab
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {flg.challenges.map((ch, i) => (
                    <li key={i}>• {ch}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="rti-card flex flex-col justify-between p-6 lg:col-span-5">
            <div className="space-y-4">
              {extraMeta?.regulatoryRelevance && (
                <div>
                  <h2 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                    <ShieldCheck className="h-4 w-4" /> Relevansi Regulasi &amp; Standar
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {extraMeta.regulatoryRelevance}
                  </p>
                </div>
              )}

              {extraMeta?.learningCredit && (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-2.5 text-xs">
                  <span className="text-[var(--text-secondary)]">Setara Learning Credit (Annual Partnership):</span>{" "}
                  <strong className="font-mono text-[var(--royal)]">{extraMeta.learningCredit} kredit</strong>
                </div>
              )}

              {flg.programs.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Program Inti Terkait di Katalog 2027
                  </h2>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {flg.programs.map(({ program }) => (
                      <li key={program.code}>
                        <Link
                          href={`/program/${program.slug}`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2 transition hover:border-[var(--royal)]"
                        >
                          <span>
                            <span className="mr-1.5 font-mono font-bold text-[var(--royal)]">
                              {program.code}
                            </span>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {program.titleId}
                            </span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <CatalogDownloadLink label="Brosur Flagship 2027"
              href="/downloads/08_Flagship_Training_Brochure_2027.pdf"
              className="mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#A8843E]/50 bg-[#A8843E]/10 px-4 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Brosur Flagship 2027 (PDF)
            </CatalogDownloadLink>
          </div>
        </div>

        {/* 4-Stage Learning Journey */}
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
            <Layers className="h-4 w-4" /> Arsitektur Pembelajaran
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Learning Journey 4 Tahap
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {journey.map((step, idx) => (
              <div key={step.stage} className="rti-card p-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--navy)] text-xs font-extrabold text-[var(--gold)]">
                  0{idx + 1}
                </span>
                <p className="mt-3 text-xs font-extrabold uppercase tracking-wider text-[var(--royal)]">
                  {step.stage}
                </p>
                <h3 className="mt-1 font-sans text-sm font-bold text-[var(--text-primary)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Agenda & Deliverables */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="rti-card p-6 lg:col-span-7">
            <h2 className="font-sans text-lg font-bold text-[var(--text-primary)]">
              Agenda &amp; Struktur Modul
            </h2>
            <div className="mt-4 space-y-4">
              {agenda.map((a) => (
                <div
                  key={a.day}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/50 p-4"
                >
                  <span className="text-xs font-extrabold uppercase text-[var(--royal)]">{a.day}</span>
                  <h3 className="mt-1 font-sans text-sm font-bold text-[var(--text-primary)]">
                    {a.title}
                  </h3>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                    {a.topics.map((t, i) => (
                      <li key={i}>• {t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rti-card p-6">
              <h2 className="font-sans text-lg font-bold text-[var(--text-primary)]">
                Deliverable &amp; Indikator Dampak
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-[var(--text-primary)]">
                {flg.deliverables.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--teal)]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Indikator Dampak (Bukan Jaminan)
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {flg.impact.map((imp, i) => (
                    <li key={i}>• {imp}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Kualifikasi Trainer
                </h3>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{flg.trainerQual}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Opsi Investasi A / B / C */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Pilihan Opsi Investasi (A / B / C)
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {settings.pricing.disclaimerText}
          </p>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {/* Option A */}
            <div className="rti-card relative flex flex-col overflow-hidden p-6">
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[#1B4B8A]" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#1B4B8A] dark:text-[#93C5FD]">
                Opsi A · Core Flagship
              </span>
              <div className="mt-3 border-b border-[var(--border-subtle)] pb-4">
                <GatedPriceValue
                  price={projectPrice(basePrice, mode, settings.pricing)}
                  compact
                  contextLabel={`${flg.code} Opsi A`}
                  lockedLabel="Buka Estimasi Opsi A"
                  className="font-editorial text-2xl font-semibold text-[var(--text-primary)] tabular-nums"
                />
                <span className="mt-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  Estimasi awal · 1 batch (25–30 peserta)
                </span>
              </div>
              <p className="mt-4 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Pelaksanaan penuh 1 batch in-house ({flg.durationLabel}, 25–30 peserta), kustomisasi studi kasus, workbook, dan laporan evaluasi Level 1–2.
              </p>
              <div className="mt-6">
                <ProgramDetailActions
                  id={flg.id}
                  code={flg.code}
                  title={flg.titleId}
                  inhousePrice={projectPrice(basePrice, mode, settings.pricing)}
                  refType="flagship"
                  flagshipOption="A"
                />
              </div>
            </div>

            {/* Option B */}
            <div className="rti-card relative flex flex-col overflow-hidden border-[#A8843E] p-6 shadow-md">
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[#A8843E]" />
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--gold-ink)]">
                  Opsi B · + Implementasi
                </span>
                <span className="rounded bg-[#0B1F3A] px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#E2C78E]">
                  Direkomendasikan
                </span>
              </div>
              <div className="mt-3 border-b border-[var(--border-subtle)] pb-4">
                <GatedPriceValue
                  price={projectPrice(optionBPrice, mode, settings.pricing)}
                  compact
                  contextLabel={`${flg.code} Opsi B (+ ${flg.addonLabel})`}
                  lockedLabel="Buka Estimasi Opsi B"
                  className="font-editorial text-2xl font-semibold text-[var(--text-primary)] tabular-nums"
                />
                <span className="mt-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  Termasuk pendampingan implementasi unit
                </span>
              </div>
              <p className="mt-4 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Mencakup seluruh Opsi A ditambah <strong className="text-[var(--text-primary)]">{flg.addonLabel}</strong> untuk memastikan penerapan nyata di unit kerja.
              </p>
              <div className="mt-6">
                <ProgramDetailActions
                  id={flg.id}
                  code={flg.code}
                  title={flg.titleId}
                  inhousePrice={projectPrice(optionBPrice, mode, settings.pricing)}
                  refType="flagship"
                  flagshipOption="B"
                />
              </div>
            </div>

            {/* Option C */}
            <div className="rti-card relative flex flex-col overflow-hidden p-6">
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[#0F766E]" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                Opsi C · Rollout ({flg.rolloutBatches} Batch)
              </span>
              <div className="mt-3 border-b border-[var(--border-subtle)] pb-4">
                <GatedPriceValue
                  price={projectPrice(optionCCalc.grandTotal, mode, settings.pricing)}
                  compact
                  contextLabel={`${flg.code} Opsi C (${flg.rolloutBatches} Batch)`}
                  lockedLabel="Buka Estimasi Opsi C"
                  className="font-editorial text-2xl font-semibold text-[var(--text-primary)] tabular-nums"
                />
                <span className="mt-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  Termasuk potongan multi-batch otomatis
                </span>
              </div>
              <p className="mt-4 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Rollout serentak untuk {flg.rolloutBatches} batch lintas cabang/divisi dengan potongan multi-batch otomatis sesuai Pricing Matrix.
              </p>
              <div className="mt-6">
                <ProgramDetailActions
                  id={flg.id}
                  code={flg.code}
                  title={`${flg.titleId} (${flg.rolloutBatches} Batch)`}
                  inhousePrice={projectPrice(optionCCalc.grandTotal, mode, settings.pricing)}
                  refType="flagship"
                  flagshipOption="C"
                  minBatches={flg.rolloutBatches}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <SeoFaqSection
        eyebrow={`FAQ FLAGSHIP · ${flg.code}`}
        title={`Pertanyaan Umum tentang ${flg.titleId}`}
        items={flagshipFaqs}
        ctaHref="/tna?tab=rfq"
        ctaLabel="Ajukan Proposal Flagship (RFQ)"
      />
    </div>
  );
}
