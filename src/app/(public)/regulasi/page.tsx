import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, BarChart3, BookOpenCheck, Download, Flame, Radar, ShieldAlert, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { RegulatoryReferenceFilter } from "@/components/catalog/RegulatoryRadarClient";
import { TrainingRequirementBadge } from "@/components/catalog/TrainingRequirementBadge";
import { SectoralBudgetCalculator } from "@/components/catalog/SectoralBudgetCalculator";
import {
  ANNUAL_TRAINING_MATRIX,
  ANTI_FRAUD_FOUR_PILLARS,
  BI_REGULATORY_TRAINING_SUMMARY,
  CYBER_SCENARIO_EXERCISES,
  CYBERSECURITY_PRACTICE_FREQUENCIES,
  REGULATORY_SUPPORTING_THEMES,
  SECTORAL_TRAINING_BUDGET_MANDATES,
  TRAINING_OBLIGATION_CATEGORIES,
} from "@/lib/catalog/mandatory-training";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo/structured-data";
import {
  BUSINESS_DYNAMICS_2027,
  INDUSTRY_INDICATORS_DETAILED,
  INDUSTRY_INDICATORS_NATIONAL,
  REGULATORY_RADAR_2027,
  RESEARCH_SOURCES_2027,
} from "@/data/catalog-reference-2027";

export const metadata: Metadata = buildPageMetadata({
  title: "Referensi Regulasi OJK/BI, Radar 2027 & Dinamika Bisnis Perbankan",
  description:
    "Rujukan resmi 2026–2027 untuk perencanaan pelatihan & RBB bank: indikator OJK/BI/BPS, 6 dinamika bisnis, Radar Regulasi 2027 (POJK 17/2026, CRMS, ICOFR, UU PDP), dan 8 Hot Topics.",
  canonicalPath: "/regulasi",
  keywords: [
    "regulasi OJK perbankan 2027",
    "POJK 17 2026 RBB",
    "radar regulasi perbankan",
    "pelatihan kepatuhan OJK BI",
    "CRMS ICOFR UU PDP bank",
  ],
});

