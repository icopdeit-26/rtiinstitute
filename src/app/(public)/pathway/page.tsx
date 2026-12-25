import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, Award, Download, GraduationCap, Grid3X3, ShieldCheck, Target } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo/structured-data";
import {
  COMPETENCY_LEVELS_4,
  COMPETENCY_MATRIX_FUNCTIONS,
  CORE_COMPETENCIES_ALL_STAFF,
  STRATEGIC_GOALS_ACADEMY_CODES,
  STRATEGIC_GOALS_ACADEMY_MATRIX,
  type CalendarProgramRef,
} from "@/data/catalog-reference-2027";

export const metadata: Metadata = buildPageMetadata({
  title: "Competency Matrix & 15 Learning Pathways Perbankan 2027",
  description:
    "Peta 15 Learning Pathway berjenjang, Matriks Kompetensi 13 Fungsi × 4 Jenjang Jabatan, 6 Kompetensi Inti Pegawai Bank, dan pemetaan 13 Sasaran Strategis RBB × 12 Academy.",
  canonicalPath: "/pathway",
  keywords: [
    "competency matrix perbankan",
    "learning pathway bank",
    "IDP pegawai bank",
    "matriks kompetensi SDM bank",
  ],
});

function MatrixCellLinks({
  items,
  codeHrefMap,
}: {
  items: CalendarProgramRef[];
  codeHrefMap: Record<string, string>;
}) {
  return (
    <div className="space-y-1.5">
      {items.map((item, idx) => {
        const href = item.code ? codeHrefMap[item.code] : undefined;
        const isFlg = item.code?.startsWith("FLG-");
        if (href) {
          return (
            <Link
              key={`${item.raw}-${idx}`}
              href={href}
              className={`block rounded-md border px-2 py-1 text-[11.5px] leading-snug transition ${
                isFlg
                  ? "border-[#A8843E]/45 bg-[#A8843E]/10 font-semibold text-[#0B1F3A] hover:bg-[#A8843E]/20 dark:text-[#E2C78E]"
                  : "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--royal)] hover:text-[var(--royal)]"
              }`}
            >
              {item.code && (
                <span className="mr-1 font-mono text-[10px] font-bold text-[var(--royal)] dark:text-[#E2C78E]">
                  {item.code}
                </span>
              )}
              {item.label}
            </Link>
          );
        }
        return (
          <div key={`${item.raw}-${idx}`} className="text-[11.5px] text-[var(--text-secondary)]">
            {item.raw}
          </div>
        );
      })}
    </div>
  );
}

