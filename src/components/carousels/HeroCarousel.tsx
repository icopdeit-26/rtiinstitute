"use client";

import React, { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Pause,
  Play,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export interface HeroSlideDTO {
  id: string;
  badgeId: string | null;
  titleId: string;
  subtitleId: string;
  accentHex: string | null;
  ctaPrimaryJson: { labelId: string; href: string };
  ctaSecondaryJson: { labelId: string; href: string } | null;
}

interface SearchSuggestion {
  code: string;
  slug: string;
  titleId: string;
  academy: { code: string; colorHex: string };
  level: string;
}

interface PreviewMetricRow {
  code: string;
  name: string;
  count: string;
  href: string;
}

const SLIDE_PREVIEW_METRICS: Array<{
  kicker: string;
  docRef: string;
  headline: string;
  meta: string;
  highlightValue: string;
  highlightLabel: string;
  governanceNote: string;
  rows: PreviewMetricRow[];
}> = [
  {
    kicker: "Learning Architecture 2027",
    docRef: "KATALOG RESMI HRD & L&D",
    headline: "Dari In-House Tunggal ke Corporate Partnership",
    meta: "Academy · Program · Flagship",
    highlightValue: "6–21%",
    highlightLabel: "Efisiensi Anggaran Annual Learning Partnership",
    governanceNote: "Silabus 25 elemen terstandar · Laporan evaluasi & sertifikat",
    rows: [
      {
        code: "SBG",
        name: "Banking Sales & Business Growth",
        count: "44 program",
        href: "/program?academy=SBG",
      },
      {
        code: "GRC",
        name: "Governance, Risk & Compliance",
        count: "41 program",
        href: "/program?academy=GRC",
      },
      {
        code: "DTC",
        name: "Digital Banking, AI & Cyber",
        count: "27 program",
        href: "/program?academy=DTC",
      },
    ],
  },
  {
    kicker: "Regulatory Readiness · POJK 17/2026",
    docRef: "KESELARASAN RBB & OJK",
    headline: "Penyelarasan RBB, ALCO, CRMS & ICOFR",
    meta: "POJK 17/2026 · CRMS OJK · ICOFR COSO",
    highlightValue: "4 Tahap",
    highlightLabel: "Metodologi Diagnose → Learn → Apply → Review",
    governanceNote: "Disesuaikan profil risiko & rencana bisnis masing-masing bank",
    rows: [
      {
        code: "FLG-14",
        name: "Strategic Planning & RBB Masterclass",
        count: "3 Hari · Opsi A/B/C",
        href: "/flagship",
      },
      {
        code: "FLG-08",
        name: "Internal Audit & ICOFR Excellence",
        count: "3 Hari · Opsi A/B/C",
        href: "/flagship",
      },
      {
        code: "FLG-09",
        name: "CRMS & Sustainable Banking",
        count: "3 Hari · Opsi A/B/C",
        href: "/flagship",
      },
    ],
  },
  {
    kicker: "Skema Kemitraan Tahunan",
    docRef: "EFISIENSI PENGADAAN L&D",
    headline: "Fleksibel Lintas Divisi · Anggaran Terukur",
    meta: "Multi-Batch 5–8% · Breakeven Calc · Learning Credits",
    highlightValue: "12–60+",
    highlightLabel: "Kredit Pelatihan Lintas Divisi per Tahun",
    governanceNote: "Satu kontrak tahunan · Kepastian jadwal & pelaporan terpusat",
    rows: [
      {
        code: "ESS",
        name: "Essential Partnership (12 Kredit)",
        count: "Efisiensi 6%",
        href: "/harga#kemitraan",
      },
      {
        code: "PRO",
        name: "Professional Partnership (24 Kredit)",
        count: "Efisiensi 10%",
        href: "/harga#kemitraan",
      },
      {
        code: "STR",
        name: "Strategic Partner (60 Kredit)",
        count: "Efisiensi 21%",
        href: "/harga#kemitraan",
      },
    ],
  },
  {
    kicker: "Future Skills & Cyber Resilience",
    docRef: "TRANSFORMASI DIGITAL BANK",
    headline: "Adopsi AI Produktif & Kepatuhan PTIBU",
    meta: "AI Governance · POJK 11/2022 · UU PDP",
    highlightValue: "Hands-On",
    highlightLabel: "Studi Kasus Perbankan & Deliverable Siap Pakai",
    governanceNote: "Kertas kerja operasional & action plan 30-60-90 hari",
    rows: [
      {
        code: "FLG-10",
        name: "AI for Banking Professionals",
        count: "2 Hari Hands-On",
        href: "/program?q=AI",
      },
      {
        code: "FLG-11",
        name: "Cybersecurity & Digital Resilience",
        count: "2 Hari + Tabletop",
        href: "/program?q=Cyber",
      },
      {
        code: "GRC-35",
        name: "Kepatuhan UU No. 27/2022 (PDP)",
        count: "Tier I2 · 2 Hari",
        href: "/program?q=PDP",
      },
    ],
  },
];

function renderInstitutionalHeadline(title: string) {
  const sentences = title
    .split(/(?<=\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length >= 2) {
    const lead = sentences.slice(0, -1).join(" ");
    const highlight = sentences[sentences.length - 1];
    return (
      <>
        {lead}{" "}
        <span className="italic text-[#1B4B8A] dark:text-[#D4B474]">{highlight}</span>
      </>
    );
  }

  return title;
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

export function HeroCarousel({ slides, stats, academyCounts }: { slides: HeroSlideDTO[]; stats?: { academies: number; programs: number; flagships: number; levels: number }; academyCounts?: Record<string, number> }) {
  const router = useRouter();
  const { locale } = useApp();
  const isEn = locale === "en";
  const prefersReduced = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );
  const [isPaused, setIsPaused] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggest, setShowSuggest] = useState(false);

  const [autoplay] = useState(() => Autoplay({
    delay: 7000, playOnInit: false, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true,
  }));

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "start" },
    prefersReduced ? [] : [autoplay]
  );

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const togglePause = useCallback(() => {
    if (isPaused) {
      autoplay.play();
      setIsPaused(false);
    } else {
      autoplay.stop();
      setIsPaused(true);
    }
  }, [autoplay, isPaused]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") emblaApi?.scrollPrev();
    if (e.key === "ArrowRight") emblaApi?.scrollNext();
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/catalog/programs?q=${encodeURIComponent(trimmed)}&pageSize=6`,
          { signal: controller.signal },
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.items ?? []);
        }
      } catch {
        // ignore search error
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = query.trim() ? `/program?q=${encodeURIComponent(query.trim())}` : "/program";
    setShowSuggest(false);
    router.push(target);
  };

  const quickQueries = ["POJK 17/2026 RBB", "ICOFR", "CRMS", "APU PPT", "CASA", "AI Banking"];
  const activePreview =
    SLIDE_PREVIEW_METRICS[selectedIndex % SLIDE_PREVIEW_METRICS.length] ??
    SLIDE_PREVIEW_METRICS[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Sorotan Utama RTI Institute"
      onKeyDown={handleKeyDown}
      className="relative overflow-hidden border-b border-[var(--border-subtle)] rti-hero-boardroom"
    >
      {/* Subtle Architectural Drafting Grid */}
      <div className="pointer-events-none absolute inset-0 rti-arch-grid-light" />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-9 sm:px-6 lg:px-8 lg:pb-12 lg:pt-11">
        {/* grid-cols-1 (minmax(0,1fr)) + min-w-0 keep the slide track from widening the column on phones. */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Sovereign Editorial Copy + HRD Governance Value Props */}
          <div className="min-w-0 lg:col-span-7">
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex">
                {slides.map((slide, idx) => {
                  // One h1 per page: later slides use h2 with the same styling.
                  const Heading = idx === 0 ? "h1" : "h2";
                  return (
                  <div
                    key={slide.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Slide ${idx + 1} dari ${slides.length}`}
                    className="min-w-0 flex-[0_0_100%] pr-2"
                  >
                    {slide.badgeId && (
                      <div className="inline-flex items-center gap-2.5">
                        <span className="h-[2px] w-7 bg-[#A8843E]" aria-hidden="true" />
                        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1B4B8A] dark:text-[#D4B474]">
                          {isEn && idx === 0
                            ? "2027 Financial Services Learning Catalog"
                            : slide.badgeId}
                        </span>
                      </div>
                    )}

                    <Heading className="mt-4 text-3xl font-semibold leading-[1.12] tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[44px] xl:text-[48px]">
                      {idx === 0 ? (isEn ? "Banking Training & Workforce Competency Development" : "Training Perbankan & Pengembangan Kompetensi SDM Bank") : renderInstitutionalHeadline(slide.titleId)}
                    </Heading>

                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15.5px]">
                      {isEn && idx === 0
                        ? "In-house training, regulatory readiness and annual learning partnerships for Indonesian banks and financial institutions."
                        : idx === 0 ? "Solusi in-house training, pengembangan kompetensi berbasis kebutuhan bisnis dan regulasi, serta kemitraan pembelajaran tahunan untuk bank dan LJK." : slide.subtitleId.replace(/\b306\b/g, stats ? String(stats.programs) : "beragam")}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3 [&>a]:max-w-full">
                      <Link
                        href={idx === 0 ? "/kontak#quick-inquiry" : slide.ctaPrimaryJson.href}
                        className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-6 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528] dark:hover:bg-[#E2C78E]"
                      >
                        {idx === 0 ? (isEn ? "Request a Consultation" : "Ajukan Konsultasi") : slide.ctaPrimaryJson.labelId.replace(/\b306\b/g, stats ? String(stats.programs) : "beragam")}
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </Link>
                      {(idx === 0 || slide.ctaSecondaryJson) && (
                        <Link
                          href={idx === 0 ? "/program" : (slide.ctaSecondaryJson?.href ?? "/program")}
                          className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A] hover:bg-[var(--surface)]"
                        >
                          {idx === 0 ? (isEn ? "Explore Programs" : "Cari Program") : slide.ctaSecondaryJson?.labelId}
                        </Link>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>

            {/* Structured Bank HRD & Procurement Assurance Ledger */}
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[var(--border-subtle)]">
              <div className="sm:pr-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--gold)]">
                  {isEn ? "Regulatory Alignment" : "Keselarasan Regulasi"}
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                  POJK 17/2026 · CRMS · ICOFR
                </p>
              </div>
              <div className="sm:px-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--gold)]">
                  {isEn ? "Curriculum Architecture" : "Arsitektur Kurikulum"}
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                  {stats ? `${stats.academies} Academy · ${stats.programs} ${isEn ? "Programs" : "Program"} · ${stats.levels} Level` : (isEn ? "Specialist Academies · 4 Levels" : "Academy Spesialis · 4 Level")}
                </p>
              </div>
              <div className="sm:pl-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--gold)]">
                  {isEn ? "Bank Procurement Standard" : "Standar Pengadaan Bank"}
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                  {isEn ? "Draft target: 24 working hours" : "Target draft: 24 jam kerja"}
                </p>
              </div>
            </div>

            {/* Disciplined Slide Controls */}
            <div className="mt-6 flex items-center justify-between gap-4">
              <div className="flex max-w-[220px] flex-1 items-center gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => emblaApi?.scrollTo(i)}
                    aria-label={`Pilih slide ${i + 1}`}
                    aria-current={i === selectedIndex ? "true" : undefined}
                    className="group flex h-6 flex-1 items-center"
                  >
                    <span
                      className={`block h-[2.5px] w-full transition-all duration-300 ${
                        i === selectedIndex
                          ? "bg-[#0B1F3A] dark:bg-[#D4B474]"
                          : "bg-[var(--border-strong)] group-hover:bg-[#1B4B8A]/50"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePause}
                  aria-label={
                    isPaused
                      ? "Lanjutkan putar otomatis carousel"
                      : "Jeda putar otomatis carousel"
                  }
                  className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--card-bg)] px-3 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                  <span>{isPaused ? "Putar" : "Jeda"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollPrev()}
                  aria-label="Slide sebelumnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollNext()}
                  aria-label="Slide berikutnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Boardroom Curriculum Dossier Card with Authentic Executive Photo */}
          <div className="hidden lg:col-span-5 lg:block">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedIndex}
                initial={{ opacity: 0.65, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.65, y: -4 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <div className="overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--card-bg)] shadow-lg shadow-[#0B1F3A]/8">
                  {/* Editorial Boardroom Photography Banner */}
                  <div className="relative h-32 w-full overflow-hidden bg-[#0B1F3A]">
                    <Image
                      src="/brand/executive-boardroom.jpg"
                      alt="Ruang pembelajaran eksekutif perbankan RTI Institute"
                      fill
                      priority
                      sizes="(min-width: 1024px) 42vw, 100vw"
                      className="object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/92 via-[#0B1F3A]/45 to-[#0B1F3A]/15" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-5 pb-3.5">
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#E2C78E]">
                          {activePreview.kicker}
                        </p>
                        <p className="mt-0.5 font-editorial text-[17px] font-semibold leading-snug text-white">
                          {activePreview.headline}
                        </p>
                      </div>
                    </div>
                    <span className="absolute right-4 top-3.5 rounded border border-white/25 bg-[#0B1F3A]/75 px-2.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                      {activePreview.docRef}
                    </span>
                  </div>

                  {/* Structured Dossier Body */}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 pb-3 text-[11px] font-semibold text-[var(--text-secondary)]">
                      <span>{selectedIndex % SLIDE_PREVIEW_METRICS.length === 0 ? (stats ? `${stats.academies} Academy · ${stats.programs} Program · ${stats.flagships} Flagship` : "Academy · Program · Flagship") : activePreview.meta}</span>
                      <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--gold)]" />
                    </div>

                    {/* Tabular Clickable Program Index */}
                    <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                      {activePreview.rows.map((row) => (
                        <Link
                          key={row.code}
                          href={row.href}
                          className="group flex items-center justify-between gap-3 py-2.5 transition hover:bg-[var(--surface)] -mx-2 px-2 rounded-md"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="inline-flex w-14 shrink-0 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--surface)] py-0.5 font-mono text-[10px] font-bold text-[#0B1F3A] dark:text-[#E2C78E]">
                              {row.code}
                            </span>
                            <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--royal)]">
                              {row.name}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="tabular-nums whitespace-nowrap text-xs font-bold text-[#1B4B8A] dark:text-[#D4B474]">
                              {selectedIndex % SLIDE_PREVIEW_METRICS.length === 0 ? (academyCounts?.[row.code] !== undefined ? `${academyCounts[row.code]} program` : "Lihat program") : row.count}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-[var(--royal)]" />
                          </div>
                        </Link>
                      ))}
                    </div>

                    {/* Sovereign Navy Key Governance Metric Box */}
                    <div className="mt-4 flex items-center justify-between gap-4 rounded-lg bg-[#0B1F3A] px-4 py-3 text-white">
                      <div>
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-editorial text-2xl font-semibold text-[#E2C78E] tabular-nums">
                            {activePreview.highlightValue}
                          </span>
                          <span className="text-[11px] font-medium text-slate-200">
                            {activePreview.highlightLabel}
                          </span>
                        </div>
                        <p className="mt-1 text-[10.5px] text-slate-300/85">
                          {activePreview.governanceNote}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-3 text-[11px] text-[var(--text-secondary)]">
                      <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--teal)]" />
                        <span className="truncate">Struktur investasi terstandar &amp; transparan</span>
                      </span>
                      <Link
                        href="/program"
                        className="shrink-0 whitespace-nowrap font-bold text-[#0B1F3A] transition hover:text-[#1B4B8A] dark:text-[#E2C78E]"
                      >
                        {stats ? `${stats.programs} ${isEn ? "Programs" : "Program"}` : (isEn ? "Browse Programs" : "Lihat Program")} →
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Structured Enterprise Program Finder Bar */}
        <div className="relative mt-8">
          <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--card-bg)] p-2.5 shadow-sm">
            <form onSubmit={onSearchSubmit} className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="hero-program-search" className="sr-only">
                Cari program, regulasi, atau kebutuhan kompetensi unit kerja Anda
              </label>
              <div className="relative flex flex-1 items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  id="hero-program-search"
                  type="search"
                  value={query}
                  onFocus={() => setShowSuggest(true)}
                  onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSuggestions([]);
                    setShowSuggest(true);
                  }}
                  placeholder={
                    isEn
                      ? "Search programs, OJK regulations, or division competency needs (POJK 17/2026, ICOFR, CRMS, CASA)..."
                      : "Cari judul program, kode regulasi, atau kebutuhan kompetensi divisi (POJK 17/2026, ICOFR, CRMS, CASA)..."
                  }
                  className="h-11 w-full rounded-lg border border-transparent bg-[var(--surface)] pl-10 pr-4 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] transition focus:border-[var(--royal)]/45 focus:bg-[var(--card-bg)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-6 text-sm font-semibold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                {isEn ? "Search Catalog" : "Cari di Katalog"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {showSuggest && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--card-bg)] shadow-2xl">
                {suggestions.map((item) => (
                  <Link
                    key={item.code}
                    href={`/program/${item.slug}`}
                    className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3 text-left transition last:border-b-0 hover:bg-[var(--surface)]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="shrink-0 whitespace-nowrap rounded px-2 py-0.5 font-mono text-[11px] font-bold text-white"
                        style={{ backgroundColor: item.academy.colorHex }}
                      >
                        {item.code}
                      </span>
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {item.titleId}
                      </p>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                      {item.level}
                    </span>
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-1 pt-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-[var(--text-secondary)]">
                  {isEn ? "HRD Priority Topics:" : "Topik Prioritas HRD:"}
                </span>
                {quickQueries.map((tag) => (
                  <Link
                    key={tag}
                    href={`/program?q=${encodeURIComponent(tag)}`}
                    className="whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
              <span className="hidden items-center gap-1.5 whitespace-nowrap text-[11px] font-medium text-[var(--text-secondary)] md:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--teal)]" />
                {isEn
                  ? "Filter by Academy, Competency Level & OJK Regulation"
                  : "Filter berdasarkan Academy, Level & Regulasi OJK"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
