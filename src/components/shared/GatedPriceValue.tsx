"use client";

import React from "react";
import { Lock } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { formatPublishedPrice, type PublishedPrice } from "@/lib/pricing/visibility";

export function GatedPriceValue({
  price,
  compact = false,
  contextLabel,
  lockedLabel = "Buka Estimasi",
  className = "",
}: {
  price: PublishedPrice | null;
  compact?: boolean;
  contextLabel?: string;
  lockedLabel?: string;
  className?: string;
}) {
  const { openPriceUnlockModal } = useApp();

  if (price === null) {
    return <span className={className}>Khusus In-House</span>;
  }

  if (price.kind !== "locked") {
    return <span className={className}>{formatPublishedPrice(price, compact)}</span>;
  }

  return (
    <button
      type="button"
      onClick={() => openPriceUnlockModal(contextLabel)}
      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--royal)]/25 bg-[var(--royal)]/8 px-3 py-1 text-xs font-bold text-[var(--royal)] transition hover:bg-[var(--royal)] hover:text-white"
    >
      <Lock className="h-3 w-3 shrink-0" />
      {lockedLabel}
    </button>
  );
}
