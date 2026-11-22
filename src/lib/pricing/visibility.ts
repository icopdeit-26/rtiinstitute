import type { SiteSettings } from "@/lib/cms/settings";
import { estimatePriceRange, formatIDRRange, type PriceRange } from "@/lib/pricing/range";
import { formatIDR } from "@/lib/utils";

export type PublicPriceMode = "exact" | "range" | "locked";
export type PublishedPrice =
  | { kind: "exact"; amount: number }
  | { kind: "range"; range: PriceRange }
  | { kind: "locked" };

export type PricingVisibility = Pick<
  SiteSettings["pricing"],
  "visibilityMode" | "rangeLowPercent" | "rangeHighPercent"
>;

export function projectPrice(
  amount: number,
  mode: PublicPriceMode,
  pricing: PricingVisibility,
  stored?: { low?: number | null; high?: number | null } | null,
): PublishedPrice {
  if (mode === "locked") return { kind: "locked" };
  if (mode === "exact") return { kind: "exact", amount };
  const approvedRange =
    typeof stored?.low === "number" && typeof stored.high === "number"
    && stored.low < stored.high && stored.low <= amount && amount <= stored.high ? stored : null;
  return {
    kind: "range",
    range: estimatePriceRange(amount, {
      lowPercent: Math.max(5, pricing.rangeLowPercent),
      highPercent: Math.max(5, pricing.rangeHighPercent),
    }, approvedRange),
  };
}

export function formatPublishedPrice(price: PublishedPrice, compact = false): string {
  if (price.kind === "locked") return "Penawaran resmi";
  return price.kind === "range"
    ? formatIDRRange(price.range, { compact })
    : formatIDR(price.amount, { compact });
}
