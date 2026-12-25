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
import type { NavMenuItem } from "@/lib/cms/settings";
import { LEARNING_PORTAL_URL } from "@/lib/site-links";
import { useApp } from "@/components/providers/AppProviders";

export interface HeaderAcademyLink {
  code: string;
  slug: string;
  shortName: string;
  colorHex: string;
  programCount: number;
}

interface HeaderLink {
  label: string;
  href: string;
  desc?: string;
  badge?: string;
}

const SERVICE_LINKS: HeaderLink[] = [
  {
    label: "HRD Training Planner (Interaktif)",
    desc: "Petakan kebutuhan & dapatkan rekomendasi dari katalog program",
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
    label: "Solusi per Segmen Institusi",
    desc: "Bank Umum, BPD, Bank Syariah, BPR & Lembaga Keuangan",
    href: "/solusi/bank-umum-bpd",
  },
  {
    label: "Request Tema Khusus",
    desc: "Ajukan topik pelatihan custom — draft silabus < 24 jam",
    href: "/request-tema",
  },
];

const PROGRAM_MENU_PATHS = new Set(["/program", "/training-perbankan", "/flagship", "/kalender", "/pathway"]);
const MOBILE_LINK_CLASS = "flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[#0F2342] hover:bg-slate-50 dark:text-white dark:hover:bg-white/5";

type DesktopMenu = "program" | "services";

