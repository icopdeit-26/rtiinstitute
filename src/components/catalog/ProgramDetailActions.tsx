"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, GitCompareArrows, Heart, MessageCircle, Monitor } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { PublicProgramCardDTO } from "@/lib/catalog/queries";
import { resolveProgramCoverImage } from "@/lib/catalog/categories";
import { formatPublishedPrice, type PublishedPrice } from "@/lib/pricing/visibility";
import type { PricingFormat } from "@/lib/pricing/engine";

export function ProgramDetailActions({
  id,
  code,
  title,
  inhousePrice,
  format = "INHOUSE",
  minBatches = 1,
  refType = "program",
  flagshipOption,
  layout,
  variant = "default",
}: {
  id: string;
  code: string;
  title: string;
  inhousePrice: PublishedPrice;
  format?: PricingFormat;
  minBatches?: number;
  refType?: "program" | "flagship" | "package";
  flagshipOption?: "A" | "B" | "C";
  layout?: "stack" | "inline";
  variant?: "default" | "hero";
}) {
  const { settings, locale, addToCart, setCartOpen } = useApp();
  const isEn = locale === "en";

  const resolvedLayout = layout ?? (refType === "program" ? "inline" : "stack");
  const secondaryLabel =
    refType === "package"
      ? isEn
        ? "Consult on This Package"
        : "Konsultasi Paket Ini"
      : isEn
        ? "Consult via WhatsApp"
        : "Konsultasi via WhatsApp";

  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    `Halo Tim ${settings.brand.name}, saya tertarik dengan [${code}] ${title}${
      inhousePrice.kind !== "locked" ? ` (estimasi awal ${formatPublishedPrice(inhousePrice)})` : ""
    }. Mohon informasi jadwal & penawaran resminya.`
  );

  const handleRequestQuote = () => {
    addToCart({
      refType,
      refId: id,
      code: flagshipOption ? `${code}-${flagshipOption}` : code,
      title: flagshipOption ? `${title} (Opsi ${flagshipOption})` : title,
      format,
      participants: 25,
      batches: minBatches,
      minBatches,
      flagshipOption,
    });
    setCartOpen(true);
  };

  if (variant === "hero") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRequestQuote}
          className="group inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#F4CE72] via-[#E5B853] to-[#D49F3B] px-5.5 text-sm font-extrabold text-[#0E2240] shadow-lg shadow-black/20 transition hover:brightness-105"
        >
          <span>{isEn ? "Request Proposal" : "Ajukan Penawaran"}</span>
          <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/55 bg-[#0E2240]/45 px-5.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-[#F3CB6E] hover:bg-white/12"
        >
          <MessageCircle className="h-4 w-4 shrink-0 text-[#F3CB6E]" />
          <span>{secondaryLabel}</span>
        </a>
      </div>
    );
  }

  const isStack = resolvedLayout === "stack";

  return (
    <div className={isStack ? "grid w-full gap-2.5" : "flex flex-wrap items-center gap-2.5"}>
      <button
        type="button"
        onClick={handleRequestQuote}
        className={`group inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-5 text-[13px] font-semibold tracking-tight text-white shadow-xs transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528] dark:hover:bg-[#E2C78E] ${
          isStack ? "w-full" : ""
        }`}
      >
        <span>{isEn ? "Request Quote" : "Minta Penawaran"}</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-[#E2C78E] transition-transform group-hover:translate-x-0.5 dark:text-[#071528]" />
      </button>

      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#0F766E]/30 bg-[#0F766E]/[0.06] text-[13px] font-semibold tracking-tight text-[#0F766E] transition hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white dark:border-[#2DD4BF]/35 dark:bg-[#2DD4BF]/10 dark:text-[#5EEAD4] dark:hover:bg-[#0F766E] dark:hover:text-white ${
          isStack ? "h-10 w-full px-4" : "h-11 px-5"
        }`}
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span>{secondaryLabel}</span>
      </a>
    </div>
  );
}

export function SidebarQuoteButton({
  id,
  code,
  title,
  format,
}: {
  id: string;
  code: string;
  title: string;
  format: PricingFormat;
}) {
  const { addToCart, setCartOpen } = useApp();

  return (
    <button
      type="button"
      onClick={() => {
        addToCart({
          refType: "program",
          refId: id,
          code,
          title,
          format,
          participants: 25,
          batches: 1,
        });
        setCartOpen(true);
      }}
      className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DFB252] via-[#CFA03F] to-[#BD8C2F] px-5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-105"
    >
      <span>Minta Penawaran Program</span>
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

const LEVEL_PILL_STYLES: Record<string, { label: string; cls: string }> = {
  BASIC: { label: "Basic", cls: "bg-[#E6F7EE] text-[#177245]" },
  INTERMEDIATE: { label: "Intermediate", cls: "bg-[#E8F3FF] text-[#175599]" },
  ADVANCED: { label: "Advanced", cls: "bg-[#FEF2DC] text-[#A26B13]" },
  EXECUTIVE: { label: "Executive", cls: "bg-[#ECEEF7] text-[#102A52]" },
};

export function RelatedProgramCard({ program }: { program: PublicProgramCardDTO }) {
  const { toggleCompare, compareList } = useApp();
  const isCompared = compareList.some((c) => c.code === program.code);
  const coverSrc = resolveProgramCoverImage(
    program.academy.code,
    program.code,
    program.titleId
  );
  const levelInfo = LEVEL_PILL_STYLES[program.level] ?? {
    label: program.level,
    cls: "bg-slate-100 text-slate-700",
  };
  const durationText =
    program.days < 1 ? `${Math.round(program.days * 8)} Jam` : `${program.days} Hari`;
  const hasOnline = program.formats.includes("ONLINE") || program.formats.includes("HYBRID");
  const formatSummary = hasOnline ? "In-Class / Online" : "In-House / Class";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_22px_-12px_rgba(15,35,66,0.13)] transition hover:-translate-y-0.5 hover:border-[#D4A64A]/70 hover:shadow-md dark:border-white/10 dark:bg-[#102038]">
      <Link
        href={`/program/${program.slug}`}
        className="relative block h-[126px] w-full overflow-hidden bg-slate-100"
      >
        <Image
          src={coverSrc}
          alt={program.titleId}
          fill
          unoptimized={coverSrc.endsWith(".svg")}
          sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-[#EEF3FC] px-2 py-0.5 text-[10.5px] font-bold text-[#1B4B8A] dark:bg-white/10 dark:text-[#93C5FD]">
            {program.academy.shortName}
          </span>
          <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold ${levelInfo.cls}`}>
            {levelInfo.label}
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 font-sans text-[14.5px] font-extrabold leading-snug text-[#0F2342] dark:text-white">
          <Link
            href={`/program/${program.slug}`}
            className="transition hover:text-[#1B4B8A] dark:hover:text-[#F3CB6E]"
          >
            {program.titleId}
          </Link>
        </h3>

        <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {program.taglineId}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {durationText}
          </span>
          <span className="inline-flex items-center gap-1 truncate">
            <Monitor className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{formatSummary}</span>
          </span>
        </div>

        {program.inhousePrice.kind !== "locked" && (
          <p className="mt-2.5 font-sans text-[15px] font-extrabold text-[#0F2342] dark:text-[#F3CB6E]">
            {formatPublishedPrice(program.inhousePrice, true)}
          </p>
        )}

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <Link
            href={`/program/${program.slug}`}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#102A52] px-3 text-xs font-bold text-white transition hover:bg-[#1B4B8A]"
          >
            Lihat Detail
          </Link>
          <button
            type="button"
            onClick={() =>
              toggleCompare({
                id: program.id,
                code: program.code,
                slug: program.slug,
                titleId: program.titleId,
                level: program.level,
                days: program.days,
                academyShort: program.academy.shortName,
                academyColor: program.academy.colorHex,
                inhousePrice: program.inhousePrice,
                publicPrice: program.publicPrice,
                deliverables: program.deliverables,
                topics: program.topics,
              })
            }
            aria-pressed={isCompared}
            className={`inline-flex h-9 items-center justify-center gap-1 rounded-lg border px-2.5 text-xs font-bold transition ${
              isCompared
                ? "border-[#1B4B8A] bg-[#EEF4FF] text-[#1B4B8A]"
                : "border-slate-200 bg-white text-[#0F2342] hover:border-[#D4A039] dark:border-white/15 dark:bg-white/5 dark:text-white"
            }`}
          >
            {isCompared ? (
              <GitCompareArrows className="h-3.5 w-3.5" />
            ) : (
              <Heart className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Bandingkan</span>
          </button>
        </div>
      </div>
    </article>
  );
}
