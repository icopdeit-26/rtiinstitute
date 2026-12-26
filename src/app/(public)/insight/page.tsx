import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Compass, FileText, Radar, Sparkles } from "lucide-react";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { findReviewer } from "@/data/experts";
import {
  INSIGHT_ARTICLES_2027,
  INSIGHT_PILLARS,
  type InsightPillarKey,
} from "@/data/insights-2027";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo/structured-data";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilter = typeof sp.pillar === "string" && sp.pillar.trim().length > 0;
  return buildPageMetadata({
    title: "Insight Perbankan: TNA, Regulasi, dan SDM Bank",
    description:
      "Kumpulan panduan praktis untuk HRD, L&D & Corporate University bank: menyusun TNA, Annual Training Plan, memilih vendor training, evaluasi Kirkpatrick, GRC, Audit, Cyber & ESG.",
    canonicalPath: "/insight",
    noIndex: hasFilter,
    keywords: [
      "artikel pelatihan perbankan",
      "panduan HRD bank",
      "training needs analysis bank",
      "annual training plan perbankan",
      "resource center L&D bank",
    ],
  });
}

export default async function InsightCenterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, settings, requestHeaders] = await Promise.all([
    searchParams,
    getSiteSettings(),
    headers(),
  ]);
  const activePillar =
    typeof sp.pillar === "string" &&
    INSIGHT_PILLARS.some((p) => p.key === sp.pillar)
      ? (sp.pillar as InsightPillarKey)
      : null;

  const published = INSIGHT_ARTICLES_2027.filter((a) => a.status === "PUBLISHED");
  const filtered = activePillar ? published.filter((a) => a.pillar === activePillar) : published;

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const schemas = [
    buildBreadcrumbJsonLd(siteUrl, [
      { name: "Beranda", path: "/" },
      { name: "Insight & Resource Center", path: "/insight" },
    ]),
    buildItemListJsonLd({
      siteUrl,
      name: "Insight & Resource Center HRD Perbankan RTI Institute",
      description: "Panduan praktis pengembangan SDM, GRC, kredit, audit, dan digital perbankan.",
      path: "/insight",
      items: published.map((a) => ({
        name: a.title,
        url: `/insight/${a.slug}`,
        description: a.summary,
      })),
    }),
  ];

  return (
    <div>
      <JsonLd data={schemas} nonce={nonce} />

      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Insight & Resource Center" }]} />
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
                <BookOpen className="h-3.5 w-3.5" /> Banking L&amp;D Knowledge &amp; Resource Center
              </span>
              <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
                Insight &amp; Panduan Praktis Pengembangan SDM Perbankan
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Referensi substantif bagi Head of Human Capital, L&amp;D Manager, dan User Division
                bank: mulai dari penyusunan TNA, optimalisasi anggaran, hingga kesiapan regulasi
                OJK/BI dan evaluasi efektivitas pelatihan.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/regulasi"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                <Radar className="h-4 w-4 text-[var(--gold-ink)]" />
                Radar Regulasi 2027
              </Link>
              <Link
                href="/hrd-planner"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                <Compass className="h-4 w-4" />
                HRD Training Planner
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Pillar Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/insight"
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              !activePillar
                ? "bg-[#0B1F3A] text-white dark:bg-[#D4B474] dark:text-[#071528]"
                : "border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            Semua Topik ({published.length})
          </Link>
          {INSIGHT_PILLARS.map((pillar) => {
            const count = published.filter((a) => a.pillar === pillar.key).length;
            const active = activePillar === pillar.key;
            return (
              <Link
                key={pillar.key}
                href={`/insight?pillar=${pillar.key}`}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#0B1F3A] text-white dark:bg-[#D4B474] dark:text-[#071528]"
                    : "border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {pillar.label} ({count})
              </Link>
            );
          })}
        </div>

        {/* Articles Grid */}
        <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <article key={article.slug} className="rti-card rti-card-hover flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="rounded bg-[#0B1F3A]/8 px-2.5 py-0.5 font-bold text-[#1B4B8A] dark:bg-white/10 dark:text-[#E2C78E]">
                    {article.pillarLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                    <Clock className="h-3 w-3" /> {article.readingMinutes} mnt
                  </span>
                </div>

                <h2 className="mt-3 font-sans text-base font-bold leading-snug text-[var(--text-primary)]">
                  <Link href={`/insight/${article.slug}`} className="hover:text-[var(--royal)]">
                    {article.title}
                  </Link>
                </h2>

                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {article.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs">
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Ditinjau {findReviewer(article.reviewedBy)?.name ?? article.reviewer}
                </span>
                <Link
                  href={`/insight/${article.slug}`}
                  className="inline-flex items-center gap-1 font-bold text-[var(--royal)] hover:underline"
                >
                  Baca Panduan <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Resource Toolkit Strip */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Link href="/dokumen" className="rti-card rti-card-hover p-5">
            <FileText className="h-5 w-5 text-[#1B4B8A]" />
            <h3 className="mt-2.5 text-sm font-bold text-[var(--text-primary)]">
              Template TNA &amp; RFQ Resmi (DOCX / PDF)
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Unduh formulir TNA 2027, template RFQ, dan Master Workbook Katalog untuk rapat Divisi SDM.
            </p>
          </Link>
          <Link href="/pathway" className="rti-card rti-card-hover p-5">
            <Sparkles className="h-5 w-5 text-[var(--gold-ink)]" />
            <h3 className="mt-2.5 text-sm font-bold text-[var(--text-primary)]">
              Matriks Kompetensi 13 Fungsi × 4 Level
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Rujukan pemetaan IDP pegawai bank dan 15 Learning Pathway spesialis perbankan.
            </p>
          </Link>
          <Link href="/trainer" className="rti-card rti-card-hover p-5">
            <BookOpen className="h-5 w-5 text-[#0F766E]" />
            <h3 className="mt-2.5 text-sm font-bold text-[var(--text-primary)]">
              Standar Kualifikasi Associate Trainer
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Tinjau standar fasilitator praktisi perbankan RTI Institute dan ajukan permintaan CV trainer.
            </p>
          </Link>
        </div>

        <ContextualLeadCta
          eyebrow="DARI INSIGHT KE IMPLEMENTASI"
          title="Butuh Pendampingan Menyusun TNA atau Program In-House untuk Tim Anda?"
          description="Diskusikan kebutuhan kompetensi unit kerja Anda bersama tim konsultan RTI Institute atau susun rancangan awal di HRD Training Planner."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, saya membaca panduan di Insight Center dan ingin berkonsultasi mengenai pelatihan SDM bank kami.`}
          primaryHref="/hrd-planner"
          primaryLabel="Buka HRD Training Planner"
          secondaryHref="/tna?tab=rfq"
          secondaryLabel="Ajukan Proposal (RFQ)"
        />
      </section>
    </div>
  );
}
