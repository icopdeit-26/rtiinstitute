"use client";

import React, { useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";

export interface RegulationItemDTO {
  id: string;
  code: string;
  title: string;
  category: "BINDING" | "GUIDELINE" | "STANDARD" | "BEST_PRACTICE";
  regStatus: string;
  notes: string | null;
  programCount: number;
}

const CAT_META: Record<
  RegulationItemDTO["category"],
  { label: string; badge: string }
> = {
  BINDING: {
    label: "Peraturan Mengikat",
    badge: "bg-rose-700/12 text-rose-800 dark:text-rose-300 border-rose-700/25",
  },
  GUIDELINE: {
    label: "Pedoman & Roadmap Regulator",
    badge: "bg-[#1B4B8A]/12 text-[#1B4B8A] dark:text-[#93C5FD] border-[#1B4B8A]/25",
  },
  STANDARD: {
    label: "Standar Akuntansi, Profesi & Internasional",
    badge: "bg-[#A8843E]/15 text-[#7A5E24] dark:text-[#E2C78E] border-[#A8843E]/30",
  },
  BEST_PRACTICE: {
    label: "Praktik Terbaik Industri",
    badge: "bg-[#0F766E]/12 text-[#0F766E] dark:text-teal-300 border-[#0F766E]/25",
  },
};

export function RegulatoryReferenceFilter({
  regulations,
}: {
  regulations: RegulationItemDTO[];
}) {
  const [category, setCategory] = useState<"ALL" | RegulationItemDTO["category"]>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return regulations.filter((r) => {
      if (category !== "ALL" && r.category !== category) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.regStatus.toLowerCase().includes(q) ||
        (r.notes || "").toLowerCase().includes(q)
      );
    });
  }, [regulations, category, query]);

  return (
    <div className="space-y-4">
      <div className="rti-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "BINDING", "GUIDELINE", "STANDARD", "BEST_PRACTICE"] as const).map((cat) => {
            const count =
              cat === "ALL"
                ? regulations.length
                : regulations.filter((r) => r.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  category === cat
                    ? "border-[#0B1F3A] bg-[#0B1F3A] text-white dark:border-[#D4B474] dark:bg-[#D4B474] dark:text-[#071528]"
                    : "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {cat === "ALL" ? "Semua Kategori" : CAT_META[cat].label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari POJK, SEOJK, CRMS, PSPK..."
            className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] pl-9 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--royal)] focus:outline-none"
          />
        </div>
      </div>

      <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="rti-card overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead className="bg-[var(--surface-muted)] text-[var(--text-secondary)]">
            <tr>
              <th className="w-56 px-4 py-3 font-bold">Kategori</th>
              <th className="px-4 py-3 font-bold">Ketentuan / Standar</th>
              <th className="w-48 px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold">Catatan &amp; Cakupan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.map((reg) => {
              const meta = CAT_META[reg.category];
              return (
                <tr key={reg.id} className="align-top hover:bg-[var(--surface)]/60">
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${meta.badge}`}
                    >
                      <ShieldCheck className="h-3 w-3 shrink-0" />
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-[var(--text-primary)]">
                    {reg.title}
                    {reg.programCount > 0 && (
                      <span className="mt-1 block font-mono text-[10.5px] font-semibold text-[var(--teal)]">
                        Terhubung ke {reg.programCount} program katalog
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                    {reg.regStatus}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{reg.notes || "—"}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-xs text-[var(--text-secondary)]">
                  Tidak ada acuan regulasi yang cocok dengan pencarian Anda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
