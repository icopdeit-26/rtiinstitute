import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, BarChart3, BookOpenCheck, Download, Flame, Radar, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { RegulatoryReferenceFilter } from "@/components/catalog/RegulatoryRadarClient";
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
      select: { code: true, slug: true },
    }),
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true },
    }),
    getSiteSettings(),
    headers(),
  ]);

  const progSlugByCode = new Map(programs.map((p) => [p.code, p.slug]));
  const flgSlugByCode = new Map(flagships.map((f) => [f.code, f.slug]));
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

          <div className="mt-6 rti-card overflow-x-auto">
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
                        className="shrink-0 font-mono text-[11px] font-bold text-[#A8843E] hover:underline"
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

        {/* C. Radar Regulasi 2027 */}
        <div id="radar" className="scroll-mt-24">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A8843E]">
            <ShieldAlert className="h-4 w-4" /> Perkembangan Terbaru s.d. November 2026
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            C. Radar Regulasi &amp; Topik Baru 2027 (8 Ketentuan Prioritas)
          </h2>
          <div className="mt-4 overflow-x-auto rti-card">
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
                      <td className="px-4 py-3 font-mono font-semibold text-[#A8843E]">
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
            <Flame className="h-4 w-4 text-[#A8843E]" /> Future-Ready Banking 2027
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
                <span className="font-mono font-bold text-[#A8843E]">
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
