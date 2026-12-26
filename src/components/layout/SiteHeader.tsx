"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  GraduationCap,
  Menu as MenuIcon,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import type { NavMenuItem } from "@/lib/cms/settings";
import { LEARNING_PORTAL_URL } from "@/lib/site-links";
import { cn } from "@/lib/utils";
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
  { label: "In-House Training", desc: "Kelas khusus dengan studi kasus institusi Anda", href: "/in-house-training-perbankan" },
  { label: "Annual Learning Partnership", desc: "Satu rencana belajar tahunan untuk seluruh unit", href: "/layanan/annual-learning-partnership" },
  { label: "Consulting & Advisory", desc: "Pendampingan regulasi, SOP, risiko, dan kompetensi", href: "/layanan/consulting-advisory" },
  { label: "Pendampingan ICoFR", desc: "Dari scoping sampai kertas kerja pengujian", href: "/layanan/pendampingan-icofr" },
  { label: "Pendampingan SRIA", desc: "Kesiapan produk investasi bank syariah", href: "/layanan/pendampingan-sria" },
  { label: "Solusi HRD & Corporate University", desc: "TNA, kesenjangan kompetensi, dan evaluasi", href: "/solusi-hrd-bank" },
  { label: "HRD Training Planner", desc: "Rekomendasi awal langsung dari katalog program", href: "/hrd-planner" },
  { label: "Solusi per Segmen Institusi", desc: "Bank umum, BPD, dan segmen lainnya", href: "/solusi/bank-umum-bpd" },
  { label: "Request Tema Khusus", desc: "Ajukan topik di luar katalog", href: "/request-tema" },
];

/** Topik prioritas pada menu Program. Halamannya ada di src/data/strategic-pages.ts. */
const TOPIC_LINKS: HeaderLink[] = [
  { label: "ICoFR", href: "/pelatihan/icofr" },
  { label: "CRMS", href: "/pelatihan/crms" },
  { label: "Cybersecurity", href: "/pelatihan/cybersecurity-perbankan" },
  { label: "AI untuk perbankan", href: "/pelatihan/ai-untuk-perbankan" },
  { label: "Audit internal", href: "/pelatihan/audit-internal-bank" },
  { label: "Manajemen risiko", href: "/pelatihan/manajemen-risiko-bank" },
  { label: "Branch Manager Development", href: "/pelatihan/branch-manager-development-program" },
  { label: "Climate risk management", href: "/pelatihan/climate-risk-management" },
  { label: "ISO 27001", href: "/pelatihan/iso-27001" },
  { label: "ISO 22301", href: "/pelatihan/iso-22301" },
  { label: "UU PDP dan ISO 27701", href: "/pelatihan/uu-pdp" },
  { label: "APU PPT dan PPPSPM", href: "/pelatihan/apu-ppt" },
  { label: "Anti-fraud", href: "/pelatihan/anti-fraud-perbankan" },
  { label: "Analisis kredit", href: "/pelatihan/analisis-kredit" },
  { label: "Treasury dan ALCO", href: "/pelatihan/treasury-alco" },
];

const PROGRAM_MENU_PATHS = new Set(["/program", "/training-perbankan", "/flagship", "/kalender", "/pathway"]);
const MOBILE_LINK_CLASS = "flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[#0F2342] hover:bg-slate-50 dark:text-white dark:hover:bg-white/5";

type DesktopMenu = "program" | "academy" | "services";

const NAV_ITEM_CLASS = "relative inline-flex h-full items-center gap-1 whitespace-nowrap px-1.5 text-[13px] font-semibold transition xl:px-2.5 xl:text-[14px]";
const MENU_PANEL_CLASS = "max-h-[calc(100dvh-90px)] overflow-y-auto rounded-[22px] border border-slate-200/90 bg-white shadow-2xl shadow-[#0F2342]/15 dark:border-white/15 dark:bg-[#0E1E36]";
const MENU_LINK_CLASS = "block rounded-xl px-3 py-2 text-sm font-semibold text-[#0F2342] transition hover:bg-slate-50 dark:text-white dark:hover:bg-white/5";

function navTone(active: boolean) {
  return active ? "text-[#0F2342] dark:text-white" : "text-[#334663] hover:text-[#0F2342] dark:text-slate-300 dark:hover:text-white";
}

function ActiveMark({ active }: { active: boolean }) {
  return active ? <span aria-hidden="true" className="absolute inset-x-1.5 bottom-0 h-[3px] rounded-t-full bg-[#D4A039] xl:inset-x-2.5" /> : null;
}