export default async function RegulatoryReferencePage() {
  const [regulations, hotTopics, programs, flagships, settings, requestHeaders] = await Promise.all([
    prisma.regulation.findMany({
      where: { deletedAt: null },
      orderBy: [{ category: "asc" }, { code: "asc" }],
      include: { _count: { select: { programs: true } } },
    }),
    prisma.hotTopic.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { no: "asc" },
      include: { _count: { select: { programs: true } } },
    }),
    prisma.program.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true, titleId: true },
    }),
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true },
    }),
    getSiteSettings(),
    headers(),
  ]);

  const progByCode = new Map(programs.map((p) => [p.code, p]));
  const progSlugByCode = new Map(programs.map((p) => [p.code, p.slug]));
  const flgSlugByCode = new Map(flagships.map((f) => [f.code, f.slug]));
  const annualMandatoryRows = ANNUAL_TRAINING_MATRIX.filter((row) => row.category === "annual");
  const annualSupportingRows = ANNUAL_TRAINING_MATRIX.filter((row) => row.category === "supporting");
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Regulasi & Topik 2027", path: "/regulasi" },
  ]);
  const itemListJsonLd = buildItemListJsonLd({
    siteUrl,
    name: "8 Prioritas Strategis & Hot Topics Perbankan 2027",
    description: "Agenda kepatuhan OJK, Bank Indonesia, dan transformasi bisnis perbankan 2027.",
    path: "/regulasi",
    items: hotTopics.map((ht) => ({
      name: `Topik 0${ht.no}: ${ht.titleId}`,
      url: `/topik/${ht.slug}`,
      description: ht.whyNowId,
    })),
  });

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, itemListJsonLd]} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Referensi Regulasi & Dinamika Bisnis 2027" }]} />
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
                <Radar className="h-3.5 w-3.5" /> Status Data Per 21 November 2026
              </span>
              <h1 className="mt-3 max-w-4xl text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
                Referensi Regulasi, Radar 2027 &amp; Dinamika Bisnis Perbankan
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Daftar rujukan resmi 2026–2027 dari OJK, Bank Indonesia, BPS, dan IAI sebagai
                landasan penyusunan rencana pembelajaran, TNA, dan RBB 2028 bank Anda.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href="/downloads/11_Referensi_Regulasi_Dinamika_Bisnis_2027.pdf"
                download
                className="inline-flex items-center gap-2 rounded-lg border border-[#A8843E]/50 bg-[#A8843E]/10 px-4 py-2.5 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
              >
                <Download className="h-4 w-4" />
                Unduh PDF Referensi Regulasi
              </a>
              <Link
                href="/kalender"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                Lihat Kalender 2027
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        {/* A. National Banking Industry Indicators */}
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
            <BarChart3 className="h-4 w-4" /> Industry Outlook 2027
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            A. Indikator Industri Perbankan Nasional &amp; Ekosistem Digital
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRY_INDICATORS_NATIONAL.map((ind) => (
              <div key={ind.indicator} className="rti-card p-5">
                <p className="font-editorial text-3xl font-semibold text-[#0B1F3A] dark:text-[#E2C78E] tabular-nums">
                  {ind.value}
                </p>
                <p className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">
                  {ind.indicator}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{ind.period}</p>
              </div>
            ))}
          </div>

          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-6 rti-card overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="px-4 py-3 font-bold">Kinerja Perbankan, Struktur Kredit, Ekonomi &amp; Ekosistem Digital</th>
                  <th className="px-4 py-3 text-right font-bold">Nilai</th>
                  <th className="px-4 py-3 font-bold">Periode / Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {INDUSTRY_INDICATORS_DETAILED.map((row) => (
                  <tr key={row.indicator} className="hover:bg-[var(--surface)]/60">
                    <td className="px-4 py-2.5 font-semibold text-[var(--text-primary)]">
                      {row.indicator}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[var(--royal)] dark:text-[#E2C78E]">
                      {row.value}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--text-secondary)]">{row.period}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* B. 6 Business Dynamics 2027 */}
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            B. 6 Dinamika Bisnis 2027 &amp; Implikasi Kompetensi
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {BUSINESS_DYNAMICS_2027.map((d) => {
              const flgSlug = flgSlugByCode.get(d.flagshipCode);
              return (
                <article key={d.no} className="rti-card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-7 w-9 items-center justify-center rounded bg-[#0B1F3A] font-mono text-xs font-bold text-[#E2C78E]">
                        {d.no}
                      </span>
                      <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--royal)]">
                        {d.academies.join(" · ")}
                      </span>
                    </div>
                    <h3 className="mt-3 font-sans text-base font-bold text-[var(--text-primary)]">
                      {d.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {d.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                    <div>
                      <span className="font-bold text-[var(--text-primary)]">{d.implicationTitle}:</span>{" "}
                      <span className="text-[var(--text-secondary)]">{d.implicationScope}</span>
                    </div>
                    {flgSlug && (
                      <Link
                        href={`/flagship/${flgSlug}`}
                        className="shrink-0 font-mono text-[11px] font-bold text-[var(--gold-ink)] hover:underline"
                      >
                        {d.flagshipCode} →
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Pelatihan Wajib Tahunan & Program Tahunan OJK / BI */}
        <div id="pelatihan-tahunan" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                <ShieldCheck className="h-4 w-4" /> Matriks Kepatuhan Pelatihan Tahunan OJK &amp; BI
              </div>
              <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                Kewajiban Pelatihan Tahunan &amp; Program Tahunan (OJK &amp; BI)
              </h2>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                Pemetaan kewajiban pelatihan dan pengembangan kompetensi OJK &amp; Bank Indonesia
                ke program katalog RTI Institute dengan pembedaan 3 kategori kewajiban agar
                perencanaan HRD/L&amp;D memiliki landasan hukum yang presisi.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/program?mandatory=annual"
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-800 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-900"
              >
                Filter Wajib Tahunan
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/program?mandatory=supporting"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-200"
              >
                Filter Mendukung Program Tahunan
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/program?mandatory=bi"
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-800 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-900"
              >
                Filter Ketentuan BI
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="my-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-5">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Checklist Training Regulasi 2027 untuk HRD</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Unduh matriks kerja CSV yang dapat dibuka di Excel. Kategori, cakupan dan tautan sumber mengikuti pemetaan di halaman ini; lengkapi PIC, peserta, jadwal dan bukti pelaksanaan. Validasi kewajiban, frekuensi dan perubahan regulasi bersama Compliance sebelum menetapkan rencana tahunan.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="/api/resources/annual-training-checklist" download className="inline-flex min-h-11 items-center rounded-full bg-[#0B1F3A] px-4 text-sm font-bold text-white dark:bg-[#D4B474] dark:text-[#071528]">Unduh checklist CSV</a>
              <a href="/kontak#quick-inquiry" className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-strong)] px-4 text-sm font-semibold text-[var(--text-primary)]">Diskusikan rencana training</a>
            </div>
          </div>
          {/* Kerangka 3 Kategori Kewajiban (A, B, C) */}
          <div className="grid gap-4 md:grid-cols-3">
            {TRAINING_OBLIGATION_CATEGORIES.map((cat) => (
              <div key={cat.code} className="rti-card p-5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0B1F3A] font-mono text-xs font-bold text-[#E2C78E]">
                    {cat.code}
                  </span>
                  <div>
                    <h3 className="font-sans text-sm font-extrabold text-[var(--text-primary)]">
                      Kategori {cat.code} — {cat.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-[var(--gold-ink)]">{cat.subtitle}</p>
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>

          {/* 1. Pelatihan wajib minimal sekali setahun & pemeliharaan kompetensi tahunan */}
          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="rti-card overflow-x-auto">
            <div className="border-b border-[var(--border-subtle)] bg-rose-950/5 px-4 py-3 dark:bg-rose-900/20">
              <h3 className="font-sans text-sm font-extrabold text-[var(--text-primary)]">
                1. Kategori A — Pelatihan Wajib Tahunan &amp; Pemeliharaan Kompetensi Tahunan (OJK)
              </h3>
            </div>
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="w-24 px-4 py-3 font-bold">Regulator</th>
                  <th className="w-48 px-4 py-3 font-bold">Topik</th>
                  <th className="px-4 py-3 font-bold">Lembaga &amp; Peserta</th>
                  <th className="w-80 px-4 py-3 font-bold">Padanan Katalog RTI &amp; Rujukan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {annualMandatoryRows.map((row) => {
                  const compProg = row.complementaryCode
                    ? progByCode.get(row.complementaryCode)
                    : undefined;
                  return (
                    <tr key={row.topic} className="align-top hover:bg-[var(--surface)]/60">
                      <td className="px-4 py-3 font-mono font-bold text-[var(--royal)] dark:text-[#E2C78E]">
                        {row.regulator}
                      </td>
                      <td className="px-4 py-3 font-bold text-[var(--text-primary)]">
                        <div>{row.topic}</div>
                        <div className="mt-2">
                          <TrainingRequirementBadge requirement="annual" label={row.tagLabel} />
                        </div>
                      </td>
                      <td className="px-4 py-3 leading-relaxed text-[var(--text-secondary)]">
                        <p>{row.scope}</p>
                        {row.additionalNote && (
                          <p className="mt-2 rounded-md bg-[var(--surface)] p-2 text-[11.5px]">
                            {row.additionalNote.text}
                            {row.additionalNote.references.length > 0 && " "}
                            {row.additionalNote.references.map((ref) => (
                              <a
                                key={ref.url}
                                href={ref.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-6 items-center font-semibold text-[var(--royal)] underline underline-offset-2 dark:text-[#E2C78E]"
                              >
                                {ref.label}
                              </a>
                            ))}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 space-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          {row.programCodes.map((code) => {
                            const p = progByCode.get(code);
                            if (!p) return null;
                            return (
                              <Link
                                key={code}
                                href={`/program/${p.slug}`}
                                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--royal)] transition hover:border-[var(--royal)]"
                              >
                                <span className="font-mono text-[10.5px] font-bold">{p.code}</span>
                                <span>{p.titleId}</span>
                              </Link>
                            );
                          })}
                        </div>
                        {row.relatedCodes && row.relatedCodes.length > 0 && (
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            Modul pendalaman:{" "}
                            {row.relatedCodes.map((code, idx) => {
                              const p = progByCode.get(code);
                              if (!p) return null;
                              return (
                                <span key={code}>
                                  {idx > 0 && " · "}
                                  <Link
                                    href={`/program/${p.slug}`}
                                    className="font-semibold text-[var(--royal)] hover:underline dark:text-[#E2C78E]"
                                  >
                                    {p.code}
                                  </Link>
                                </span>
                              );
                            })}
                          </p>
                        )}
                        {compProg && (
                          <p className="text-[11.5px] text-[var(--text-secondary)]">
                            Pelengkap:{" "}
                            <Link
                              href={`/program/${compProg.slug}`}
                              className="font-semibold text-[var(--royal)] hover:underline dark:text-[#E2C78E]"
                            >
                              {compProg.code} · {compProg.titleId}
                            </Link>{" "}
                            ({row.complementaryNote})
                          </p>
                        )}
                        <div className="flex flex-wrap gap-x-2 gap-y-1">
                          {row.references.map((ref) => (
                            <a
                              key={ref.url}
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-6 items-center font-semibold text-[var(--gold-ink)] underline underline-offset-2 hover:text-[#0B1F3A] dark:text-[#E2C78E]"
                            >
                              {ref.label}
                            </a>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 2. Program tahunan yang dapat didukung dengan pelatihan */}
          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="rti-card overflow-x-auto">
            <div className="border-b border-[var(--border-subtle)] bg-amber-50/70 px-4 py-3 dark:bg-amber-900/15">
              <h3 className="font-sans text-sm font-extrabold text-[var(--text-primary)]">
                2. Program Tahunan &amp; Pengujian yang Dapat Didukung dengan Pelatihan
              </h3>
            </div>
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="w-24 px-4 py-3 font-bold">Regulator</th>
                  <th className="w-48 px-4 py-3 font-bold">Program</th>
                  <th className="px-4 py-3 font-bold">Kewajiban &amp; Cakupan</th>
                  <th className="w-80 px-4 py-3 font-bold">Padanan Katalog RTI &amp; Rujukan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {annualSupportingRows.map((row) => (
                  <tr key={row.topic} className="align-top hover:bg-[var(--surface)]/60">
                    <td className="px-4 py-3 font-mono font-bold text-[var(--royal)] dark:text-[#E2C78E]">
                      {row.regulator}
                    </td>
                    <td className="px-4 py-3 font-bold text-[var(--text-primary)]">
                      <div>{row.topic}</div>
                      <div className="mt-2">
                        <TrainingRequirementBadge requirement="supporting" label={row.tagLabel} />
                      </div>
                    </td>
                    <td className="px-4 py-3 leading-relaxed text-[var(--text-secondary)]">
                      <p>{row.scope}</p>
                      {row.additionalNote && (
                        <p className="mt-2 rounded-md bg-[var(--surface)] p-2 text-[11.5px]">
                          {row.additionalNote.text}
                          {row.additionalNote.references.length > 0 && " "}
                          {row.additionalNote.references.map((ref) => (
                            <a
                              key={ref.url}
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-6 items-center font-semibold text-[var(--royal)] underline underline-offset-2 dark:text-[#E2C78E]"
                            >
                              {ref.label}
                            </a>
                          ))}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {row.programCodes.map((code) => {
                          const p = progByCode.get(code);
                          if (!p) return null;
                          return (
                            <Link
                              key={code}
                              href={`/program/${p.slug}`}
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--royal)] transition hover:border-[var(--royal)]"
                            >
                              <span className="font-mono text-[10.5px] font-bold">{p.code}</span>
                              <span>{p.titleId}</span>
                            </Link>
                          );
                        })}
                      </div>
                      {row.relatedCodes && row.relatedCodes.length > 0 && (
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          Modul lanjutan / simulasi:{" "}
                          {row.relatedCodes.map((code, idx) => {
                            const p = progByCode.get(code);
                            if (!p) return null;
                            return (
                              <span key={code}>
                                {idx > 0 && " · "}
                                <Link
                                  href={`/program/${p.slug}`}
                                  className="font-semibold text-[var(--royal)] hover:underline dark:text-[#E2C78E]"
                                >
                                  {p.code}
                                </Link>
                              </span>
                            );
                          })}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {row.references.map((ref, idx) => (
                          <span key={ref.url} className="inline-flex items-center gap-2">
                            {idx > 0 && <span className="text-slate-400">&middot;</span>}
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-6 items-center font-semibold text-[var(--gold-ink)] underline underline-offset-2 hover:text-[#0B1F3A] dark:text-[#E2C78E]"
                            >
                              {ref.label}
                            </a>
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 2a. Kerangka 4 Pilar Strategi Anti-Fraud + Cybersecurity & Skenario Pengujian */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rti-card p-5">
              <h3 className="font-sans text-sm font-extrabold text-[var(--text-primary)]">
                Kerangka Kurikulum 4 Pilar Strategi Anti-Fraud (POJK 12/2024)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Dapat dijadikan struktur utama edukasi dan pengembangan kompetensi anti-fraud bagi
                pihak internal (Direksi, manajemen, pegawai) maupun sosialisasi eksternal.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {ANTI_FRAUD_FOUR_PILLARS.map((pillar) => (
                  <div
                    key={pillar.no}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-7 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[11px] font-bold text-[#E2C78E]">
                        {pillar.no}
                      </span>
                      <span className="text-xs font-extrabold text-[var(--text-primary)]">
                        {pillar.title}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5">
                <h4 className="font-sans text-xs font-extrabold text-[var(--text-primary)]">
                  Rekomendasi Praktik Frekuensi Cybersecurity (SEOJK 29/2022)
                </h4>
                <ul className="mt-2 divide-y divide-[var(--border-subtle)] text-[11.5px]">
                  {CYBERSECURITY_PRACTICE_FREQUENCIES.map((item) => (
                    <li
                      key={item.program}
                      className="flex items-center justify-between gap-3 py-1.5"
                    >
                      <span className="text-[var(--text-primary)]">{item.program}</span>
                      <span className="shrink-0 font-mono font-bold text-[var(--royal)] dark:text-[#E2C78E]">
                        {item.recommendedFrequency}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  Catatan: SEOJK 29/SEOJK.03/2022 final tidak menetapkan angka minimum pelatihan 2
                  kali setahun; frekuensi di atas merupakan rekomendasi praktik pengelolaan risiko.
                </p>
              </div>
            </div>

            <div className="rti-card p-5">
              <h3 className="font-sans text-sm font-extrabold text-[var(--text-primary)]">
                Pengujian Keamanan Siber Berbasis Skenario &amp; Tabletop Exercise (POJK 11/2022)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                POJK 11/POJK.03/2022 menetapkan pengujian keamanan siber berdasarkan skenario
                minimal 1 kali dalam 1 tahun (bersama SEOJK 29/2022, PBI 2/2024, dan PADG 24/2024).
              </p>
              <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-4 overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-[#0B1F3A] text-white">
                    <tr>
                      <th className="px-3.5 py-2.5 font-bold">Bentuk Latihan / Simulasi</th>
                      <th className="px-3.5 py-2.5 font-bold">Target Peserta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {CYBER_SCENARIO_EXERCISES.map((ex) => (
                      <tr key={ex.program} className="hover:bg-[var(--surface)]/60">
                        <td className="px-3.5 py-2.5 font-semibold text-[var(--text-primary)]">
                          {ex.program}
                        </td>
                        <td className="px-3.5 py-2.5 text-[var(--text-secondary)]">{ex.target}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 rounded-lg border border-amber-300/60 bg-amber-50/70 p-3 text-[11.5px] leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                <strong>Catatan Penting:</strong> Pelatihan kelas saja belum tentu memenuhi
                kewajiban pengujian keamanan siber. Kegiatan perlu dirancang sebagai pengujian
                berbasis skenario lengkap dengan dokumentasi, evaluasi, dan tindak lanjut.
              </p>
            </div>
          </div>

          {/* 3. Ketentuan Pelatihan & Kompetensi Bank Indonesia */}
          <div id="ketentuan-bi" role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="scroll-mt-24 rti-card overflow-x-auto">
            <div className="border-b border-[var(--border-subtle)] bg-indigo-950/5 px-4 py-3 dark:bg-indigo-900/20">
              <h3 className="font-sans text-sm font-extrabold text-[var(--text-primary)]">
                3. Kategori B — Ringkasan Ketentuan Pelatihan &amp; Kompetensi Bank Indonesia (Sistem Pembayaran, KKS &amp; PUVA)
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Relevan bagi penyelenggara sistem pembayaran, peserta BI-FAST &amp; BI-RTGS, PJP,
                pelaku pasar uang/valuta asing (PUVA), dan penyelenggara KUPVA bukan bank.
              </p>
            </div>
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="w-12 px-4 py-3 font-bold">No</th>
                  <th className="w-52 px-4 py-3 font-bold">Program / Topik</th>
                  <th className="w-52 px-4 py-3 font-bold">Dasar Regulasi BI</th>
                  <th className="px-4 py-3 font-bold">Ketentuan &amp; Catatan</th>
                  <th className="w-60 px-4 py-3 font-bold">Padanan Katalog RTI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {BI_REGULATORY_TRAINING_SUMMARY.map((item) => (
                  <tr key={item.no} className="align-top hover:bg-[var(--surface)]/60">
                    <td className="px-4 py-3 font-mono font-bold text-[var(--gold-ink)]">
                      {String(item.no).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3 font-bold text-[var(--text-primary)]">
                      {item.program}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                      <div>{item.regulation}</div>
                      {item.references.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1">
                          {item.references.map((ref) => (
                            <a
                              key={ref.url}
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-6 items-center text-xs font-semibold text-[var(--gold-ink)] underline underline-offset-2 dark:text-[#E2C78E]"
                            >
                              {ref.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 leading-relaxed text-[var(--text-secondary)]">
                      <p>{item.provision}</p>
                      {item.note && (
                        <p className="mt-1.5 rounded bg-[var(--surface)] px-2.5 py-1.5 text-[11px]">
                          {item.note}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {item.programCodes.map((code) => {
                          const p = progByCode.get(code);
                          if (!p) return null;
                          return (
                            <Link
                              key={code}
                              href={`/program/${p.slug}`}
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--royal)] transition hover:border-[var(--royal)]"
                            >
                              <span className="font-mono text-[10.5px] font-bold">{p.code}</span>
                              <span>{p.titleId}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4. Program Pendukung Pemenuhan Regulasi (Kategori C) */}
          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="rti-card overflow-x-auto">
            <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3">
              <h3 className="font-sans text-sm font-extrabold text-[var(--text-primary)]">
                4. Kategori C — 15 Tema Pendukung Pemenuhan Regulasi (Usulan Kalender Tahunan)
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Pemetaan tema pelatihan terhadap kewajiban substantif lembaga. Tidak seluruh
                regulasi di bawah ini secara eksplisit mewajibkan pelatihan berfrekuensi 1 kali
                setahun; frekuensi tahunan merupakan usulan kalender pengembangan kompetensi.
              </p>
            </div>
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="w-12 px-4 py-2.5 font-bold">No</th>
                  <th className="px-4 py-2.5 font-bold">Tema Pelatihan</th>
                  <th className="px-4 py-2.5 font-bold">Landasan Regulasi Utama</th>
                  <th className="w-36 px-4 py-2.5 font-bold">Usulan Siklus</th>
                  <th className="w-60 px-4 py-2.5 font-bold">Padanan Katalog RTI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {REGULATORY_SUPPORTING_THEMES.map((item) => (
                  <tr key={item.no} className="align-top hover:bg-[var(--surface)]/60">
                    <td className="px-4 py-2.5 font-mono font-bold text-[var(--gold-ink)]">
                      {String(item.no).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-2.5 font-bold text-[var(--text-primary)]">
                      {item.theme}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--text-secondary)]">{item.regulation}</td>
                    <td className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                      {item.recommendedFrequency}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {item.programCodes.map((code) => {
                          const p = progByCode.get(code);
                          if (!p) return null;
                          return (
                            <Link
                              key={code}
                              href={`/program/${p.slug}`}
                              className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--royal)] transition hover:border-[var(--royal)]"
                            >
                              <span className="font-mono font-bold">{p.code}</span>
                              <span>{p.titleId}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 5. Kewajiban Minimum Anggaran Pengembangan SDM Bank & LJK */}
          <div id="anggaran-sdm" className="scroll-mt-24 rti-card p-5 sm:p-6">
            <h3 className="font-sans text-base font-extrabold text-[var(--text-primary)]">
              5. Kewajiban Minimum Anggaran Pendidikan &amp; Pelatihan Bank dan LJK (OJK)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Ketentuan sektoral OJK mengenai porsi minimum dana pengembangan kualitas SDM sebagai
              acuan perencanaan anggaran pelatihan tahunan HRD &amp; Corporate University.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SECTORAL_TRAINING_BUDGET_MANDATES.map((item) => (
                <div
                  key={item.sector}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4"
                >
                  <div>
                    <p className="font-editorial text-3xl font-bold text-[#0B1F3A] dark:text-[#E2C78E] tabular-nums">
                      {item.percentage}
                    </p>
                    <p className="mt-1.5 text-xs font-bold text-[var(--text-primary)]">
                      {item.sector}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                      Basis: {item.basis}
                    </p>
                    {item.note && (
                      <p className="mt-1.5 text-[11px] italic text-[var(--text-secondary)]">
                        {item.note}
                      </p>
                    )}
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-6 items-center text-xs font-bold text-[var(--gold-ink)] underline underline-offset-2 hover:text-[#0B1F3A] dark:text-[#E2C78E]"
                  >
                    {item.regulation}
                  </a>
                </div>
              ))}
            </div>
            <SectoralBudgetCalculator />
            <p className="mt-4 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Catatan Validasi:</strong> Pemetaan
              kewajiban pelatihan dan anggaran SDM ini merupakan hasil penelusuran per 24 November
              2026 dan bukan inventaris lengkap seluruh regulasi sektoral. Sebelum digunakan dalam
              perencanaan atau proposal resmi, masing-masing kewajiban perlu divalidasi kembali
              terhadap status regulasi terkini, jenis izin usaha klien, dan ketentuan pelaksanaannya.
            </p>
          </div>
        </div>

        {/* C. Radar Regulasi 2027 */}
        <div id="radar" className="scroll-mt-24">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--gold-ink)]">
            <ShieldAlert className="h-4 w-4" /> Perkembangan Terbaru s.d. November 2026
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            C. Radar Regulasi &amp; Topik Baru 2027 (8 Ketentuan Prioritas)
          </h2>
          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-4 overflow-x-auto rti-card">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="w-56 px-4 py-3 font-bold">Perkembangan / Ketentuan</th>
                  <th className="w-32 px-4 py-3 font-bold">Tanggal</th>
                  <th className="px-4 py-3 font-bold">Implikasi bagi Bank</th>
                  <th className="w-60 px-4 py-3 font-bold">Program Terkait</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {REGULATORY_RADAR_2027.map((item) => {
                  const slug = item.programCode ? progSlugByCode.get(item.programCode) : undefined;
                  return (
                    <tr key={item.title} className="align-top hover:bg-[var(--surface)]/60">
                      <td className="px-4 py-3 font-bold text-[var(--text-primary)]">
                        {item.title}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[var(--gold-ink)]">
                        {item.date}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{item.implication}</td>
                      <td className="px-4 py-3">
                        {slug && item.programCode ? (
                          <Link
                            href={`/program/${slug}`}
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--royal)] transition hover:border-[var(--royal)]"
                          >
                            <span className="font-mono text-[10.5px] font-bold">{item.programCode}</span>
                            <span>{item.programTitle}</span>
                          </Link>
                        ) : (
                          <span className="font-semibold text-[var(--text-primary)]">
                            {item.programTitle}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* D. 8 Hot Topics 2027 */}
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
            <Flame className="h-4 w-4 text-[var(--gold-ink)]" /> Future-Ready Banking 2027
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            D. 8 Prioritas Strategis &amp; Hot Topics 2027 (79 Program Prioritas)
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {hotTopics.map((ht) => (
              <Link
                key={ht.slug}
                href={`/topik/${ht.slug}`}
                className="group rti-card rti-card-hover flex flex-col justify-between p-5"
              >
                <div>
                  <span className="inline-flex rounded bg-[#0B1F3A] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E2C78E]">
                    TOPIK 0{ht.no}
                  </span>
                  <h3 className="mt-3 font-sans text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--royal)]">
                    {ht.titleId}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {ht.whyNowId}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--royal)]">
                  Lihat program prioritas ({ht._count.programs} inti)
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* E. Peta Acuan Regulasi & Standar (30 items) */}
        <div id="peta-regulasi" className="scroll-mt-24">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            E. Peta Acuan Regulasi &amp; Standar ({regulations.length} Rujukan Resmi)
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
            Katalog membedakan 4 kategori acuan: peraturan mengikat, pedoman &amp; roadmap
            regulator, standar akuntansi/profesi/internasional, serta praktik terbaik industri.
          </p>
          <div className="mt-4">
            <RegulatoryReferenceFilter
              regulations={regulations.map((r) => ({
                id: r.id,
                code: r.code,
                title: r.title,
                category: r.category,
                regStatus: r.regStatus,
                notes: r.notes,
                programCount: r._count.programs,
              }))}
            />
          </div>
        </div>

        {/* F. Dasar Riset Katalog (21 Official Sources) */}
        <div className="rti-card p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            <BookOpenCheck className="h-4 w-4" /> Referensi &amp; Sumber Riset
          </div>
          <h2 className="mt-1 font-sans text-lg font-bold text-[var(--text-primary)]">
            Dasar Riset Katalog 2027 ({RESEARCH_SOURCES_2027.length} Sumber Resmi)
          </h2>
          <ol className="mt-4 grid gap-2 text-xs text-[var(--text-secondary)] md:grid-cols-2">
            {RESEARCH_SOURCES_2027.map((src, i) => (
              <li key={i} className="flex gap-2 leading-relaxed">
                <span className="font-mono font-bold text-[var(--gold-ink)]">
                  {String(i + 1).padStart(2, "0")}.
                </span>
                <span>{src}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Catatan Penggunaan:</strong> Status
            regulasi dan data diverifikasi per 21 November 2026. Ketentuan dapat berubah; RTI
            Institute memutakhirkan materi setiap program sebelum pelaksanaan. Practical deliverable
            bersifat templat yang perlu disesuaikan dengan kebijakan internal masing-masing bank dan
            tidak menggantikan kebijakan resmi bank.
          </div>
        </div>

        <ContextualLeadCta
          eyebrow="KESIAPAN KEPATUHAN OJK & BI 2027"
          title="Butuh Pelatihan Penyelarasan Regulasi Terbaru (POJK 17/2026, CRMS, ICOFR, UU PDP)?"
          description="Tim konsultan dan praktisi perbankan RTI Institute siap merancang in-house workshop maupun pendampingan implementasi sesuai temuan audit dan agenda kepatuhan bank Anda."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin berkonsultasi mengenai pelatihan kepatuhan regulasi OJK/BI 2027 untuk bank kami.`}
        />
      </section>
    </div>
  );
}
