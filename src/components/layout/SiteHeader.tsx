"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Menu as MenuIcon,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import type { NavMenuItem, SiteSettings } from "@/lib/cms/settings";
import { useApp } from "@/components/providers/AppProviders";

export interface HeaderAcademyLink {
  code: string;
  slug: string;
  shortName: string;
  colorHex: string;
  programCount: number;
}

const SERVICE_LINKS = [
  {
    label: "HRD Training Planner (Interaktif)",
    desc: "Petakan kebutuhan & dapatkan rekomendasi dari 306 program",
    href: "/hrd-planner",
  },
  {
    label: "Solusi HRD & Corporate University",
    desc: "10 solusi TNA, Competency Gap, Training Plan & Evaluasi",
    href: "/solusi-hrd-bank",
  },
  {
    label: "In-House Training Perbankan",
    desc: "Kurikulum custom 25–30 peserta/batch & studi kasus bank",
    href: "/in-house-training-perbankan",
  },
  {
    label: "TNA Form & Request Proposal (RFQ)",
    desc: "Formulir resmi TNA 2027 & pengajuan penawaran",
    href: "/tna",
  },
  {
    label: "Solusi per Segmen Institusi",
    desc: "Bank Umum, BPD, Bank Syariah, BPR & Lembaga Keuangan",
    href: "/solusi/bank-umum-bpd",
  },
  {
    label: "Request Tema Khusus",
    desc: "Ajukan topik pelatihan custom — draft silabus < 24 jam",
    href: "/request-tema",
  },
  {
    label: "Harga & Kemitraan Tahunan",
    desc: "Estimasi investasi & Annual Learning Partnership (6–21%)",
    href: "/harga",
  },
  {
    label: "Pusat Unduhan & Dokumen",
    desc: "Katalog 2027, Kalender, Brosur & Form TNA",
    href: "/dokumen",
  },
];

