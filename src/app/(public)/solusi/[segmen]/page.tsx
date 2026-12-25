import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { AlertCircle, ArrowRight, Award, CheckCircle2, Compass, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { checkSlugRedirectOrNotFound } from "@/lib/seo/redirect";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { mapProgramToCardDTO, publishProgramCard } from "@/lib/catalog/queries";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProgramCard } from "@/components/catalog/ProgramCard";
import { buildWhatsAppUrl } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segmen: string }>;
}): Promise<Metadata> {
  const { segmen } = await params;
  const seg = await prisma.segment.findFirst({ where: { slug: segmen, status: "PUBLISHED", deletedAt: null } });
  if (!seg) {
    return {
      title: "Segmen tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata({
    title: `Solusi Pelatihan Perbankan untuk ${seg.nameId}`,
    description: `${seg.summaryId} Fokus utama: ${seg.dominantNeeds}. Kurikulum in-house & Annual Learning Partnership terkurasi untuk ${seg.nameId}.`,
    canonicalPath: `/solusi/${seg.slug}`,
    keywords: [
      `pelatihan ${seg.nameId}`,
      `training ${seg.nameId}`,
      "in-house training perbankan",
      seg.dominantNeeds,
    ],
  });
}

export default async function SegmentSolutionPage({
  params,
}: {
  params: Promise<{ segmen: string }>;
}) {
  const { segmen } = await params;
  const [segment, allSegments, settings, requestHeaders] = await Promise.all([
    prisma.segment.findUnique({
      where: { slug: segmen, status: "PUBLISHED", deletedAt: null },
      include: {
        programs: {
          take: 12,
          include: {
            program: {
              include: {
                academy: { select: { code: true, slug: true, nameId: true, shortName: true, colorHex: true } },
                cluster: { select: { key: true, nameId: true } },
                  priceTier: { select: { key: true, tierName: true, days: true, inhousePrice: true, publicPrice: true, rangeLow: true, rangeHigh: true } },
                segments: { include: { segment: { select: { slug: true, nameId: true } } } },
                regulations: { include: { regulation: { select: { code: true, title: true } } } },
              },
            },
          },
        },
      },
    }),
    prisma.segment.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, nameId: true, status: true },
    }),
    getSiteSettings(),
    headers(),
  ]);

  if (!segment) {
    return await checkSlugRedirectOrNotFound(`/solusi/${segmen}`);
  }

  const copy = (segment.copyJson as {
    heroHeadline?: string;
    painPoints?: string[];
    recommendedPackage?: string;
    faqs?: Array<{ q: string; a: string }>;
  }) || {};

  const mode = await getPublicPriceMode(settings.pricing);
  const cards = segment.programs
    .filter((sp) => sp.program.status === "PUBLISHED")
    .map((sp) => publishProgramCard(mapProgramToCardDTO(sp.program), mode, settings.pricing));

  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    `Halo Tim ${settings.brand.name}, institusi kami berasal dari segmen ${segment.nameId} dan ingin berkonsultasi mengenai rekomendasi program 2027.`
  );

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const schemas: Array<Record<string, unknown>> = [
    buildBreadcrumbJsonLd(siteUrl, [
      { name: "Beranda", path: "/" },
      { name: `Solusi ${segment.nameId}`, path: `/solusi/${segment.slug}` },
    ]),
    buildServiceJsonLd({
      siteUrl,
      name: `Solusi Pelatihan Perbankan untuk ${segment.nameId}`,
      description: segment.summaryId,
      path: `/solusi/${segment.slug}`,
      serviceType: "Corporate Financial Services Training",
      providerName: settings.brand.name,
      catalogItems: cards.slice(0, 8).map((c) => `${c.code} — ${c.titleId}`),
    }),
  ];
  if (copy.faqs?.length) {
    schemas.push(
      buildFaqJsonLd(copy.faqs.map((f) => ({ question: f.q, answer: f.a })))
    );
  }

  return (
    <div>
      <JsonLd data={schemas} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Solusi per Industri" }, { label: segment.nameId }]} />
          <span className="inline-flex rounded-full bg-[var(--royal)]/12 px-3.5 py-1 text-xs font-bold text-[var(--royal)]">
            Segmen: {segment.nameId}
          </span>
          <h1 className="mt-3 max-w-4xl text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
            {copy.heroHeadline || `Solusi Pembelajaran untuk ${segment.nameId}`}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {segment.summaryId}
          </p>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Contoh Institusi:</strong> {segment.examplesText} ·{" "}
            <strong className="text-[var(--text-primary)]">Fokus Utama:</strong> {segment.dominantNeeds}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {segment.status === "DRAFT" && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[var(--gold)]/40 bg-[var(--gold)]/12 p-4 text-xs">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy)] dark:text-[var(--gold)]" />
            <div>
              <strong className="text-[var(--text-primary)]">
                Kurikulum khusus segmen ini sedang disiapkan
              </strong>
              <p className="mt-1 text-[var(--text-secondary)]">
                Program di bawah ini adalah program Katalog 2027 yang relevan untuk segmen ini. Untuk kurasi sesuai profil institusi Anda, hubungi tim RTI melalui{" "}
                <Link href="/kontak" className="font-semibold text-[var(--royal)] underline">
                  halaman kontak
                </Link>
                .
              </p>
            </div>
          </div>
        )}

        {/* Segment Switcher Tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {allSegments.map((s) => (
            <Link
              key={s.slug}
              href={`/solusi/${s.slug}`}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                s.slug === segment.slug
                  ? "bg-[#0B1F3A] text-white shadow-xs dark:bg-[#D4B474] dark:text-[#071528]"
                  : "border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              }`}
            >
              {s.nameId}
            </Link>
          ))}
        </div>

        {/* Challenges + Recommended Package */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rti-card relative overflow-hidden p-6 lg:col-span-7">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[#1B4B8A]" />
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#1B4B8A] dark:text-[#93C5FD]">
              ANALISIS KEBUTUHAN SEGMEN
            </span>
            <h2 className="mt-2 font-editorial text-xl font-semibold text-[var(--text-primary)]">
              Tantangan Khas &amp; Prioritas Kompetensi
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
              {(copy.painPoints ?? []).map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rti-card relative flex flex-col overflow-hidden border-[#0B1F3A]/20 p-6 lg:col-span-5 dark:border-[#D4B474]/35">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0B1F3A] via-[#A8843E] to-[#0B1F3A]"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
                <Award className="h-3.5 w-3.5" />
                Paket yang Disarankan
              </span>
              <span className="rounded bg-[#0B1F3A] px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#E2C78E]">
                Rekomendasi HRD
              </span>
            </div>

            <h3 className="mt-3 font-editorial text-xl font-semibold leading-snug text-[var(--text-primary)]">
              {copy.recommendedPackage || "Annual Learning Partnership / In-House Terkurasi"}
            </h3>

            <p className="mt-2.5 border-y border-[var(--border-subtle)] py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              Seluruh program dapat disesuaikan dengan profil risiko, kebijakan internal, dan studi kasus institusi Anda.
            </p>

            <div className="mt-auto grid w-full gap-2.5 pt-5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-5 text-[13px] font-semibold tracking-tight text-white shadow-xs transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528] dark:hover:bg-[#E2C78E]"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-[#E2C78E] dark:text-[#071528]" />
                <span>Konsultasi Segmen Ini via WhatsApp</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-80 transition-transform group-hover:translate-x-0.5" />
              </a>

              <Link
                href={`/program?segment=${segment.slug}`}
                className="inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#0F766E]/30 bg-[#0F766E]/[0.06] px-4 text-[13px] font-semibold tracking-tight text-[#0F766E] transition hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white dark:border-[#2DD4BF]/35 dark:bg-[#2DD4BF]/10 dark:text-[#5EEAD4] dark:hover:bg-[#0F766E] dark:hover:text-white"
              >
                <Compass className="h-4 w-4 shrink-0" />
                <span>Lihat Semua Program di Explorer</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Recommended Programs */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Program Rekomendasi untuk {segment.nameId} ({cards.length})
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((p) => (
              <ProgramCard key={p.id} program={p} />
            ))}
          </div>
        </div>

        {/* FAQ */}
        {copy.faqs && copy.faqs.length > 0 && (
          <div className="mt-12 rti-card p-6">
            <h2 className="font-sans text-lg font-bold text-[var(--text-primary)]">
              Pertanyaan yang Sering Diajukan
            </h2>
            <div className="mt-4 space-y-4">
              {copy.faqs.map((faq, idx) => (
                <div key={idx} className="border-b border-[var(--border-subtle)] pb-4 last:border-b-0 last:pb-0">
                  <h3 className="font-sans text-sm font-bold text-[var(--text-primary)]">{faq.q}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
