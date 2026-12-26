"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Cog,
  Headphones,
  Landmark,
  Laptop,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from "lucide-react";
import type { PublicProgramCardDTO } from "@/lib/catalog/queries";
import { dispatchAnalyticsEvent } from "@/lib/analytics/events";
import { CATALOG_CATEGORIES } from "@/lib/catalog/categories";
import { useApp } from "@/components/providers/AppProviders";
import { Modal } from "@/components/shared/Modal";
import { ProgramCard } from "./ProgramCard";

interface Facets {
  academies: Array<{
    code: string;
    slug: string;
    nameId: string;
    shortName: string;
    colorHex: string;
    _count: { programs: number };
  }>;
  segments: Array<{ slug: string; nameId: string; status: string }>;
  regulations: Array<{ code: string; title: string }>;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "bisnis-sales": BarChart3,
  operasional: Cog,
  "grc-risiko": ShieldCheck,
  "pengembangan-sdm": Users,
  "customer-experience": Star,
  "digital-teknologi": Laptop,
};

const LEVEL_OPTIONS = [
  {
    value: "BASIC",
    badge: "Basic",
    sub: "(Pemula)",
    pillClass: "bg-[#E9F3FF] text-[#175599]",
  },
  {
    value: "INTERMEDIATE",
    badge: "Intermediate",
    sub: "(Menengah)",
    pillClass: "bg-[#FDF3DF] text-[#7E5F22]",
  },
  {
    value: "ADVANCED",
    badge: "Advanced",
    sub: "(Lanjutan)",
    pillClass: "bg-[#E8F6EE] text-[#1D7346]",
  },
  {
    value: "EXECUTIVE",
    badge: "Executive",
    sub: "(Eksekutif)",
    pillClass: "bg-[#EEF1F7] text-[#0F2342]",
  },
];

const FORMAT_OPTIONS = [
  { value: "PUBLIC", label: "In-Class / Tatap Muka" },
  { value: "ONLINE", label: "Virtual / Live Online" },
  { value: "HYBRID", label: "Blended Learning" },
  { value: "INHOUSE", label: "In-House / Customized" },
];

const DURATION_OPTIONS = [
  { value: "lte1", label: "≤ 1 Hari" },
  { value: "2", label: "2 Hari" },
  { value: "3to5", label: "3 – 5 Hari" },
  { value: "gt5", label: "> 5 Hari" },
];

