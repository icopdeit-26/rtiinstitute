"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, CalendarDays, Download, Filter, ShieldCheck } from "lucide-react";
import type {
  CalendarProgramRef,
  MonthlyCalendarRow,
  SegmentCalendarRow,
} from "@/data/catalog-reference-2027";
import type { AnnualRegulatoryCalendarItem } from "@/lib/catalog/mandatory-training";

type ViewMode = "monthly" | "segment" | "regulatory";
type LevelFilter = "ALL" | "basic" | "intermediate" | "advanced" | "executive";

const OBLIGATION_BADGE: Record<
  AnnualRegulatoryCalendarItem["obligationClass"],
  { label: string; className: string }
> = {
  A: {
    label: "Kategori A · Wajib / Pemeliharaan Tahunan",
    className: "border-rose-700/25 bg-rose-700/12 text-rose-800 dark:text-rose-300",
  },
  B: {
    label: "Kategori B · Berkala / Berkelanjutan",
    className: "border-indigo-700/25 bg-indigo-700/12 text-indigo-800 dark:text-indigo-300",
  },
  C: {
    label: "Kategori C · Pendukung Regulasi",
    className: "border-[#A8843E]/30 bg-[#A8843E]/15 text-[#7A5E24] dark:text-[#E2C78E]",
  },
};

const LEVEL_STYLES: Record<Exclude<LevelFilter, "ALL">, { label: string; badge: string }> = {
  basic: { label: "Basic", badge: "bg-[#0F766E]/12 text-[#0F766E] border-[#0F766E]/25" },
  intermediate: { label: "Intermediate", badge: "bg-[#1B4B8A]/12 text-[#1B4B8A] dark:text-[#93C5FD] border-[#1B4B8A]/25" },
  advanced: { label: "Advanced", badge: "bg-[#5B439E]/12 text-[#5B439E] dark:text-[#C4B5FD] border-[#5B439E]/25" },
  executive: { label: "Executive", badge: "bg-[#0B1F3A] text-[#E2C78E] border-[#A8843E]/40" },
};

function ProgramLinkChips({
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
        const isFlagship = item.code?.startsWith("FLG-");
        if (href) {
          return (
            <Link
              key={`${item.raw}-${idx}`}
              href={href}
              className={`block rounded-lg border px-2.5 py-1.5 text-xs leading-snug transition ${
                isFlagship
                  ? "border-[#A8843E]/45 bg-[#A8843E]/10 font-semibold text-[#0B1F3A] hover:bg-[#A8843E]/20 dark:text-[#E2C78E]"
                  : "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--royal)] hover:text-[var(--royal)]"
              }`}
            >
              {item.code && (
                <span className="mr-1.5 font-mono text-[10.5px] font-bold text-[var(--royal)] dark:text-[#E2C78E]">
                  {item.code}
                </span>
              )}
              <span>{item.label}</span>
            </Link>
          );
        }
        return (
          <div
            key={`${item.raw}-${idx}`}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]"
          >
            {item.raw}
          </div>
        );
      })}
    </div>
  );
}