export function SiteHeader({
  menuItems,
  academies,
}: {
  menuItems: NavMenuItem[];
  academies: HeaderAcademyLink[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartItems, setCartOpen, locale, settings } = useApp();
  const [desktopMenu, setDesktopMenu] = useState<{ name: DesktopMenu; pinned: boolean } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const programMenuOpen = desktopMenu?.name === "program";
  const servicesMenuOpen = desktopMenu?.name === "services";
  const catalogLink = menuItems.find((item) => item.href === "/program");
  const programLinks: HeaderLink[] = [
    ...(!menuItems.some(({ href }) => href === "/training-perbankan") ? [
      { label: "Ringkasan Training Perbankan", href: "/training-perbankan" },
    ] : []),
    ...menuItems.filter(({ href }) => href !== "/program" && PROGRAM_MENU_PATHS.has(href)).map(menuLink),
  ];
  const serviceLinks = [
    ...SERVICE_LINKS.filter(({ href }) => !menuItems.some((item) => item.href === href)),
    ...menuItems.filter(({ href }) => !PROGRAM_MENU_PATHS.has(href)).map(menuLink),
  ];

  function menuLink(item: NavMenuItem): HeaderLink {
    return { label: locale === "en" ? item.labelEn : item.labelId, href: item.href, badge: item.badge };
  }

  function desktopMenuHandlers(name: DesktopMenu) {
    return {
      onPointerEnter: (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === "mouse") {
          setDesktopMenu((current) => current?.name === name ? current : { name, pinned: false });
        }
      },
      onPointerLeave: (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) {
          setDesktopMenu((current) => current?.name === name && !current.pinned ? null : current);
        }
      },
      onBlur: (event: React.FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setDesktopMenu((current) => current?.name === name ? null : current);
        }
      },
    };
  }

  function toggleDesktopMenu(name: DesktopMenu) {
    setDesktopMenu((current) => current?.name === name && current.pinned ? null : { name, pinned: true });
  }

  function handleEscape(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape") return;
    const controls = searchOpen ? "header-search" : mobileOpen ? "header-mobile" : desktopMenu && `header-${desktopMenu.name}`;
    if (!controls) return;
    event.preventDefault();
    setDesktopMenu(null);
    setSearchOpen(false);
    setMobileOpen(false);
    event.currentTarget.querySelector<HTMLButtonElement>(`button[aria-controls="${controls}"]`)?.focus();
  }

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
    <header onKeyDown={handleEscape} className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/96 backdrop-blur-md dark:border-white/10 dark:bg-[#091527]/96">
      <div className="relative mx-auto flex h-16 max-w-7xl lg:h-[74px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand Lockup matching reference: Hexagonal emblem + RTI Institute + People • Competency • Performance */}
        <Link href="/" onClick={() => setMobileOpen(false)} className="group flex min-w-0 items-center gap-2 sm:gap-3">
          <Image
            src={settings.brand.logoUrl || "/brand/rti-emblem.png"}
            alt={`Logo ${settings.brand.name}`}
            width={44}
            height={44}
            priority
            className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
          />
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-sans text-[19px] font-extrabold tracking-tight text-[#0F2342] sm:text-[21px] dark:text-white">
              {settings.brand.name}
            </span>
            <span className="block truncate font-sans text-[10px] font-semibold tracking-[0.04em] text-[#4B5B73] lg:hidden xl:block dark:text-slate-300">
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
            aria-current={pathname === "/" ? "page" : undefined}
            className={`relative hidden h-full xl:inline-flex items-center whitespace-nowrap px-3 text-[13.5px] font-semibold transition ${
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
            className="flex h-full items-center"
            {...desktopMenuHandlers("program")}
          >
            <button
              type="button"
              onClick={() => toggleDesktopMenu("program")}
              aria-expanded={programMenuOpen}
              aria-controls="header-program"
              className={`relative inline-flex h-full items-center gap-1 whitespace-nowrap px-3 text-[13.5px] font-semibold transition ${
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
              <div id="header-program" className="absolute left-1/2 top-full w-[760px] -translate-x-1/2 pt-1">
                <div className="max-h-[calc(100dvh-90px)] overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xl shadow-[#0F2342]/15 dark:border-white/15 dark:bg-[#0E1E36]">
                  <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
                        Katalog Program Pelatihan Perbankan 2027
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {academies.length} Academy spesialis &middot; {academies.reduce((count, academy) => count + academy.programCount, 0)} program terstruktur &middot; Basic hingga Executive
                      </p>
                    </div>
                    <Link
                      href="/program"
                      onClick={() => setDesktopMenu(null)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0F2342] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1B4B8A]"
                    >
                      {catalogLink ? menuLink(catalogLink).label : "Lihat Semua Program"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {academies.map((ac) => (
                      <Link
                        key={ac.code}
                        href={`/academy/${ac.slug}`}
                        onClick={() => setDesktopMenu(null)}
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
                    {programLinks.map((item) => (
                      <Link key={item.href} href={item.href} onClick={() => setDesktopMenu(null)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-[#0F2342] transition hover:border-[#D4A039] dark:border-white/10 dark:bg-white/5 dark:text-white">
                        {item.label}{item.badge && <span className="ml-2 text-[#936215] dark:text-[#E2C78E]">{item.badge}</span>}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Layanan Dropdown */}
          <div
            className="relative flex h-full items-center"
            {...desktopMenuHandlers("services")}
          >
            <button
              type="button"
              onClick={() => toggleDesktopMenu("services")}
              aria-expanded={servicesMenuOpen}
              aria-controls="header-services"
              className={`relative inline-flex h-full items-center gap-1 whitespace-nowrap px-3 text-[13.5px] font-semibold transition ${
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
              <div id="header-services" className="absolute left-0 top-full w-[330px] pt-1">
                <div className="max-h-[calc(100dvh-90px)] overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xl shadow-[#0F2342]/15 dark:border-white/15 dark:bg-[#0E1E36]">
                  {serviceLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDesktopMenu(null)}
                      className="block rounded-xl px-3.5 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/5"
                    >
                      <p className="text-xs font-bold text-[#0F2342] dark:text-white">
                        {item.label}{item.badge && <span className="ml-2 text-[#936215] dark:text-[#E2C78E]">{item.badge}</span>}
                      </p>
                      {item.desc && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{item.desc}</p>}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/tentang"
            aria-current={pathname === "/tentang" ? "page" : undefined}
            className={`relative inline-flex h-full items-center whitespace-nowrap px-3 text-[13.5px] font-semibold transition ${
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
            aria-current={pathname === "/insight" ? "page" : undefined}
            className={`relative inline-flex h-full items-center whitespace-nowrap px-3 text-[13.5px] font-semibold transition ${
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
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0F2342] transition hover:border-[#D4A039] dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D4A039] px-1 text-[10px] font-bold text-[#0F2342]">
                {cartItems.length}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              setMobileOpen(false);
              setDesktopMenu(null);
            }}
            aria-label={searchOpen ? "Tutup pencarian program" : "Cari program pelatihan"}
            aria-expanded={searchOpen}
            aria-controls="header-search"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#0F2342] transition hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
          >
            {searchOpen ? <X className="h-4.5 w-4.5" /> : <Search className="h-4.5 w-4.5" />}
          </button>

          <a
            href={LEARNING_PORTAL_URL}
            className="hidden h-11 items-center whitespace-nowrap rounded-full border border-[#0F2342]/25 px-4 text-[13.5px] font-semibold text-[#0F2342] transition hover:border-[#0F2342] xl:inline-flex dark:border-white/25 dark:text-white"
          >
            Portal Belajar
          </a>
          <Link
            href="/kontak"
            className="hidden h-11 items-center justify-center whitespace-nowrap rounded-full bg-[#0F2342] px-5 text-[13.5px] font-bold text-white transition hover:bg-[#1B4B8A] sm:inline-flex dark:bg-[#D4B474] dark:text-[#071528]"
          >
            Hubungi RTI
          </Link>

          <button
            type="button"
            onClick={() => {
              setMobileOpen((v) => !v);
              setSearchOpen(false);
              setDesktopMenu(null);
            }}
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileOpen}
            aria-controls="header-mobile"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-[#0F2342] lg:hidden dark:border-white/15 dark:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Quick Search Dropdown Bar */}
      {searchOpen && (
        <div id="header-search" className="border-t border-slate-200/80 bg-white px-4 py-3 shadow-md dark:border-white/10 dark:bg-[#0E1E36]">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Cari program pelatihan"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari program training, regulasi OJK, sertifikasi, atau topik..."
                autoFocus
                className="h-12 w-full rounded-full border border-slate-300 bg-slate-50 pl-10 pr-4 text-base text-[#0F2342] focus:border-[#D4A039] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#091527] dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="h-12 rounded-full bg-[#0F2342] px-6 text-sm font-bold text-white transition hover:bg-[#1B4B8A]"
            >
              Cari
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div id="header-mobile" className="max-h-[calc(100dvh-130px)] overflow-y-auto overscroll-contain border-t border-slate-200 bg-white px-4 py-4 shadow-xl lg:hidden dark:border-white/10 dark:bg-[#0E1E36]">
          <form onSubmit={handleSearchSubmit} className="mb-3 flex items-center gap-2">
            <input
              type="search"
              aria-label="Cari program pelatihan"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari program training..."
              className="h-12 min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 text-base text-[#0F2342] dark:border-white/15 dark:bg-[#091527] dark:text-white"
            />
            <button
              type="submit"
              className="h-12 rounded-full bg-[#0F2342] px-5 text-sm font-bold text-white"
            >
              Cari
            </button>
          </form>

          <nav aria-label="Navigasi utama mobile" className="grid gap-1">
            <Link href="/" onClick={() => setMobileOpen(false)} className={MOBILE_LINK_CLASS} aria-current={pathname === "/" ? "page" : undefined}>
              Beranda
            </Link>
            <details className="group">
              <summary className={`${MOBILE_LINK_CLASS} cursor-pointer justify-between list-none [&::-webkit-details-marker]:hidden`}>
                Program Training
                <ChevronDown className="h-4 w-4 group-open:rotate-180" />
              </summary>
              <div className="ml-3 border-l border-slate-200 pl-2 dark:border-white/10">
                <Link href="/program" onClick={() => setMobileOpen(false)} className={MOBILE_LINK_CLASS}
                  aria-current={pathname === "/program" ? "page" : undefined}>
                  {catalogLink ? menuLink(catalogLink).label : "Lihat Semua Program"}
                </Link>
                {[...programLinks, ...academies.map((academy): HeaderLink => ({ label: academy.shortName, href: `/academy/${academy.slug}` }))].map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={MOBILE_LINK_CLASS}
                    aria-current={pathname === item.href ? "page" : undefined}>
                    {item.label}{item.badge && <span className="ml-2 text-xs text-[#936215] dark:text-[#E2C78E]">{item.badge}</span>}
                  </Link>
                ))}
              </div>
            </details>
            <details className="group">
              <summary className={`${MOBILE_LINK_CLASS} cursor-pointer justify-between list-none [&::-webkit-details-marker]:hidden`}>
                Layanan
                <ChevronDown className="h-4 w-4 group-open:rotate-180" />
              </summary>
              <div className="ml-3 border-l border-slate-200 pl-2 dark:border-white/10">
                {serviceLinks.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={MOBILE_LINK_CLASS}
                    aria-current={pathname === item.href ? "page" : undefined}>
                    {item.label}{item.badge && <span className="ml-2 text-xs text-[#936215] dark:text-[#E2C78E]">{item.badge}</span>}
                  </Link>
                ))}
              </div>
            </details>
            <Link href="/tentang" onClick={() => setMobileOpen(false)} className={MOBILE_LINK_CLASS}
              aria-current={pathname === "/tentang" ? "page" : undefined}>
              Tentang Kami
            </Link>
            <Link href="/insight" onClick={() => setMobileOpen(false)} className={MOBILE_LINK_CLASS}
              aria-current={pathname === "/insight" ? "page" : undefined}>
              Insight
            </Link>
          </nav>

          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-white/10">
            <Link
              href="/kontak"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#0F2342] text-sm font-bold text-white dark:bg-[#D4B474] dark:text-[#071528]"
            >
              Hubungi RTI
            </Link>
            <a
              href={LEARNING_PORTAL_URL}
              className="mt-2.5 flex min-h-12 w-full items-center justify-center rounded-full border border-[#0F2342]/25 text-sm font-semibold text-[#0F2342] dark:border-white/25 dark:text-white"
            >
              Portal Belajar
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