export function SiteHeader({
  settings,
  academies,
}: {
  settings: SiteSettings;
  menuItems: NavMenuItem[];
  academies: HeaderAcademyLink[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartItems, setCartOpen } = useApp();
  const [programMenuOpen, setProgramMenuOpen] = useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/program?q=${encodeURIComponent(q)}` : "/program");
  };

  const isProgramActive =
    pathname.startsWith("/program") ||
    pathname.startsWith("/training-perbankan") ||
    pathname.startsWith("/academy") ||
    pathname.startsWith("/flagship") ||
    pathname.startsWith("/kalender") ||
    pathname.startsWith("/pathway");

  const isServiceActive =
    pathname.startsWith("/hrd-planner") ||
    pathname.startsWith("/solusi-hrd-bank") ||
    pathname.startsWith("/in-house-training-perbankan") ||
    pathname.startsWith("/tna") ||
    pathname.startsWith("/solusi") ||
    pathname.startsWith("/request-tema") ||
    pathname.startsWith("/harga") ||
    pathname.startsWith("/dokumen");

  const isInsightActive =
    pathname.startsWith("/insight") ||
    pathname.startsWith("/regulasi") ||
    pathname.startsWith("/topik");

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/96 backdrop-blur-md dark:border-white/10 dark:bg-[#091527]/96">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Lockup matching reference: Hexagonal emblem + RTI Institute + People • Competency • Performance */}
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <Image
            src={settings.brand.logoUrl || "/brand/rti-emblem.png"}
            alt={`Logo ${settings.brand.name}`}
            width={44}
            height={44}
            priority
            className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
          />
          <div className="leading-tight">
            <span className="block font-sans text-[19px] font-extrabold tracking-tight text-[#0F2342] sm:text-[21px] dark:text-white">
              {settings.brand.name}
            </span>
            <span className="block font-sans text-[9.5px] font-semibold tracking-[0.04em] text-[#4B5B73] sm:text-[10px] dark:text-slate-300">
              People &bull; Competency &bull; Performance
            </span>
          </div>
        </Link>

        {/* Center Navigation matching reference: Beranda | Program Training ⌄ | Layanan ⌄ | Tentang Kami | Insight */}
        <nav
          aria-label="Navigasi utama"
          className="hidden h-full items-center gap-1 lg:flex xl:gap-2"
        >
          <Link
            href="/"
            className={`relative inline-flex h-full items-center px-3 text-[13.5px] font-semibold transition ${
              pathname === "/"
                ? "text-[#0F2342] dark:text-white"
                : "text-[#334663] hover:text-[#0F2342] dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            Beranda
            {pathname === "/" && (
              <span className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-t-full bg-[#D4A039]" />
            )}
          </Link>

          {/* Program Training Dropdown */}
          <div
            className="relative flex h-full items-center"
            onMouseEnter={() => setProgramMenuOpen(true)}
            onMouseLeave={() => setProgramMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setProgramMenuOpen((v) => !v)}
              aria-expanded={programMenuOpen}
              className={`relative inline-flex h-full items-center gap-1 px-3 text-[13.5px] font-semibold transition ${
                isProgramActive
                  ? "text-[#0F2342] dark:text-white"
                  : "text-[#334663] hover:text-[#0F2342] dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Program Training
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${programMenuOpen ? "rotate-180" : ""}`}
              />
              {isProgramActive && (
                <span className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-t-full bg-[#D4A039]" />
              )}
            </button>

            {programMenuOpen && (
              <div className="absolute left-1/2 top-full w-[760px] -translate-x-1/2 pt-1">
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xl shadow-[#0F2342]/15 dark:border-white/15 dark:bg-[#0E1E36]">
                  <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C89635]">
                        Katalog Program Pelatihan Perbankan 2027
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        12 Academy spesialis &middot; 306 program terstruktur &middot; Basic hingga Executive
                      </p>
                    </div>
                    <Link
                      href="/program"
                      onClick={() => setProgramMenuOpen(false)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0F2342] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1B4B8A]"
                    >
                      Lihat Semua Program
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {academies.map((ac) => (
                      <Link
                        key={ac.code}
                        href={`/academy/${ac.slug}`}
                        onClick={() => setProgramMenuOpen(false)}
                        className="group flex items-center gap-2.5 rounded-lg border border-transparent p-2 text-left transition hover:border-slate-200 hover:bg-slate-50 dark:hover:border-white/10 dark:hover:bg-white/5"
                      >
                        <span
                          className="flex h-7 w-9 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold text-white"
                          style={{ backgroundColor: ac.colorHex }}
                        >
                          {ac.code}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#0F2342] group-hover:text-[#1B4B8A] dark:text-white">
                            {ac.shortName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {ac.programCount} program
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3.5 text-xs dark:border-white/10">
                    <Link
                      href="/training-perbankan"
                      onClick={() => setProgramMenuOpen(false)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-[#0F2342] transition hover:border-[#D4A039] dark:border-white/10 dark:bg-white/5 dark:text-white"
                    >
                      Ringkasan Training Perbankan
                    </Link>
                    <Link
                      href="/flagship"
                      onClick={() => setProgramMenuOpen(false)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-[#0F2342] transition hover:border-[#D4A039] dark:border-white/10 dark:bg-white/5 dark:text-white"
                    >
                      15 Program Flagship
                    </Link>
                    <Link
                      href="/kalender"
                      onClick={() => setProgramMenuOpen(false)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-[#0F2342] transition hover:border-[#D4A039] dark:border-white/10 dark:bg-white/5 dark:text-white"
                    >
                      Kalender Pelatihan 2027
                    </Link>
                    <Link
                      href="/pathway"
                      onClick={() => setProgramMenuOpen(false)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-[#0F2342] transition hover:border-[#D4A039] dark:border-white/10 dark:bg-white/5 dark:text-white"
                    >
                      Pathway &amp; Matriks Kompetensi
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Layanan Dropdown */}
          <div
            className="relative flex h-full items-center"
            onMouseEnter={() => setServicesMenuOpen(true)}
            onMouseLeave={() => setServicesMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesMenuOpen((v) => !v)}
              aria-expanded={servicesMenuOpen}
              className={`relative inline-flex h-full items-center gap-1 px-3 text-[13.5px] font-semibold transition ${
                isServiceActive
                  ? "text-[#0F2342] dark:text-white"
                  : "text-[#334663] hover:text-[#0F2342] dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Layanan
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${servicesMenuOpen ? "rotate-180" : ""}`}
              />
              {isServiceActive && (
                <span className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-t-full bg-[#D4A039]" />
              )}
            </button>

            {servicesMenuOpen && (
              <div className="absolute left-0 top-full w-[330px] pt-1">
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xl shadow-[#0F2342]/15 dark:border-white/15 dark:bg-[#0E1E36]">
                  {SERVICE_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setServicesMenuOpen(false)}
                      className="block rounded-xl px-3.5 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/5"
                    >
                      <p className="text-xs font-bold text-[#0F2342] dark:text-white">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {item.desc}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/tentang"
            className={`relative inline-flex h-full items-center px-3 text-[13.5px] font-semibold transition ${
              pathname.startsWith("/tentang")
                ? "text-[#0F2342] dark:text-white"
                : "text-[#334663] hover:text-[#0F2342] dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            Tentang Kami
            {pathname.startsWith("/tentang") && (
              <span className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-t-full bg-[#D4A039]" />
            )}
          </Link>

          <Link
            href="/insight"
            className={`relative inline-flex h-full items-center px-3 text-[13.5px] font-semibold transition ${
              isInsightActive
                ? "text-[#0F2342] dark:text-white"
                : "text-[#334663] hover:text-[#0F2342] dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            Insight
            {isInsightActive && (
              <span className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-t-full bg-[#D4A039]" />
            )}
          </Link>
        </nav>

        {/* Right Action Cluster: Search Icon + (Optional Quote Cart when > 0) + Gold Hubungi Kami CTA */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Daftar penawaran (${cartItems.length} item)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0F2342] transition hover:border-[#D4A039] dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D4A039] px-1 text-[10px] font-bold text-[#0F2342]">
                {cartItems.length}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Cari program pelatihan"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#0F2342] transition hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
          >
            {searchOpen ? <X className="h-4.5 w-4.5" /> : <Search className="h-4.5 w-4.5" />}
          </button>

          <Link
            href="/kontak"
            className="hidden h-10 items-center justify-center whitespace-nowrap rounded-lg bg-gradient-to-r from-[#DFB252] via-[#CEA041] to-[#BC8B2E] px-5 text-[13.5px] font-bold text-white shadow-sm transition hover:brightness-105 sm:inline-flex"
          >
            Hubungi Kami
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Buka menu navigasi"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F2342] lg:hidden dark:border-white/15 dark:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Quick Search Dropdown Bar */}
      {searchOpen && (
        <div className="border-t border-slate-200/80 bg-white px-4 py-3 shadow-md dark:border-white/10 dark:bg-[#0E1E36]">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari program training, regulasi OJK, sertifikasi, atau topik..."
                autoFocus
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm text-[#0F2342] focus:border-[#D4A039] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#091527] dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="h-10 rounded-lg bg-[#0F2342] px-5 text-xs font-bold text-white transition hover:bg-[#1B4B8A]"
            >
              Cari
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-xl lg:hidden dark:border-white/10 dark:bg-[#0E1E36]">
          <form onSubmit={handleSearchSubmit} className="mb-3 flex items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari program training..."
              className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-[#0F2342] dark:border-white/15 dark:bg-[#091527] dark:text-white"
            />
            <button
              type="submit"
              className="h-10 rounded-lg bg-[#0F2342] px-4 text-xs font-bold text-white"
            >
              Cari
            </button>
          </form>

          <nav className="grid gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-semibold text-[#0F2342] hover:bg-slate-50 dark:text-white dark:hover:bg-white/5"
            >
              Beranda
            </Link>
            <Link
              href="/program"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-semibold text-[#0F2342] hover:bg-slate-50 dark:text-white dark:hover:bg-white/5"
            >
              Program Training
            </Link>
            <Link
              href="/tna"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-semibold text-[#0F2342] hover:bg-slate-50 dark:text-white dark:hover:bg-white/5"
            >
              Layanan Konsultasi &amp; In-House
            </Link>
            <Link
              href="/harga"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-semibold text-[#0F2342] hover:bg-slate-50 dark:text-white dark:hover:bg-white/5"
            >
              Harga &amp; Kemitraan
            </Link>
            <Link
              href="/tentang"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-semibold text-[#0F2342] hover:bg-slate-50 dark:text-white dark:hover:bg-white/5"
            >
              Tentang Kami
            </Link>
            <Link
              href="/regulasi"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-semibold text-[#0F2342] hover:bg-slate-50 dark:text-white dark:hover:bg-white/5"
            >
              Insight &amp; Regulasi
            </Link>
          </nav>

          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-white/10">
            <Link
              href="/kontak"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-gradient-to-r from-[#DFB252] via-[#CEA041] to-[#BC8B2E] text-sm font-bold text-white"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
