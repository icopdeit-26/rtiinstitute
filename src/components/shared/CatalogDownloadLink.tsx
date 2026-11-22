"use client";

import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { isPricingDocument } from "@/lib/catalog/documents";
import { dispatchAnalyticsEvent } from "@/lib/analytics/events";

export function CatalogDownloadLink({ href, label, className, children }: {
  href: string;
  label: string;
  className: string;
  children: ReactNode;
}) {
  const { canViewPrices, priceMode, settings, openPriceUnlockModal } = useApp();
  const filename = href.split("/").pop() ?? "";
  if (isPricingDocument(filename) && (!canViewPrices || priceMode !== "exact")) {
    return (
      <button type="button" onClick={() => openPriceUnlockModal(label)} className={className}>
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {settings.pricing.visibilityMode === "GATED" ? "Buka akses dokumen" : "Minta dokumen resmi"}
      </button>
    );
  }
  return (
    <a
      href={href}
      download
      onClick={() => dispatchAnalyticsEvent("download_catalog", { document_name: filename })}
      className={className}
    >
      {children}
    </a>
  );
}
