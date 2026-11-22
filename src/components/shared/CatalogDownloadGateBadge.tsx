"use client";

import { Lock } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { isPricingDocument } from "@/lib/catalog/documents";

/**
 * Marks a document card as gated before the visitor interacts with it. The condition mirrors
 * CatalogDownloadLink exactly, so the badge and the button never disagree.
 */
export function CatalogDownloadGateBadge({ href }: { href: string }) {
  const { canViewPrices, priceMode } = useApp();
  const filename = href.split("/").pop() ?? "";
  if (!isPricingDocument(filename) || (canViewPrices && priceMode === "exact")) return null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded border border-amber-600/30 bg-amber-500/12 px-2 py-0.5 font-mono text-[10.5px] font-bold text-amber-800 dark:text-amber-300"
      title="Dokumen investasi resmi — tersedia setelah permintaan akses disetujui."
    >
      <Lock className="h-3 w-3" aria-hidden="true" />
      Berpagar
    </span>
  );
}
