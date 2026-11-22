"use client";

import { useEffect, useState } from "react";
import type { PricingFormat } from "@/lib/pricing/engine";
import type { PublishedPrice } from "@/lib/pricing/visibility";

export interface QuoteRequestLine {
  refType: "program" | "flagship" | "package" | "tier";
  refId: string;
  participants: number;
  batches: number;
  format: PricingFormat;
  flagshipOption?: "A" | "B" | "C";
}

interface EstimateResult {
  estimate: {
    lines: Array<{ batches: number; price: PublishedPrice }>;
    total: PublishedPrice;
  };
  totalClasses: number;
  suggestPartnership: boolean;
  partnershipSuggestionNote: string | null;
  disclaimer: string;
  breakevenParticipants: number | null;
}

export function usePricingEstimate(items: QuoteRequestLine[], enabled: boolean, accessKey: string) {
  const [response, setResponse] = useState<
    { key: string; result: EstimateResult | null; error: string | null } | null
  >(null);
  const body = enabled && items.length ? JSON.stringify({ items }) : null;
  const key = body ? JSON.stringify([accessKey, body]) : null;

  useEffect(() => {
    if (!body || !key) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/pricing/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body,
        });
        const data = await res.json();
        if (res.ok) setResponse({ key, result: data as EstimateResult, error: null });
        else setResponse({ key, result: null, error: data.error || "Estimasi belum tersedia." });
      } catch {
        if (!controller.signal.aborted) setResponse({ key, result: null, error: "Koneksi ke kalkulator terputus." });
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [body, key]);

  if (key && response?.key === key) return { ...response, loading: false };
  return { result: null, error: null, loading: Boolean(key) };
}