export default async function PathwayMatrixIndexPage() {
  const [pathways, programs, flagships, academies, settings, requestHeaders] = await Promise.all([
    prisma.pathway.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      include: {
        steps: {
          orderBy: { stepOrder: "asc" },
          include: { program: { select: { code: true, slug: true, titleId: true } } },
        },
      },
    }),
    prisma.program.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true },
    }),
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true },
    }),
    prisma.academy.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true, shortName: true },
    }),
    getSiteSettings(),
    headers(),
  ]);

  const codeHrefMap: Record<string, string> = {};
  for (const p of programs) codeHrefMap[p.code] = `/program/${p.slug}`;
  for (const f of flagships) codeHrefMap[f.code] = `/flagship/${f.slug}`;
  const academySlugByCode = new Map(academies.map((a) => [a.code, a.slug]));
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Pathway & Matriks Kompetensi", path: "/pathway" },
  ]);
  const itemListJsonLd = buildItemListJsonLd({
    siteUrl,
    name: "15 Learning Pathway Spesialis Perbankan 2027",
    description: "Jalur pengembangan kompetensi berjenjang dari level Basic hingga Executive.",
    path: "/pathway",
    items: pathways.map((pw) => ({
      name: pw.nameId,
      url: `/pathway/${pw.slug}`,
      description: pw.descriptionId,
    })),
  });

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, itemListJsonLd]} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Learning Pathway & Competency Matrix" }]} />
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
                <GraduationCap className="h-3.5 w-3.5" /> Competency Framework 2027
              </span>
              <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
                15 Learning Pathway &amp; Competency Matrix
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Arsitektur pengembangan karier berbasis 4 level kompetensi, 15 jalur karier
                spesialis, matriks kompetensi 13 fungsi × 4 jenjang jabatan, serta pemetaan 13
                sasaran strategis bank terhadap 12 Academy.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href="/downloads/05_Competency_Matrix_Pathway_2027.pdf"
                download
                className="inline-flex items-center gap-2 rounded-lg border border-[#A8843E]/50 bg-[#A8843E]/10 px-4 py-2.5 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
              >
                <Download className="h-4 w-4" />
                Unduh PDF Matriks &amp; Pathway
              </a>
              <Link
                href="/tna"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                Susun IDP &amp; TNA Unit
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        {/* 4 Competency Levels */}
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            4 Level Kompetensi Perbankan
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMPETENCY_LEVELS_4.map((lv) => (
              <div key={lv.code} className="rti-card p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0B1F3A] font-mono text-xs font-bold text-[#E2C78E]">
                    L{lv.levelNo}
                  </span>
                  <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--royal)]">
                    {lv.verb}
                  </span>
                </div>
                <h3 className="mt-3 font-sans text-base font-bold text-[var(--text-primary)]">
                  {lv.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {lv.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 15 Learning Pathways */}
        <div>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
                CAREER PROGRESSION TRACKS
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                15 Learning Pathway Spesialis
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Klik jalur mana pun untuk melihat urutan program, level, dan estimasi investasi.
            </p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pathways.map((pw, idx) => (
              <Link
                key={pw.id}
                href={`/pathway/${pw.slug}`}
                className="group rti-card rti-card-hover flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex rounded px-2 py-0.5 font-mono text-[10.5px] font-bold text-white"
                      style={{ backgroundColor: pw.colorHex }}
                    >
                      PW-{String(idx + 1).padStart(2, "0")} · {pw.steps.length} Tahap
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[var(--royal)]" />
                  </div>
                  <h3 className="mt-3 font-sans text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--royal)]">
                    {pw.nameId}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {pw.descriptionId}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {pw.steps.map((st) => (
                      <span
                        key={st.id}
                        className="rounded bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]"
                      >
                        {st.program.code}
                      </span>
                    ))}
                  </div>
                </div>
                {pw.certification && (
                  <p className="mt-4 flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3 text-[11px] font-semibold text-[#0F766E]">
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span>{pw.certification}</span>
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* Competency Matrix: 13 Functions x 4 Job Levels */}
        <div id="matriks-fungsi" className="scroll-mt-24">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
            <Grid3X3 className="h-4 w-4" /> Dasar Penyusunan IDP (Individual Development Plan)
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Matriks Kompetensi: 13 Fungsi × 4 Jenjang Jabatan
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
            Rekomendasi program inti dan flagship berdasarkan fungsi kerja dan level jabatan.
          </p>

          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-4 overflow-x-auto rti-card">
            <table className="w-full min-w-[900px] border-collapse text-left text-xs">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="w-48 px-4 py-3.5 font-bold">Fungsi</th>
                  <th className="px-4 py-3.5 font-bold">Staf / Officer</th>
                  <th className="px-4 py-3.5 font-bold">Supervisor / Kepala Seksi</th>
                  <th className="px-4 py-3.5 font-bold">Manager / Pemimpin Cabang</th>
                  <th className="px-4 py-3.5 font-bold">Kepala Divisi / Eksekutif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {COMPETENCY_MATRIX_FUNCTIONS.map((row) => (
                  <tr key={row.functionName} className="align-top hover:bg-[var(--surface)]/60">
                    <td className="px-4 py-3.5 font-bold text-[var(--text-primary)]">
                      {row.functionName}
                    </td>
                    <td className="px-4 py-3.5">
                      <MatrixCellLinks items={row.staff} codeHrefMap={codeHrefMap} />
                    </td>
                    <td className="px-4 py-3.5">
                      <MatrixCellLinks items={row.supervisor} codeHrefMap={codeHrefMap} />
                    </td>
                    <td className="px-4 py-3.5">
                      <MatrixCellLinks items={row.manager} codeHrefMap={codeHrefMap} />
                    </td>
                    <td className="px-4 py-3.5">
                      <MatrixCellLinks items={row.executive} codeHrefMap={codeHrefMap} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 6 Core Competencies for All Staff */}
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            <ShieldCheck className="h-4 w-4" /> Fondasi Lintas Unit
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            6 Kompetensi Inti Seluruh Pegawai Bank
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_COMPETENCIES_ALL_STAFF.map((item, idx) => {
              const href = item.code ? codeHrefMap[item.code] : "/program";
              return (
                <Link
                  key={item.competency}
                  href={href || "/program"}
                  className="rti-card rti-card-hover flex items-start justify-between gap-3 p-4"
                >
                  <div>
                    <span className="font-mono text-[10.5px] font-bold uppercase text-[var(--gold-ink)]">
                      CORE 0{idx + 1}
                    </span>
                    <h3 className="mt-1 font-sans text-sm font-bold text-[var(--text-primary)]">
                      {item.competency}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      <span className="font-mono font-bold text-[var(--royal)]">{item.code}</span>{" "}
                      {item.label}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* 13 Strategic Goals x 12 Academies Matrix */}
        <div id="sasaran-strategis" className="scroll-mt-24">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--gold-ink)]">
            <Target className="h-4 w-4" /> Alignment ke RBB &amp; KPI Institusi
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Pemetaan 13 Sasaran Strategis Perbankan × 12 Academy
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3.5 w-3.5 rounded bg-[#0B1F3A] dark:bg-[#D4B474]" />
              <strong>2</strong> = Dukungan Utama
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3.5 w-3.5 rounded bg-[#1B4B8A]/25" />
              <strong>1</strong> = Dukungan Pendukung
            </span>
          </div>

          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-4 overflow-x-auto rti-card">
            <table className="w-full min-w-[760px] border-collapse text-xs">
              <thead className="bg-[var(--surface-muted)]">
                <tr>
                  <th className="px-4 py-3 text-left font-bold text-[var(--text-primary)]">
                    Sasaran Strategis
                  </th>
                  {STRATEGIC_GOALS_ACADEMY_CODES.map((code) => {
                    const slug = academySlugByCode.get(code);
                    return (
                      <th key={code} className="px-2 py-3 text-center font-mono font-bold">
                        {slug ? (
                          <Link
                            href={`/academy/${slug}`}
                            className="text-[var(--royal)] hover:underline"
                          >
                            {code}
                          </Link>
                        ) : (
                          code
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {STRATEGIC_GOALS_ACADEMY_MATRIX.map((row) => (
                  <tr key={row.goal} className="hover:bg-[var(--surface)]/60">
                    <td className="px-4 py-2.5 font-semibold text-[var(--text-primary)]">
                      {row.goal}
                    </td>
                    {STRATEGIC_GOALS_ACADEMY_CODES.map((code) => {
                      const val = row.scores[code] ?? 0;
                      return (
                        <td key={code} className="px-2 py-2.5 text-center">
                          {val === 2 ? (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[11px] font-bold text-[#E2C78E] dark:bg-[#D4B474] dark:text-[#071528]">
                              2
                            </span>
                          ) : val === 1 ? (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#1B4B8A]/18 font-mono text-[11px] font-bold text-[#1B4B8A] dark:text-[#93C5FD]">
                              1
                            </span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-700">·</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ContextualLeadCta
          eyebrow="PENYUSUNAN IDP & CORPORATE ACADEMY"
          title="Butuh Pemetaan Kompetensi & Rancangan IDP Unit Kerja Anda?"
          description="Tim konsultan RTI Institute membantu menyelaraskan matriks kompetensi, jalur karier spesialis, dan paket Annual Learning Partnership dengan target RBB bank Anda."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin berkonsultasi mengenai penyusunan Learning Pathway & Competency Matrix untuk institusi kami.`}
        />
      </section>
    </div>
  );
}
