"use client";

import React, { useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Plus,
} from "lucide-react";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { useApp } from "@/components/providers/AppProviders";
import { PRICE_RANGE_NOTE } from "@/lib/pricing/range";
import { GatedPriceValue } from "@/components/shared/GatedPriceValue";
import type { PublishedPrice } from "@/lib/pricing/visibility";

export interface FlagshipSlideDTO {
  id: string;
  code: string;
  slug: string;
  titleId: string;
  taglineId: string;
  level: string;
  durationLabel: string;
  format: string;
  basePrice: PublishedPrice;
  journeyJson: Array<{ stage: string; title: string; description: string }>;
  academy: { code: string; shortName: string; colorHex: string } | null;
}

export function FlagshipCarousel({
  flagships,
  disclaimer,
}: {
  flagships: FlagshipSlideDTO[];
  disclaimer: string;
}) {
  const { addToCart, priceMode } = useApp();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
  });
  const [expandedCode, setExpandedCode] = useState<string | null>(null);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="15 Program Flagship RTI Institute"
      className="py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="h-[2px] w-6 bg-[#A8843E]" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1B4B8A] dark:text-[#D4B474]">
                15 Program Flagship 2027
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl lg:text-[34px]">
              Program Unggulan dengan Metodologi 4 Tahap
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
              Dirancang khusus untuk dampak bisnis dan tata kelola (Diagnose → Learn → Apply → Review) dengan pilihan paket Opsi A, B, dan C.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/flagship"
              className="mr-1 hidden h-9 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A] hover:bg-[var(--surface)] sm:inline-flex"
            >
              Semua 15 Flagship
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Flagship sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] transition hover:border-[#0B1F3A] hover:bg-[var(--surface)]"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Flagship berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] transition hover:border-[#0B1F3A] hover:bg-[var(--surface)]"
            >
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <div className="mt-8 overflow-hidden" ref={emblaRef}>
          <div className="flex gap-4 pb-2">
            {flagships.map((flg) => {
              const isExpanded = expandedCode === flg.code;
              const accent = flg.academy?.colorHex ?? "#1B4B8A";
              const journey = Array.isArray(flg.journeyJson) ? flg.journeyJson : [];

              return (
                <article
                  key={flg.code}
                  className="group rti-card rti-card-hover flex min-w-0 flex-[0_0_88%] flex-col overflow-hidden sm:flex-[0_0_48%] lg:flex-[0_0_38%]"
                >
                  {/* Formal Sovereign Navy Executive Band */}
                  <div className="relative flex items-center justify-between border-b border-[#D4B474]/35 bg-[#0B1F3A] px-5 py-3.5 text-white">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="rounded px-2 py-0.5 font-mono text-[10.5px] font-bold text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {flg.code}
                      </span>
                      {flg.academy && (
                        <span className="text-xs font-semibold text-slate-200">
                          {flg.academy.shortName}
                        </span>
                      )}
                    </div>
                    <span className="rounded border border-[#D4B474]/40 bg-[#D4B474]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#E2C78E]">
                      {flg.durationLabel}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2">
                      <LevelBadge level={flg.level} />
                      <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                        {flg.format}
                      </span>
                    </div>

                    <h3 className="mt-3 font-sans text-[16.5px] font-bold leading-snug text-[var(--text-primary)]">
                      <Link href={`/flagship/${flg.slug}`} className="transition hover:text-[var(--royal)]">
                        {flg.titleId}
                      </Link>
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {flg.taglineId}
                    </p>

                    {/* Structured 4-Stage Methodology Accordion */}
                    <button
                      type="button"
                      onClick={() => setExpandedCode(isExpanded ? null : flg.code)}
                      aria-expanded={isExpanded}
                      className="mt-4 flex min-h-[40px] items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-[#1B4B8A] dark:text-[#D4B474]" />
                        <span>Diagnose → Learn → Apply → Review</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[var(--text-secondary)] transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isExpanded && (
                      <ol className="mt-2.5 space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5 text-xs">
                        {journey.map((step, sIdx) => (
                          <li key={step.stage} className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[10px] font-bold text-[#E2C78E]">
                              {sIdx + 1}
                            </span>
                            <div>
                              <strong className="text-[var(--text-primary)]">{step.stage}:</strong>{" "}
                              <span className="text-[var(--text-secondary)]">{step.title}</span>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}

                    <div className="mt-auto pt-5">
                      <div className="flex items-end justify-between border-t border-[var(--border-subtle)] pt-4">
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                            Investasi indikatif · Opsi A
                          </span>
                          <GatedPriceValue price={flg.basePrice} compact contextLabel={flg.titleId}
                            className="font-editorial text-xl font-semibold text-[var(--text-primary)] tabular-nums" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                refType: "flagship",
                                refId: flg.id,
                                code: flg.code,
                                title: `${flg.titleId} (Opsi A)`,
                                format: "INHOUSE",
                                participants: 25,
                                batches: 1,
                                flagshipOption: "A",
                              })
                            }
                            className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#0B1F3A] px-3.5 text-xs font-semibold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Penawaran
                          </button>
                          <Link
                            href={`/flagship/${flg.slug}`}
                            aria-label={`Detail ${flg.titleId}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] transition hover:border-[#0B1F3A] hover:bg-[var(--surface)]"
                          >
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                      <p className="mt-2 text-[10px] text-[var(--text-secondary)]">
                        {priceMode === "range" ? PRICE_RANGE_NOTE : disclaimer}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