function parseListParam(val: string | null): string[] {
  if (!val) return [];
  return val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildPaginationPages(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  if (current <= 4) {
    pages.push(2, 3, 4, 5, "ellipsis", total);
  } else if (current >= total - 3) {
    pages.push("ellipsis", total - 4, total - 3, total - 2, total - 1, total);
  } else {
    pages.push("ellipsis", current - 1, current, current + 1, "ellipsis", total);
  }
  return pages;
}

export function ProgramExplorerClient({
  initialItems,
  total,
  page,
  totalPages,
  facets,
  allowPriceSort,
}: {
  initialItems: PublicProgramCardDTO[];
  total: number;
  page: number;
  totalPages: number;
  facets: Facets;
  allowPriceSort: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { savedPrograms, toggleSaved, locale } = useApp();
  const isEn = locale === "en";

  const [view, setView] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const activeQuery = searchParams.get("q") ?? "";
  const requestedTopic = activeQuery.trim().slice(0, 220);
  const customTopicHref = requestedTopic
    ? `/request-tema?${new URLSearchParams({ topic: requestedTopic }).toString()}#custom-topic-form`
    : "/request-tema#custom-topic-form";
  const focusSearch = searchParams.get("focus") === "search";

  useEffect(() => {
    if (focusSearch) searchInput.current?.focus();
  }, [focusSearch]);

  const selectedCategories = parseListParam(searchParams.get("category"));
  const selectedLevels = parseListParam(searchParams.get("level"));
  const selectedFormats = parseListParam(searchParams.get("format"));
  const selectedDurations = parseListParam(searchParams.get("duration"));
  const activeAcademy = searchParams.get("academy") || "";
  const activeSegment = searchParams.get("segment") || "";
  const activeRegulation = searchParams.get("regulation") || "";
  const activeFlagship = searchParams.get("flagship") || "";
  const activeRequirement = searchParams.get("mandatory");
  const requestedSort = searchParams.get("sort");
  const activeSort = !allowPriceSort && requestedSort?.startsWith("price_") ? "relevance" : requestedSort || "relevance";

  // Live program count per category derived from facets.academies
  const categoryCounts = useMemo(() => {
    const academyMap = new Map(
      facets.academies.map((a) => [a.code.toUpperCase(), a._count.programs])
    );
    const counts: Record<string, number> = {};
    for (const cat of CATALOG_CATEGORIES) {
      counts[cat.key] = cat.academyCodes.reduce(
        (sum, code) => sum + (academyMap.get(code) ?? 0),
        0
      );
    }
    return counts;
  }, [facets.academies]);

  // Teks pencarian tidak dikirim karena dapat memuat data pribadi; hanya fakta bahwa pencarian terjadi.
  const searchKey = searchParams.get("q")?.trim() ?? "";
  const filterCount = [...searchParams.keys()].filter((key) => !["q", "page", "sort", "focus"].includes(key)).length;
  useEffect(() => {
    if (!searchKey && filterCount === 0) return;
    // Ditunda satu siklus agar pendengar analitik di layout sudah terpasang pada muatan pertama.
    const timer = setTimeout(() => dispatchAnalyticsEvent("training_search", { has_keyword: Boolean(searchKey), filter_count: filterCount }), 0);
    return () => clearTimeout(timer);
  }, [searchKey, filterCount]);

  function updateParam(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("focus");
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `/program?${qs}` : "/program");
  }

  function toggleMultiParam(key: string, value: string, currentList: string[]) {
    const exists = currentList.includes(value);
    const nextList = exists
      ? currentList.filter((item) => item !== value)
      : [...currentList, value];
    updateParam({
      [key]: nextList.length > 0 ? nextList.join(",") : null,
      ...(key === "category" ? { academy: null } : {}),
    });
  }

  function selectSingleCategoryTab(catKey: string | null) {
    updateParam({
      category: catKey,
      academy: null,
    });
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = searchInput.current?.value.trim() || "";
    if (searchInput.current) searchInput.current.value = query;
    updateParam({ q: query || null });
  }

  function clearAll() {
    if (searchInput.current) searchInput.current.value = "";
    router.push("/program");
  }

  const hasFilters = Boolean(
    searchParams.get("q") ||
      selectedCategories.length > 0 ||
      selectedLevels.length > 0 ||
      selectedFormats.length > 0 ||
      selectedDurations.length > 0 ||
      activeAcademy ||
      activeSegment ||
      activeRegulation ||
      activeFlagship ||
      activeRequirement
  );

  const isAllTabActive = selectedCategories.length === 0 && !activeAcademy;
  const paginationItems = buildPaginationPages(page, totalPages);

  return (
    <div className="bg-[#F6F8FC] pb-16 dark:bg-[#07101D]">
      {/* 1. Floating 7-Category Icon Strip overlapping the bottom of the Hero */}
      <div className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200/85 bg-white p-3 shadow-[0_12px_32px_-12px_rgba(15,35,66,0.16)] dark:border-white/10 dark:bg-[#0E1E36]">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {/* Tab 1: Semua Program */}
            <button
              type="button"
              onClick={() => selectSingleCategoryTab(null)}
              className={`group flex flex-col items-center justify-center rounded-xl border px-3 py-3.5 text-center transition ${
                isAllTabActive
                  ? "border-[#DFB252] bg-[#FDF8EC] text-[#0F2342] shadow-xs dark:bg-[#D4A039]/15 dark:text-white"
                  : "border-slate-200/80 bg-white text-[#1E3354] hover:border-[#D4A039]/60 hover:bg-slate-50 dark:border-white/10 dark:bg-[#102038] dark:text-slate-200"
              }`}
            >
              <Landmark
                className={`h-6 w-6 stroke-[1.6] ${
                  isAllTabActive
                    ? "text-[#C99632]"
                    : "text-[#173664] group-hover:text-[#C99632] dark:text-[#93C5FD]"
                }`}
              />
              <span className="mt-2 text-[11.5px] font-bold leading-tight">
                Semua Program
              </span>
            </button>

            {/* Tabs 2–7: 6 Banking Categories */}
            {CATALOG_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.key] ?? Landmark;
              const isActive =
                selectedCategories.length === 1 && selectedCategories[0] === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => selectSingleCategoryTab(isActive ? null : cat.key)}
                  className={`group flex flex-col items-center justify-center rounded-xl border px-3 py-3.5 text-center transition ${
                    isActive
                      ? "border-[#DFB252] bg-[#FDF8EC] text-[#0F2342] shadow-xs dark:bg-[#D4A039]/15 dark:text-white"
                      : "border-slate-200/80 bg-white text-[#1E3354] hover:border-[#D4A039]/60 hover:bg-slate-50 dark:border-white/10 dark:bg-[#102038] dark:text-slate-200"
                  }`}
                >
                  <Icon
                    className={`h-6 w-6 stroke-[1.6] ${
                      isActive
                        ? "text-[#C99632]"
                        : "text-[#173664] group-hover:text-[#C99632] dark:text-[#93C5FD]"
                    }`}
                  />
                  <span className="mt-2 text-[11.5px] font-bold leading-tight">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Search Bar */}
      <div className="mx-auto mt-5 max-w-7xl px-4 sm:px-6 lg:px-8">
        <form onSubmit={handleSearch} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              id="catalog-search"
              key={activeQuery}
              ref={searchInput}
              defaultValue={activeQuery}
              maxLength={120}
              aria-label="Cari program pelatihan"
              placeholder="Cari program (mis. LCR, Risk, APU PPT, Customer Experience...)"
              className="h-12 w-full scroll-mt-24 rounded-xl border border-slate-200/90 bg-white pl-11 pr-4 text-sm text-[#0F2342] shadow-xs placeholder:text-slate-400 focus:border-[#D4A039] focus:outline-none dark:border-white/10 dark:bg-[#102038] dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="h-12 flex-1 rounded-xl bg-[#102A52] px-8 text-sm font-bold text-white shadow-xs transition hover:bg-[#1B4B8A] sm:flex-none"
            >
              Cari
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              aria-expanded={mobileFiltersOpen}
              aria-controls="catalog-filters"
              className="inline-flex h-12 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-[#0F2342] lg:hidden dark:border-white/15 dark:bg-[#102038] dark:text-white"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </button>
          </div>
        </form>
        <div role="group" aria-label="Filter kebutuhan pelatihan" className="mt-3 flex flex-wrap gap-2">
          {[
            { value: "annual", label: "Wajib Tahunan", color: "border-rose-800 bg-rose-800 text-white hover:bg-rose-900" },
            { value: "supporting", label: "Mendukung Program Tahunan", color: "border-amber-300 bg-amber-100 text-amber-950 hover:bg-amber-200" },
            { value: "bi", label: "Ketentuan BI", color: "border-indigo-800 bg-indigo-800 text-white hover:bg-indigo-900" },
          ].map(({ value, label, color }) => (
            <button
              key={value}
              type="button"
              aria-pressed={activeRequirement === value}
              onClick={() => updateParam({ mandatory: activeRequirement === value ? null : value })}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-xs font-bold ${color} ${activeRequirement === value ? "ring-2 ring-current ring-inset" : ""}`}
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              {label}
              {activeRequirement === value && <X className="size-3.5" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Main Split: Left Filter Sidebar + Right Results Grid */}
      <div className="mx-auto mt-7 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-7 lg:grid-cols-12">
          {/* LEFT SIDEBAR */}
          <aside
            id="catalog-filters"
            aria-label="Filter Program"
            className={`space-y-5 lg:col-span-3 ${
              mobileFiltersOpen ? "block" : "hidden lg:block"
            }`}
          >
            {/* Filter Card */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_-12px_rgba(15,35,66,0.12)] dark:border-white/10 dark:bg-[#102038]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
                <h2 className="font-sans text-[15px] font-extrabold text-[#0F2342] dark:text-white">
                  Filter Program
                </h2>
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={!hasFilters}
                  className="text-xs font-semibold text-[#1B4B8A] transition hover:underline disabled:opacity-45 dark:text-[#93C5FD]"
                >
                  Reset
                </button>
              </div>

              {/* Kategori */}
              <div className="mt-4">
                <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-slate-100">
                  Kategori
                </h3>
                <div className="mt-2.5 space-y-2">
                  {CATALOG_CATEGORIES.map((cat) => {
                    const checked = selectedCategories.includes(cat.key);
                    return (
                      <label
                        key={cat.key}
                        className="flex cursor-pointer items-center justify-between gap-2 text-xs text-slate-700 hover:text-[#0F2342] dark:text-slate-300"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleMultiParam("category", cat.key, selectedCategories)
                            }
                            className="h-4 w-4 rounded border-slate-300 accent-[#102A52]"
                          />
                          <span className={checked ? "font-bold text-[#0F2342] dark:text-white" : ""}>
                            {cat.label}
                          </span>
                        </span>
                        <span className="tabular-nums text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          ({categoryCounts[cat.key] ?? 0})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Level Program */}
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/10">
                <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-slate-100">
                  Level Program
                </h3>
                <div className="mt-2.5 space-y-2.5">
                  {LEVEL_OPTIONS.map((lvl) => {
                    const checked = selectedLevels.includes(lvl.value);
                    return (
                      <label
                        key={lvl.value}
                        className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleMultiParam("level", lvl.value, selectedLevels)
                          }
                          className="h-4 w-4 rounded border-slate-300 accent-[#102A52]"
                        />
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-bold ${lvl.pillClass}`}
                        >
                          {lvl.badge}
                        </span>
                        <span className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300">
                          {lvl.sub}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Format Pelatihan */}
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/10">
                <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-slate-100">
                  Format Pelatihan
                </h3>
                <div className="mt-2.5 space-y-2">
                  {FORMAT_OPTIONS.map((fmt) => {
                    const checked = selectedFormats.includes(fmt.value);
                    return (
                      <label
                        key={fmt.value}
                        className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-700 hover:text-[#0F2342] dark:text-slate-300"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleMultiParam("format", fmt.value, selectedFormats)
                          }
                          className="h-4 w-4 rounded border-slate-300 accent-[#102A52]"
                        />
                        <span className={checked ? "font-bold text-[#0F2342] dark:text-white" : ""}>
                          {fmt.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Durasi */}
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/10">
                <h3 className="font-sans text-xs font-extrabold text-[#0F2342] dark:text-slate-100">
                  Durasi
                </h3>
                <div className="mt-2.5 space-y-2">
                  {DURATION_OPTIONS.map((dur) => {
                    const checked = selectedDurations.includes(dur.value);
                    return (
                      <label
                        key={dur.value}
                        className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-700 hover:text-[#0F2342] dark:text-slate-300"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleMultiParam("duration", dur.value, selectedDurations)
                          }
                          className="h-4 w-4 rounded border-slate-300 accent-[#102A52]"
                        />
                        <span className={checked ? "font-bold text-[#0F2342] dark:text-white" : ""}>
                          {dur.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Consultation Callout Box */}
            <div className="rounded-2xl border border-slate-200/85 bg-[#FAF8F2] p-5 shadow-[0_6px_22px_-12px_rgba(15,35,66,0.1)] dark:border-white/10 dark:bg-[#102038]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF2D6] text-[#C99632] dark:bg-[#D4A039]/15">
                  <Headphones className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-sans text-[14.5px] font-extrabold leading-snug text-[#0F2342] dark:text-white">
                    Butuh Rekomendasi Program?
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Konsultasikan kebutuhan pengembangan SDM bank Anda dengan tim kami.
              </p>
              <Link
                href="/kontak"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#DFB252] via-[#CFA03F] to-[#BD8C2F] px-4 text-xs font-extrabold text-[#0E2240] shadow-sm transition hover:brightness-105"
              >
                Konsultasi Sekarang
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>

          {/* RIGHT RESULTS COLUMN */}
          <div className="lg:col-span-9">
            <h2 className="sr-only">Hasil katalog program</h2>
            {/* Results Toolbar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Menampilkan{" "}
                <strong className="font-extrabold text-[#0F2342] dark:text-white">
                  {initialItems.length}
                </strong>{" "}
                dari{" "}
                <strong className="font-extrabold text-[#0F2342] dark:text-white">
                  {total}
                </strong>{" "}
                program
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <button type="button" aria-haspopup="dialog" onClick={() => setSavedOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F2342] hover:border-[#D4A039] dark:border-white/15 dark:bg-[#102038] dark:text-white">
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  Tersimpan ({savedPrograms.length})
                </button>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="sort-programs"
                    className="text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Urutkan:
                  </label>
                  <select
                    id="sort-programs"
                    value={activeSort}
                    onChange={(e) => updateParam({ sort: e.target.value })}
                    className="h-9 rounded-lg border border-slate-200/90 bg-white px-3 text-xs font-semibold text-[#0F2342] shadow-2xs focus:border-[#D4A039] focus:outline-none dark:border-white/15 dark:bg-[#102038] dark:text-white"
                  >
                    <option value="relevance">Paling Relevan</option>
                    {allowPriceSort && <option value="price_asc">Harga Terendah</option>}
                    {allowPriceSort && <option value="price_desc">Harga Tertinggi</option>}
                    <option value="duration_asc">Durasi Tersingkat</option>
                    <option value="newest">Terbaru 2027</option>
                  </select>
                </div>

                <div className="inline-flex overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-2xs dark:border-white/15 dark:bg-[#102038]">
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    aria-label="Tampilan grid"
                    aria-pressed={view === "grid"}
                    className={`flex h-9 w-9 items-center justify-center transition ${
                      view === "grid"
                        ? "bg-[#102A52] text-white"
                        : "text-slate-600 hover:text-[#0F2342] dark:text-slate-300"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    aria-label="Tampilan daftar"
                    aria-pressed={view === "list"}
                    className={`flex h-9 w-9 items-center justify-center transition ${
                      view === "list"
                        ? "bg-[#102A52] text-white"
                        : "text-slate-600 hover:text-[#0F2342] dark:text-slate-300"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Deep-Link Filter Pills (academy / segment / regulation / search) */}
            {(activeAcademy || activeSegment || activeRegulation || searchParams.get("q")) && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {searchParams.get("q") && (
                  <button
                    type="button"
                    onClick={() => updateParam({ q: null })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#0F2342] hover:border-[#D4A039]"
                  >
                    Pencarian: &ldquo;{searchParams.get("q")}&rdquo;
                    <X className="h-3 w-3 text-slate-400" />
                  </button>
                )}
                {activeAcademy && (
                  <button
                    type="button"
                    onClick={() => updateParam({ academy: null })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#0F2342] hover:border-[#D4A039]"
                  >
                    Academy: {activeAcademy}
                    <X className="h-3 w-3 text-slate-400" />
                  </button>
                )}
                {activeSegment && (
                  <button
                    type="button"
                    onClick={() => updateParam({ segment: null })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#0F2342] hover:border-[#D4A039]"
                  >
                    Segmen: {activeSegment}
                    <X className="h-3 w-3 text-slate-400" />
                  </button>
                )}
                {activeRegulation && (
                  <button
                    type="button"
                    onClick={() => updateParam({ regulation: null })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#0F2342] hover:border-[#D4A039]"
                  >
                    Regulasi: {activeRegulation}
                    <X className="h-3 w-3 text-slate-400" />
                  </button>
                )}
              </div>
            )}

            {/* Program Cards Grid / Empty State */}
            {initialItems.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-8 text-center shadow-xs sm:px-10 sm:py-12 dark:border-white/10 dark:bg-[#102038]">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#A8843E]/15 text-[var(--gold-ink)]">
                  <Search aria-hidden="true" className="h-6 w-6" />
                </div>
                <h2 className="mt-4 font-sans text-lg font-extrabold text-[#0F2342] dark:text-white">
                  {isEn ? "Haven't found the right training program?" : "Belum menemukan pelatihan yang sesuai?"}
                </h2>
                <p className="mx-auto mt-2 max-w-md break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {requestedTopic
                    ? (isEn ? <>No programs match &ldquo;{requestedTopic}&rdquo; with your current filters.</> : <>Belum ada program yang sesuai dengan &ldquo;{requestedTopic}&rdquo; pada filter saat ini.</>)
                    : (isEn ? "No programs match your current filters." : "Belum ada program yang sesuai. Coba ubah pilihan pencarian Anda.")}
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {isEn
                    ? "RTI Institute can design a custom syllabus, recommend trainers, and prepare an initial proposal for your institution."
                    : "Ceritakan kebutuhan tim Anda. Kami dapat membantu menyusun silabus, memilih trainer, dan menyiapkan penawaran awal."}
                </p>
                <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
                  <Link
                    href={customTopicHref}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#D4A039] px-5 py-2.5 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#EBC266] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A8843E]"
                  >
                    {isEn ? "Request a Custom Training Topic" : "Ajukan Tema Pelatihan Khusus"}
                    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </Link>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#0F2342] transition hover:border-[#A8843E] dark:border-white/20 dark:text-white"
                  >
                    {isEn ? "Reset All Filters" : "Reset Semua Filter"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div
                  className={
                    view === "grid"
                      ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
                      : "flex flex-col gap-4"
                  }
                >
                  {initialItems.map((program) => (
                    <ProgramCard key={program.id} program={program} view={view} />
                  ))}
                </div>

                {/* Numbered Pagination */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Navigasi halaman katalog"
                    className="mt-10 flex flex-wrap items-center justify-center gap-1.5"
                  >
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => updateParam({ page: String(page - 1) })}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F2342] shadow-2xs transition hover:border-[#D4A039] disabled:opacity-45 dark:border-white/15 dark:bg-[#102038] dark:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Sebelumnya
                    </button>

                    {paginationItems.map((item, idx) =>
                      item === "ellipsis" ? (
                        <span
                          key={`ellipsis-${idx}`}
                          className="inline-flex h-9 w-8 items-center justify-center text-xs font-bold text-slate-400"
                        >
                          &hellip;
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => updateParam({ page: String(item) })}
                          aria-current={item === page ? "page" : undefined}
                          className={`inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg border px-2.5 text-xs font-bold transition ${
                            item === page
                              ? "border-[#102A52] bg-[#102A52] text-white shadow-xs"
                              : "border-slate-200 bg-white text-[#0F2342] hover:border-[#D4A039] dark:border-white/15 dark:bg-[#102038] dark:text-white"
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => updateParam({ page: String(page + 1) })}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F2342] shadow-2xs transition hover:border-[#D4A039] disabled:opacity-45 dark:border-white/15 dark:bg-[#102038] dark:text-white"
                    >
                      Berikutnya
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {savedOpen && (
        <Modal label="Program Tersimpan" onClose={() => setSavedOpen(false)} className="grid place-items-center bg-[#071528]/55 p-4 backdrop-blur-xs">
          <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[var(--card-bg)] p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold">Program Tersimpan</h2>
              <button type="button" aria-label="Tutup program tersimpan" onClick={() => setSavedOpen(false)} className="grid h-10 w-10 place-items-center rounded-lg hover:bg-[var(--surface-muted)]">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {savedPrograms.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--text-secondary)]">Pilih Simpan pada program yang Anda minati. Program tersebut akan muncul di sini.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
                {savedPrograms.map((program) => (
                  <li key={program.code} className="flex items-center justify-between gap-3 py-3">
                    <Link href={`/program/${encodeURIComponent(program.slug ?? program.code)}`} onClick={() => setSavedOpen(false)} className="min-w-0 break-words text-sm font-semibold hover:underline">
                      {program.title}
                      {program.title !== program.code && <span className="mt-0.5 block font-mono text-xs text-[var(--text-secondary)]">{program.code}</span>}
                    </Link>
                    <button type="button" aria-label={`Hapus ${program.title} dari tersimpan`} onClick={() => toggleSaved(program)}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-[var(--surface-muted)]">
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