export function AnnualCalendarClient({
  monthly,
  bySegment,
  regulatoryCalendar,
  codeHrefMap,
  codeTitleMap,
}: {
  monthly: MonthlyCalendarRow[];
  bySegment: SegmentCalendarRow[];
  regulatoryCalendar: AnnualRegulatoryCalendarItem[];
  codeHrefMap: Record<string, string>;
  codeTitleMap: Record<string, string>;
}) {
  const [view, setView] = useState<ViewMode>("monthly");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("ALL");

  const visibleLevels: Array<Exclude<LevelFilter, "ALL">> =
    levelFilter === "ALL"
      ? ["basic", "intermediate", "advanced", "executive"]
      : [levelFilter];

  return (
    <div className="space-y-6">
      {/* Controls bar */}
      <div className="rti-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={() => setView("monthly")}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold transition ${
              view === "monthly"
                ? "bg-[#0B1F3A] text-white dark:bg-[#D4B474] dark:text-[#071528]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Kalender Bulanan (12 Bulan)
          </button>
          <button
            type="button"
            onClick={() => setView("segment")}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold transition ${
              view === "segment"
                ? "bg-[#0B1F3A] text-white dark:bg-[#D4B474] dark:text-[#071528]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            Kalender per Segmen (7 Unit)
          </button>
          <button
            type="button"
            onClick={() => setView("regulatory")}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold transition ${
              view === "regulatory"
                ? "bg-[#0B1F3A] text-white dark:bg-[#D4B474] dark:text-[#071528]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Kalender Wajib &amp; Regulasi (12 Bulan)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {view === "monthly" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                <Filter className="h-3.5 w-3.5" /> Level:
              </span>
              {(["ALL", "basic", "intermediate", "advanced", "executive"] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevelFilter(lv)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                    levelFilter === lv
                      ? "border-[#0B1F3A] bg-[#0B1F3A] text-white dark:border-[#D4B474] dark:bg-[#D4B474] dark:text-[#071528]"
                      : "border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {lv === "ALL" ? "Semua" : LEVEL_STYLES[lv].label}
                </button>
              ))}
            </div>
          )}

          <a
            href="/downloads/06_Annual_Training_Calendar_2027.pdf"
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#A8843E]/50 bg-[#A8843E]/10 px-3.5 py-2 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh PDF Kalender 2027
          </a>
        </div>
      </div>

      {view === "monthly" ? (
        <div className="space-y-4">
          {monthly.map((row) => (
            <article key={row.month} className="rti-card overflow-hidden">
              <div className="grid lg:grid-cols-12">
                <div className="flex flex-col justify-between bg-[#0B1F3A] p-5 text-white lg:col-span-3">
                  <div>
                    <span className="inline-flex rounded bg-[#A8843E] px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase tracking-wider text-[#071528]">
                      {row.month} 2027
                    </span>
                    <h2 className="mt-3 font-sans text-base font-bold leading-snug text-white">
                      {row.theme}
                    </h2>
                  </div>
                  <p className="mt-4 border-t border-white/15 pt-3 text-[11.5px] text-[#E2C78E]">
                    <strong>Momentum:</strong> {row.momentum}
                  </p>
                </div>

                <div
                  className={`grid gap-4 p-5 lg:col-span-9 ${
                    visibleLevels.length === 1
                      ? "grid-cols-1"
                      : "sm:grid-cols-2 xl:grid-cols-4"
                  }`}
                >
                  {visibleLevels.map((lv) => (
                    <div key={lv} className="space-y-2">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider ${LEVEL_STYLES[lv].badge}`}
                      >
                        {LEVEL_STYLES[lv].label}
                      </span>
                      <ProgramLinkChips items={row[lv]} codeHrefMap={codeHrefMap} />
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : view === "segment" ? (
        <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="rti-card overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead className="bg-[#0B1F3A] text-white">
              <tr>
                <th className="w-48 px-4 py-3.5 font-bold">Segmen / Unit Kerja</th>
                <th className="px-4 py-3.5 font-bold">Triwulan I (Jan–Mar)</th>
                <th className="px-4 py-3.5 font-bold">Triwulan II (Apr–Jun)</th>
                <th className="px-4 py-3.5 font-bold">Triwulan III (Jul–Sep)</th>
                <th className="px-4 py-3.5 font-bold">Triwulan IV (Okt–Des)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {bySegment.map((seg) => (
                <tr key={seg.segment} className="align-top hover:bg-[var(--surface)]/60">
                  <td className="px-4 py-4 font-bold text-[var(--text-primary)]">{seg.segment}</td>
                  <td className="px-4 py-4">
                    <ProgramLinkChips items={seg.q1} codeHrefMap={codeHrefMap} />
                  </td>
                  <td className="px-4 py-4">
                    <ProgramLinkChips items={seg.q2} codeHrefMap={codeHrefMap} />
                  </td>
                  <td className="px-4 py-4">
                    <ProgramLinkChips items={seg.q3} codeHrefMap={codeHrefMap} />
                  </td>
                  <td className="px-4 py-4">
                    <ProgramLinkChips items={seg.q4} codeHrefMap={codeHrefMap} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="rti-card overflow-x-auto">
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3.5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-sans text-sm font-extrabold text-[var(--text-primary)]">
                Rekomendasi Kalender Pelatihan Wajib &amp; Kepatuhan Regulasi (Januari–Desember)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Rancangan referensi penjadwalan program Kategori A, B, dan C sepanjang tahun.
                Dapat disesuaikan dengan batas waktu pemenuhan kewajiban masing-masing institusi.
              </p>
            </div>
            <Link
              href="/regulasi#pelatihan-tahunan"
              className="shrink-0 text-xs font-bold text-[var(--royal)] hover:underline dark:text-[#E2C78E]"
            >
              Lihat Dasar Regulasi OJK &amp; BI →
            </Link>
          </div>
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead className="bg-[#0B1F3A] text-white">
              <tr>
                <th className="w-32 px-4 py-3 font-bold">Bulan</th>
                <th className="w-56 px-4 py-3 font-bold">Program / Agenda</th>
                <th className="w-56 px-4 py-3 font-bold">Kategori Kewajiban</th>
                <th className="px-4 py-3 font-bold">Target Peserta</th>
                <th className="w-72 px-4 py-3 font-bold">Padanan Katalog RTI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {regulatoryCalendar.map((row) => {
                const badge = OBLIGATION_BADGE[row.obligationClass];
                return (
                  <tr key={row.month} className="align-top hover:bg-[var(--surface)]/60">
                    <td className="px-4 py-3 font-mono font-bold text-[var(--gold-ink)]">{row.month}</td>
                    <td className="px-4 py-3 font-bold text-[var(--text-primary)]">
                      {row.program}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{row.target}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {row.programCodes.map((code) => {
                          const href = codeHrefMap[code];
                          const title = codeTitleMap[code];
                          if (!href) return null;
                          return (
                            <Link
                              key={code}
                              href={href}
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--royal)] transition hover:border-[var(--royal)]"
                            >
                              <span className="font-mono text-[10.5px] font-bold">{code}</span>
                              {title && <span>{title}</span>}
                            </Link>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="rti-card flex flex-col justify-between gap-4 bg-[var(--surface)] p-5 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          <strong className="text-[var(--text-primary)]">Catatan Penjadwalan:</strong> Kode{" "}
          <span className="font-mono font-bold text-[var(--gold-ink)]">FLG</span> merujuk pada Flagship
          Program. Jadwal final in-house maupun Annual Learning Partnership disesuaikan dengan
          agenda bisnis, periode penyusunan RBB 2028 (paling lambat 30 November 2027), siklus
          anggaran, dan kewajiban regulator masing-masing bank.
        </p>
        <Link
          href="/tna"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
        >
          Susun Kalender via TNA Form →
        </Link>
      </div>
    </div>
  );
}