function MobileGroup({ label, links, pathname, onNavigate }: { label: string; links: HeaderLink[]; pathname: string; onNavigate: () => void }) {
  return (
    <details className="group">
      <summary className={`${MOBILE_LINK_CLASS} cursor-pointer justify-between list-none [&::-webkit-details-marker]:hidden`}>
        {label}
        <ChevronDown aria-hidden="true" className="h-4 w-4 group-open:rotate-180" />
      </summary>
      <div className="ml-3 border-l border-slate-200 pl-2 dark:border-white/10">
        {links.map((item) => (
          <Link key={item.href} href={item.href} onClick={onNavigate} className={MOBILE_LINK_CLASS} aria-current={pathname === item.href ? "page" : undefined}>
            {item.label}{item.badge && <span className="ml-2 text-xs text-[#7E5F22] dark:text-[#E2C78E]">{item.badge}</span>}
          </Link>
        ))}
      </div>
    </details>
  );
}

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
  const academyMenuOpen = desktopMenu?.name === "academy";
  const servicesMenuOpen = desktopMenu?.name === "services";
  const programLinks: HeaderLink[] = [
    ...(!menuItems.some(({ href }) => href === "/training-perbankan") ? [
      { label: "Training Perbankan", href: "/training-perbankan" },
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
    pathname.startsWith("/pelatihan") ||
    pathname.startsWith("/flagship") ||
    pathname.startsWith("/kalender") ||
    pathname.startsWith("/pathway");

  const isAcademyActive = pathname.startsWith("/academy");

  const isServiceActive =
    pathname.startsWith("/layanan") ||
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
            className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11 lg:h-9 lg:w-9 xl:h-11 xl:w-11"
          />
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-sans text-[19px] font-extrabold tracking-tight text-[#0F2342] sm:text-[21px] dark:text-white">
              {settings.brand.name}
            </span>
          </div>
        </Link>

        {/* Program | Academy | Solusi Institusi | Insights | Tentang Kami | Kontak. Logo berfungsi sebagai tautan Beranda. */}
        <nav
          aria-label="Navigasi utama"
          className="hidden h-full items-center lg:flex"
        >
          <div className="flex h-full items-center" {...desktopMenuHandlers("program")}>
            <button type="button" onClick={() => toggleDesktopMenu("program")} aria-expanded={programMenuOpen} aria-controls="header-program" className={cn(NAV_ITEM_CLASS, navTone(isProgramActive))}>
              Program
              <ChevronDown aria-hidden="true" className={cn("h-3.5 w-3.5 transition-transform", programMenuOpen && "rotate-180")} />
              <ActiveMark active={isProgramActive} />
            </button>
            {programMenuOpen && (
              <div id="header-program" className="absolute left-1/2 top-full w-[720px] -translate-x-1/2 pt-1">
                <div className={cn(MENU_PANEL_CLASS, "grid grid-cols-[1fr_1.7fr] gap-6 p-6")}>
                  <div>
                    <p className="px-3 text-sm text-slate-600 dark:text-slate-300">Katalog</p>
                    <ul className="mt-1">
                      {[{ label: "Semua program", href: "/program" } as HeaderLink, ...programLinks].map((item) => (
                        <li key={item.href}>
                          <Link href={item.href} onClick={() => setDesktopMenu(null)} className={MENU_LINK_CLASS}>
                            {item.label}{item.badge && <span className="ml-2 text-[#7E5F22] dark:text-[#E2C78E]">{item.badge}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="px-3 text-sm text-slate-600 dark:text-slate-300">Topik prioritas</p>
                    <ul className="mt-1 grid grid-cols-2 gap-x-2">
                      {TOPIC_LINKS.map((item) => (
                        <li key={item.href}><Link href={item.href} onClick={() => setDesktopMenu(null)} className={MENU_LINK_CLASS}>{item.label}</Link></li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex h-full items-center" {...desktopMenuHandlers("academy")}>
            <button type="button" onClick={() => toggleDesktopMenu("academy")} aria-expanded={academyMenuOpen} aria-controls="header-academy" className={cn(NAV_ITEM_CLASS, navTone(isAcademyActive))}>
              Academy
              <ChevronDown aria-hidden="true" className={cn("h-3.5 w-3.5 transition-transform", academyMenuOpen && "rotate-180")} />
              <ActiveMark active={isAcademyActive} />
            </button>
            {academyMenuOpen && (
              <div id="header-academy" className="absolute left-1/2 top-full w-[760px] -translate-x-1/2 pt-1">
                <div className={cn(MENU_PANEL_CLASS, "p-5")}>
                  <ul className="grid grid-cols-3 gap-1">
                    {academies.map((ac) => (
                      <li key={ac.code}>
                        <Link href={`/academy/${ac.slug}`} onClick={() => setDesktopMenu(null)} className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50 dark:hover:bg-white/5">
                          <span aria-hidden="true" className="fx-hex flex w-9 shrink-0 items-center justify-center text-[10px] font-bold text-white" style={{ backgroundColor: ac.colorHex }}>{ac.code}</span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold leading-snug text-[#0F2342] dark:text-white">{ac.shortName}</span>
                            <span className="block text-xs text-slate-600 dark:text-slate-300">{ac.programCount} program</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="relative flex h-full items-center" {...desktopMenuHandlers("services")}>
            <button type="button" onClick={() => toggleDesktopMenu("services")} aria-expanded={servicesMenuOpen} aria-controls="header-services" className={cn(NAV_ITEM_CLASS, navTone(isServiceActive))}>
              Solusi Institusi
              <ChevronDown aria-hidden="true" className={cn("h-3.5 w-3.5 transition-transform", servicesMenuOpen && "rotate-180")} />
              <ActiveMark active={isServiceActive} />
            </button>
            {servicesMenuOpen && (
              <div id="header-services" className="absolute left-0 top-full w-[360px] pt-1">
                <div className={cn(MENU_PANEL_CLASS, "p-2.5")}>
                  {serviceLinks.map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setDesktopMenu(null)} className={MENU_LINK_CLASS}>
                      {item.label}{item.badge && <span className="ml-2 text-[#7E5F22] dark:text-[#E2C78E]">{item.badge}</span>}
                      {item.desc && <span className="mt-0.5 block text-xs font-normal text-slate-600 dark:text-slate-300">{item.desc}</span>}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href="/insight" aria-current={pathname === "/insight" ? "page" : undefined} className={cn(NAV_ITEM_CLASS, navTone(isInsightActive))}>
            Insights<ActiveMark active={isInsightActive} />
          </Link>
          <Link href="/tentang" aria-current={pathname === "/tentang" ? "page" : undefined} className={cn(NAV_ITEM_CLASS, navTone(pathname.startsWith("/tentang")))}>
            Tentang Kami<ActiveMark active={pathname.startsWith("/tentang")} />
          </Link>
          <Link href="/kontak" aria-current={pathname === "/kontak" ? "page" : undefined} className={cn(NAV_ITEM_CLASS, navTone(pathname === "/kontak"), "hidden xl:inline-flex")}>
            Kontak<ActiveMark active={pathname === "/kontak"} />
          </Link>
        </nav>

        {/* Right Action Cluster: Search Icon + (Optional Quote Cart when > 0) + Gold Hubungi Kami CTA */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3 lg:gap-1 xl:gap-2">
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
            aria-label="Portal Belajar"
            title="Portal Belajar"
            className="hidden h-11 w-11 items-center justify-center rounded-lg text-[#0F2342] transition hover:bg-slate-100 xl:inline-flex dark:text-white dark:hover:bg-white/10"
          >
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </a>
          <Link
            href="/kontak#quick-inquiry"
            className="hidden h-11 items-center justify-center whitespace-nowrap rounded-full bg-[#0F2342] px-4 text-[13.5px] font-bold xl:px-5 text-white transition hover:bg-[#1B4B8A] sm:inline-flex dark:bg-[#D4B474] dark:text-[#071528]"
          >
            Diskusikan Kebutuhan<span className="lg:hidden xl:inline">&nbsp;Anda</span>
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
            <MobileGroup label="Program" links={[{ label: "Semua program", href: "/program" }, ...programLinks, ...TOPIC_LINKS]} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            <MobileGroup label="Academy" links={academies.map((academy) => ({ label: academy.shortName, href: `/academy/${academy.slug}` }))} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            <MobileGroup label="Solusi Institusi" links={serviceLinks} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            {[{ label: "Insights", href: "/insight" }, { label: "Tentang Kami", href: "/tentang" }, { label: "Kontak", href: "/kontak" }].map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={MOBILE_LINK_CLASS} aria-current={pathname === item.href ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-white/10">
            <Link
              href="/kontak#quick-inquiry"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#0F2342] text-sm font-bold text-white dark:bg-[#D4B474] dark:text-[#071528]"
            >
              Diskusikan Kebutuhan Anda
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
