import { formatIDR } from "@/lib/utils";

export interface PriceRange {
  low: number;
  high: number;
}

/** Width of the public estimate band around a point price (percent below / above). */
export interface PriceRangeBand {
  lowPercent: number;
  highPercent: number;
}

export const DEFAULT_PRICE_RANGE_BAND: PriceRangeBand = { lowPercent: 10, highPercent: 15 };

/** Short note shown next to public price ranges. */
export const PRICE_RANGE_NOTE =
  "Kisaran estimasi awal untuk Jakarta & sekitarnya, belum termasuk PPN.";

function roundingStep(value: number): number {
  if (value >= 10_000_000) return 500_000;
  if (value >= 1_000_000) return 50_000;
  return 10_000;
}

/**
 * Public estimate range for a price. A stored range (e.g. PriceTier.rangeLow/rangeHigh) wins;
 * otherwise the band is applied and rounded outward so the range never reads tighter than it is.
 */
export function estimatePriceRange(
  amount: number,
  band: PriceRangeBand = DEFAULT_PRICE_RANGE_BAND,
  stored?: { low?: number | null; high?: number | null } | null
): PriceRange {
  const storedLow = stored?.low != null ? Number(stored.low) : NaN;
  const storedHigh = stored?.high != null ? Number(stored.high) : NaN;
  if (Number.isFinite(storedLow) && Number.isFinite(storedHigh) && storedLow > 0 && storedHigh >= storedLow) {
    return { low: storedLow, high: storedHigh };
  }
  const safe = Math.max(0, amount);
  const low = safe * (1 - Math.min(Math.max(band.lowPercent, 0), 90) / 100);
  const high = safe * (1 + Math.min(Math.max(band.highPercent, 0), 200) / 100);
  return {
    low: Math.floor(low / roundingStep(low)) * roundingStep(low),
    high: Math.ceil(high / roundingStep(high)) * roundingStep(high),
  };
}

/** "Rp 13,5 – 17,5 jt" (compact) or "Rp 13.500.000 – Rp 17.500.000". */
export function formatIDRRange(range: PriceRange, opts?: { compact?: boolean }): string {
  if (range.low === range.high) return formatIDR(range.low, opts);
  if (opts?.compact && range.low >= 1_000_000) {
    const low = formatIDR(range.low, { compact: true }).replace(/^Rp\s/, "").replace(/\sjt$/, "");
    const high = formatIDR(range.high, { compact: true }).replace(/^Rp\s/, "");
    return `Rp ${low} – ${high}`;
  }
  return `${formatIDR(range.low)} – ${formatIDR(range.high)}`;
}
