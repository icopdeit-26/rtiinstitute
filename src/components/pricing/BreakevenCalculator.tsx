"use client";

import { useId, useState } from "react";
import { Calculator, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { GatedPriceValue } from "@/components/shared/GatedPriceValue";
import { usePricingEstimate, type QuoteRequestLine } from "./usePricingEstimate";
import type { PricingFormat } from "@/lib/pricing/engine";

export interface CalculatorOption {
  key: string;
  tierName: string;
  refType: "program" | "tier";
  format: PricingFormat;
  hasPublic: boolean;
}

const formatLabels: Record<PricingFormat, string> = {
  INHOUSE: "In-House",
  PUBLIC: "Kelas Publik",
  ONLINE: "Online",
  HYBRID: "Hybrid",
  WEBINAR: "Webinar",
};

export function BreakevenCalculator({ tiers, initialTierKey = "I2", disclaimer, compact = false, headingLevel: Heading = "h3" }: {
  tiers: CalculatorOption[];
  initialTierKey?: string;
  disclaimer: string;
  compact?: boolean;
  /** Sesuaikan dengan heading di atasnya agar tingkat heading tidak melompat. */
  headingLevel?: "h2" | "h3";
}) {
  const { canViewPrices, priceMode } = useApp();
  const id = useId();
  const [tierKey, setTierKey] = useState(initialTierKey);
  const [participants, setParticipants] = useState(compact ? 20 : 14);
  const selected = tiers.find((tier) => tier.key === tierKey) ?? tiers[0];
  const formats = !selected ? [] : selected.hasPublic && selected.format !== "PUBLIC"
    ? [selected.format, "PUBLIC"] as const
    : [selected.format];
  const lines: QuoteRequestLine[] = selected
    ? formats.map((format) => ({
        refType: selected.refType, refId: selected.key, participants, batches: 1, format,
      }))
    : [];
  const { result, loading, error } = usePricingEstimate(lines, canViewPrices, priceMode);
  if (!selected) return null;

  return (
    <section className="rti-card p-5 sm:p-6" aria-labelledby={`${id}-title`}>
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--royal)]/12 text-[var(--royal)]">
          <Calculator className="h-5 w-5" aria-hidden="true" />
        </div>
        <Heading id={`${id}-title`} className="font-sans font-bold">
          {formats.length > 1 ? "Kalkulator In-House vs Kelas Publik" : "Kalkulator Investasi"}
        </Heading>
      </div>

      <div className={`mt-5 grid gap-4 ${compact ? "" : "md:grid-cols-2"}`}>
        {tiers.length > 1 && (
          <div>
            <label htmlFor={`${id}-tier`} className="block text-xs font-bold">Pilih Tier / Durasi Program</label>
            <select id={`${id}-tier`} value={selected.key} onChange={(event) => setTierKey(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-sm">
              {tiers.map((tier) => <option key={tier.key} value={tier.key}>[{tier.key}] {tier.tierName}</option>)}
            </select>
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <label htmlFor={`${id}-participants`} className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[var(--royal)]" aria-hidden="true" /> Jumlah Peserta
            </label>
            <span>{participants} orang</span>
          </div>
          <input id={`${id}-participants`} type="range" min={1} max={60} value={participants}
            onChange={(event) => setParticipants(Number(event.target.value))}
            className="mt-3 w-full accent-[var(--royal)]" />
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2" aria-live="polite" aria-busy={loading}>
        {canViewPrices && loading && <p className="text-xs">Menghitung estimasi…</p>}
        {error && <p role="alert" className="text-xs text-red-700 dark:text-red-300">{error}</p>}
        {!canViewPrices && (
          <GatedPriceValue price={{ kind: "locked" }} contextLabel={selected.tierName} />
        )}
        {canViewPrices && formats.map((format, index) => {
          const price = result?.estimate.lines[index]?.price;
          if (!price || price.kind !== priceMode) return null;
          return (
            <div key={format} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 p-4">
              <p className="text-xs font-bold text-[var(--text-secondary)]">{formatLabels[format]}</p>
              <GatedPriceValue price={price} compact className="mt-2 block text-lg font-extrabold tabular-nums" />
            </div>
          );
        })}
      </div>
      {canViewPrices && priceMode === "exact" && result?.breakevenParticipants != null && (
        <p className="mt-4 rounded-xl bg-[var(--surface-muted)] p-3.5 text-xs">
          <strong>Titik Impas</strong> {result.breakevenParticipants} peserta
        </p>
      )}
      <p className="mt-3 text-xs text-[var(--text-secondary)]">{result?.disclaimer ?? disclaimer}</p>
    </section>
  );
}
