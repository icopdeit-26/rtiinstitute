"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Cog,
  Coins,
  Handshake,
  Landmark,
  Laptop,
  Layers,
  Leaf,
  MessageCircle,
  MonitorCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  UsersRound,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Shared Section Title with Gold Flank Lines                                */
/* -------------------------------------------------------------------------- */

function GoldFlankedHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-auto max-w-5xl text-center">
      <div className="flex items-center justify-center gap-3 sm:gap-5">
        <span
          aria-hidden="true"
          className="hidden h-[1.5px] w-14 shrink-0 bg-gradient-to-r from-transparent via-[#D4A64A] to-[#D4A64A] sm:inline-block md:w-20"
        />
        <h2 className="font-sans text-2xl font-extrabold tracking-tight text-[#0F2342] sm:text-[28px] lg:text-[31px] dark:text-white">
          {title}
        </h2>
        <span
          aria-hidden="true"
          className="hidden h-[1.5px] w-14 shrink-0 bg-gradient-to-l from-transparent via-[#D4A64A] to-[#D4A64A] sm:inline-block md:w-20"
        />
      </div>
      <p className="mt-2.5 text-sm text-slate-600 sm:text-[15px] dark:text-slate-300">
        {subtitle}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  1. HERO SECTION                                                           */
/* -------------------------------------------------------------------------- */

const HERO_PILLARS = [
  {
    icon: Landmark,
    label: "Kompetensi Perbankan",
    href: "/program",
  },
  {
    icon: ShieldCheck,
    label: "GRC & Kepatuhan",
    href: "/academy/governance-risk-compliance",
  },
  {
    icon: Laptop,
    label: "Teknologi & Digital Banking",
    href: "/academy/digital-banking-technology-cybersecurity",
  },
  {
    icon: Users,
    label: "Layanan & Customer Experience",
    href: "/academy/customer-experience-service-excellence",
  },
];

export function HomeHeroBanner() {
  return (
    <section className="relative overflow-hidden bg-[#0E2240]">
      {/* Full-bleed Right-Weighted Background Photo */}
      <div className="absolute inset-0 lg:left-[18%] lg:right-[10%]">
        <Image
          src="/brand/hero-banking-team.jpg"
          alt="Profesional perbankan berkolaborasi dalam program pengembangan kompetensi SDM RTI Institute"
          fill
          priority
          sizes="(min-width: 1024px) 72vw, 100vw"
          className="object-cover object-[center_20%] lg:object-[72%_18%]"
        />
        {/* Soft mobile dark overlay for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C1E3A]/95 via-[#0E2240]/88 to-[#0E2240]/55 lg:hidden" />
      </div>

      {/* Right edge bright office extension behind floating cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[12%] bg-gradient-to-r from-[#DCE3EC]/0 via-[#CBD6E4]/85 to-[#B9C7DA] lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-48 bg-gradient-to-l from-[#0B1C36]/45 via-[#0B1C36]/15 to-transparent lg:block"
      />

      {/* Desktop Curved Navy Panel + Sweeping Metallic Gold Ribbon Divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden lg:block"
      >
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="rtiHeroNavy" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0B1C36" />
              <stop offset="55%" stopColor="#122B51" />
              <stop offset="100%" stopColor="#0E2240" />
            </linearGradient>
            <linearGradient id="rtiGoldRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5D37E" />
              <stop offset="42%" stopColor="#D6A340" />
              <stop offset="76%" stopColor="#F1CA6B" />
              <stop offset="100%" stopColor="#B88326" />
            </linearGradient>
            <linearGradient id="rtiGoldSoft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F4CE74" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#B68227" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* Sweeping gold outer ribbon behind the navy curve */}
          <path
            d="M 656 0 L 728 0 C 774 132, 714 322, 616 520 L 578 520 C 674 326, 728 136, 656 0 Z"
            fill="url(#rtiGoldRibbon)"
          />

          {/* Main deep navy curved left backdrop */}
          <path
            d="M 0 0 L 680 0 C 734 136, 678 330, 582 520 L 0 520 Z"
            fill="url(#rtiHeroNavy)"
          />

          {/* Thin architectural highlight along inner edge of curve */}
          <path
            d="M 680 0 C 734 136, 678 330, 582 520"
            fill="none"
            stroke="#F6D98C"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />

          {/* Bottom-left sweeping subtle gold & royal accent wave */}
          <path
            d="M 0 365 C 95 430, 175 478, 280 520 L 0 520 Z"
            fill="url(#rtiGoldSoft)"
            opacity="0.22"
          />
          <path
            d="M 0 430 C 75 468, 138 498, 215 520 L 0 520 Z"
            fill="url(#rtiGoldRibbon)"
            opacity="0.28"
          />
        </svg>
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-[54px]">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 xl:col-span-5"
          >
            <p className="font-sans text-xs font-semibold tracking-wide text-[#EBC266] sm:text-sm">
              Training &amp; Consulting for Financial Services
            </p>

            <h1 className="mt-3 max-w-[500px] font-sans text-[30px] font-extrabold leading-[1.16] tracking-tight text-white sm:text-[36px] lg:text-[40px]">
              Pengembangan Kompetensi SDM LJK yang{" "}
              <span className="text-[#F3CB6E]">Berdampak Nyata</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200/95 sm:text-[15px]">
              Program pelatihan, sertifikasi, dan pendampingan untuk memperkuat
              kapabilitas, kepatuhan, dan kinerja bisnis Bank di era risiko,
              regulasi, dan teknologi yang terus berkembang.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/program"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#F4CE72] via-[#E5B853] to-[#D49F3B] px-5.5 text-sm font-bold text-[#0E2240] shadow-lg shadow-black/20 transition hover:brightness-105"
              >
                Lihat Program Training
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/kontak"
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-white/55 bg-[#0E2240]/45 px-5.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-[#F3CB6E] hover:bg-white/12"
              >
                Konsultasi Kebutuhan
              </Link>
            </div>
          </motion.div>

          {/* Center Spacer (lets the editorial team photo breathe on desktop) */}
          <div className="hidden lg:col-span-4 xl:col-span-5 lg:block" />

          {/* Far-Right Vertical Stack of 4 Translucent Glass Cards */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-2 lg:ml-auto lg:w-[152px] lg:grid-cols-1 lg:gap-2.5"
          >
            {HERO_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group flex flex-col items-center justify-center rounded-xl border border-white/25 bg-[#102647]/78 px-3 py-3 text-center text-white shadow-lg shadow-black/20 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#F3CB6E]/75 hover:bg-[#132E57]/90"
                >
                  <Icon className="h-5 w-5 text-white/95 transition group-hover:text-[#F3CB6E]" />
                  <span className="mt-1.5 text-[11px] font-semibold leading-tight text-white/95">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. VALUE PROPOSITION STRIP                                                */
/* -------------------------------------------------------------------------- */

const VALUE_PROPS = [
  {
    icon: Award,
    line1: "Trainer Berpengalaman",
    line2: "& Bersertifikasi",
  },
  {
    icon: Layers,
    line1: "Materi Relevan",
    line2: "dengan Regulasi Terkini",
  },
  {
    icon: Target,
    line1: "Praktis &",
    line2: "Studi Kasus Nyata",
  },
  {
    icon: BarChart3,
    line1: "Berorientasi pada",
    line2: "Dampak Bisnis",
  },
];

export function HomeValuePropsBar() {
  return (
    <section
      aria-label="Keunggulan RTI Institute"
      className="border-b border-slate-200/80 bg-[#F4F7FB] dark:border-white/10 dark:bg-[#0D1A2E]"
    >
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {VALUE_PROPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.line1}
                className="flex items-center justify-start gap-3 md:justify-center"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#173056] dark:text-[#E8C068]">
                  <Icon className="h-6 w-6 stroke-[1.65]" />
                </div>
                <p className="text-xs font-bold leading-snug text-[#13294B] sm:text-[13px] dark:text-slate-100">
                  {item.line1}
                  <br />
                  {item.line2}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. RAGAM PROGRAM UNTUK SELURUH FUNGSI BANK (6 CARDS)                      */
/* -------------------------------------------------------------------------- */

const BANKING_FUNCTIONS = [
  {
    title: "Sales & Bisnis",
    desc: "Funding, Lending, Fee Based, Produk & Aktivitas Baru",
    href: "/academy/banking-sales-business-growth",
    icon: Coins,
    accent: "gold" as const,
  },
  {
    title: "Operasi & Pendukung",
    desc: "Operasional, Treasury, Finance, Settlement, Procurement",
    href: "/academy/banking-operations-operational-excellence",
    icon: Cog,
    accent: "navy" as const,
  },
  {
    title: "Governance, Risk & Compliance",
    desc: "ERM, BCM, Compliance, PDP, Cybersecurity, ICOFR",
    href: "/academy/governance-risk-compliance",
    icon: UsersRound,
    accent: "gold" as const,
  },
  {
    title: "Pengembangan Organisasi",
    desc: "Leadership, People Development, Change Management",
    href: "/academy/leadership-human-capital-professional",
    icon: BarChart3,
    accent: "navy" as const,
  },
  {
    title: "Layanan & Customer Experience",
    desc: "Service Excellence, Customer Trust, Complaint Handling",
    href: "/academy/customer-experience-service-excellence",
    icon: Handshake,
    accent: "gold" as const,
  },
  {
    title: "Teknologi & Digital",
    desc: "Digital Banking, Data & AI, Cybersecurity, VAPT, SOC Awareness",
    href: "/academy/digital-banking-technology-cybersecurity",
    icon: Laptop,
    accent: "navy" as const,
  },
];

export function HomeBankingFunctionsSection() {
  return (
    <section className="bg-gradient-to-b from-white via-[#F9FBFE] to-[#F4F7FC] pt-14 pb-8 sm:pt-16 sm:pb-10 dark:from-[#07101D] dark:via-[#0A1628] dark:to-[#07101D]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <GoldFlankedHeading
          title="Ragam Program untuk Seluruh Fungsi LJK"
          subtitle="Solusi pengembangan SDM yang komprehensif, terstruktur, dan sesuai kebutuhan bisnis LJK."
        />

        <div className="mt-9 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {BANKING_FUNCTIONS.map((item, idx) => {
            const Icon = item.icon;
            const isGold = item.accent === "gold";
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
              >
                <Link
                  href={item.href}
                  className="group flex h-full flex-col items-center rounded-xl border border-slate-200/85 bg-white px-4 py-6 text-center shadow-[0_6px_22px_-10px_rgba(15,35,66,0.12)] transition duration-200 hover:-translate-y-1 hover:border-[#D4A64A]/70 hover:shadow-[0_14px_30px_-12px_rgba(15,35,66,0.18)] dark:border-white/10 dark:bg-[#102038]"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
                      isGold
                        ? "text-[#D4A039]"
                        : "text-[#173664] dark:text-[#93C5FD]"
                    }`}
                  >
                    <Icon className="h-9 w-9 stroke-[1.55]" />
                  </div>

                  <h3 className="mt-3.5 font-sans text-[14px] font-extrabold leading-snug text-[#0F2342] transition-colors group-hover:text-[#1B4B8A] dark:text-white dark:group-hover:text-[#F3CB6E]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.desc}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. CREDIBILITY STATS BANNER                                               */
/* -------------------------------------------------------------------------- */

const CREDIBILITY_STATS = [
  {
    icon: Users,
    value: "500+",
    label: "Program Terselenggara",
  },
  {
    icon: Landmark,
    value: "60+",
    label: "Institusi Klien",
  },
  {
    icon: UsersRound,
    value: "15.000+",
    label: "Peserta Terlatih",
  },
  {
    icon: Star,
    value: "4,8/5",
    label: "Tingkat Kepuasan Peserta",
  },
];

export function HomeCredibilityStatsBar() {
  return (
    <section
      aria-label="Statistik pencapaian RTI Institute"
      className="bg-[#F4F7FC] py-4 dark:bg-[#07101D]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0D2140] via-[#132E59] to-[#0D2140] px-6 py-6 text-white shadow-lg shadow-[#0D2140]/15 sm:px-8 sm:py-7">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/15">
            {CREDIBILITY_STATS.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="flex items-center justify-start gap-3.5 lg:justify-center lg:px-6"
                >
                  <Icon className="h-9 w-9 shrink-0 stroke-[1.5] text-[#E8BC62]" />
                  <div>
                    <p className="font-sans text-2xl font-extrabold leading-none tracking-tight text-white tabular-nums sm:text-[28px]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-200/90">
                      {stat.label}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. PROGRAM UNGGULAN TAHUN INI + HIGHLIGHT IN-HOUSE & SERTIFIKASI          */
/* -------------------------------------------------------------------------- */

const FEATURED_PROGRAMS = [
  {
    icon: ShieldCheck,
    iconColor: "text-[#173664] dark:text-[#93C5FD]",
    title: "Integrated Risk & Compliance",
    subtitle: "(ERM, RBBI, ICAAP/ILAAP, Stress Testing)",
    href: "/topik/regulatory-transformation-banking-resilience",
  },
  {
    icon: Leaf,
    iconColor: "text-[#4D9A43]",
    title: "Climate Risk & Sustainability",
    subtitle: "(CRMS, ISO, PCAF, SFMS)",
    href: "/topik/climate-risk-sustainable-finance",
  },
  {
    icon: MonitorCheck,
    iconColor: "text-[#1B4B8A] dark:text-[#60A5FA]",
    title: "Cybersecurity & Digital Resilience",
    subtitle: "(VAPT, SOC, PDP, Incident Response)",
    href: "/topik/cybersecurity-digital-fraud-consumer-trust",
  },
  {
    icon: TrendingUp,
    iconColor: "text-[#D4A039]",
    title: "Strategic Banking & Performance",
    subtitle: "(RBB, ALCO, LCR/NSFR, Profitability)",
    href: "/topik/profitable-growth-balance-sheet-optimization",
  },
];

const HIGHLIGHT_POINTS = [
  "Dirancang sesuai kebutuhan Bank",
  "Metode interaktif & studi kasus nyata",
  "Dapat diselenggarakan on-site, online, atau hybrid",
  "Opsi sertifikasi & pengakuan kompetensi",
];

export function HomeFeaturedAndHighlightSection() {
  return (
    <section className="bg-gradient-to-b from-[#F4F7FC] to-white py-12 sm:py-16 dark:from-[#07101D] dark:to-[#0A1628]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left Column: Program Unggulan Tahun Ini */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="border-l-[3px] border-[#D4A64A] pl-4">
              <h2 className="font-sans text-2xl font-extrabold tracking-tight text-[#0F2342] sm:text-[26px] dark:text-white">
                Program Unggulan Tahun Ini
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Topik prioritas yang relevan dengan dinamika regulasi, risiko,
                dan transformasi bisnis perbankan.
              </p>
            </div>

            <div className="mt-5 space-y-3">
              {FEATURED_PROGRAMS.map((prog) => {
                const Icon = prog.icon;
                return (
                  <Link
                    key={prog.title}
                    href={prog.href}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-[0_3px_14px_-6px_rgba(15,35,66,0.1)] transition hover:-translate-y-0.5 hover:border-[#D4A64A]/80 hover:shadow-md dark:border-white/10 dark:bg-[#102038]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 dark:bg-white/5">
                        <Icon className={`h-6 w-6 stroke-[1.7] ${prog.iconColor}`} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-sans text-sm font-extrabold text-[#0F2342] transition-colors group-hover:text-[#1B4B8A] dark:text-white dark:group-hover:text-[#F3CB6E]">
                          {prog.title}
                        </h3>
                        <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                          {prog.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#D4A039] transition-transform group-hover:translate-x-1" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Column: Highlight In-House & Sertifikasi Card */}
          <div className="lg:col-span-7">
            <div className="relative flex h-full min-h-[340px] flex-col justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F8F6F0] shadow-[0_12px_36px_-14px_rgba(15,35,66,0.16)] dark:border-white/10 dark:bg-[#102038]">
              {/* Right Executive Workshop Background Photo */}
              <div className="absolute inset-y-0 right-0 hidden w-[56%] sm:block">
                <Image
                  src="/brand/executive-workshop.jpg"
                  alt="Pelatihan In-House dan Sertifikasi Eksekutif Perbankan RTI Institute"
                  fill
                  sizes="(min-width: 1024px) 38vw, 60vw"
                  className="object-cover object-center"
                />
                {/* Soft left-to-right cream fade so text stays ultra legible */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#F8F6F0] via-[#F8F6F0]/88 via-35% to-transparent dark:from-[#102038] dark:via-[#102038]/88" />
              </div>

              {/* Bottom-Right Sweeping Navy & Gold Curve Accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 360 150"
                className="pointer-events-none absolute bottom-0 right-0 h-28 w-64 sm:h-36 sm:w-80"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="highlightGoldWave" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#F5D37E" />
                    <stop offset="55%" stopColor="#D4A039" />
                    <stop offset="100%" stopColor="#B88326" />
                  </linearGradient>
                </defs>
                {/* Gold wave outer */}
                <path
                  d="M 75 150 C 175 138, 280 96, 360 18 L 360 150 Z"
                  fill="url(#highlightGoldWave)"
                />
                {/* Deep navy inner wave */}
                <path
                  d="M 135 150 C 225 135, 305 98, 360 44 L 360 150 Z"
                  fill="#0E2240"
                />
              </svg>

              {/* Left Foreground Copy */}
              <div className="relative z-10 max-w-md p-6 sm:p-8 lg:p-9">
                <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#F4CE72] to-[#D9A43D] px-4 py-1 text-xs font-extrabold text-[#0F2342] shadow-xs">
                  Highlight
                </span>

                <h3 className="mt-4 font-sans text-2xl font-extrabold leading-snug text-[#0F2342] sm:text-[26px] dark:text-white">
                  Program Pelatihan
                  <br />
                  In-House &amp; Sertifikasi
                </h3>

                <ul className="mt-5 space-y-2.5">
                  {HIGHLIGHT_POINTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[13.5px] font-medium text-[#1E3354] dark:text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#D4A039]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  <Link
                    href="/tna"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4B8A] underline-offset-4 transition hover:text-[#0F2342] hover:underline dark:text-[#F3CB6E]"
                  >
                    Pelajari skema In-House &amp; TNA
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. DAMPAK NYATA BAGI BANK (4 HORIZONTAL CARDS)                            */
/* -------------------------------------------------------------------------- */

const BANK_IMPACTS = [
  {
    icon: BarChart3,
    title: "Kinerja SDM",
    desc: "Lebih Produktif dan Adaptif",
  },
  {
    icon: ShieldCheck,
    title: "Risiko & Kepatuhan",
    desc: "Selaras Regulasi (OJK, BI, PSAK, PDP)",
  },
  {
    icon: Landmark,
    title: "Kualitas Layanan & Customer Trust",
    desc: "Meningkatkan kepuasan nasabah",
  },
  {
    icon: Leaf,
    title: "Kesiapan Transformasi",
    desc: "Menuju Bank yang Resilien, Digital, dan Berkelanjutan",
  },
];

export function HomeBankImpactSection() {
  return (
    <section className="bg-white py-12 sm:py-16 dark:bg-[#0A1628]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <GoldFlankedHeading
          title="Dampak Nyata bagi Bank"
          subtitle="Hasil yang terukur untuk peningkatan kompetensi, kepatuhan, dan kinerja organisasi."
        />

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BANK_IMPACTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200/85 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(15,35,66,0.1)] transition hover:border-[#D4A64A]/65 dark:border-white/10 dark:bg-[#102038]"
              >
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center text-[#D4A039]">
                  <Icon className="h-9 w-9 stroke-[1.55]" />
                  <Sparkles className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 text-[#E5B853]" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-sans text-[14.5px] font-extrabold leading-snug text-[#0F2342] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. BOTTOM DARK NAVY CONSULTATION CTA BANNER                               */
/* -------------------------------------------------------------------------- */

export function HomeConsultationCtaBanner() {
  const { settings } = useApp();
  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    `Halo Tim ${settings.brand.name}, kami ingin mendiskusikan kebutuhan training dan pengembangan SDM Bank kami.`
  );

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#0B1E3B] via-[#122C54] to-[#0C203F] py-10 sm:py-12">
      {/* Left Diagonal Gold Ribbon Accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-y-0 left-0 h-full w-16 sm:w-28"
      >
        <defs>
          <linearGradient id="ctaGoldLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5D37E" />
            <stop offset="60%" stopColor="#D4A039" />
            <stop offset="100%" stopColor="#A67420" />
          </linearGradient>
        </defs>
        <path d="M 0 0 L 120 0 C 70 65, 35 125, 0 180 Z" fill="url(#ctaGoldLeft)" />
        <path d="M 0 0 L 72 0 C 38 58, 16 110, 0 155 Z" fill="#F6DC93" opacity="0.45" />
      </svg>

      {/* Right Sweeping Gold Ribbon Accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-24 sm:w-44"
      >
        <defs>
          <linearGradient id="ctaGoldRight" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B88326" />
            <stop offset="50%" stopColor="#E6B954" />
            <stop offset="100%" stopColor="#F7DC91" />
          </linearGradient>
        </defs>
        <path d="M 65 180 C 135 135, 195 85, 240 20 L 240 180 Z" fill="url(#ctaGoldRight)" />
        <path d="M 120 180 C 172 142, 212 102, 240 58 L 240 180 Z" fill="#F8E2A3" opacity="0.38" />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="font-sans text-2xl font-extrabold leading-tight text-white sm:text-[28px]">
              Diskusikan Kebutuhan Training &amp; Pengembangan SDM Bank Anda
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-200/90">
              Tim kami siap membantu merancang program yang tepat, relevan, dan
              berdampak bagi organisasi Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              href="/kontak"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-gradient-to-r from-[#F4CE72] via-[#E5B853] to-[#D49F3B] px-5.5 text-sm font-extrabold text-[#0E2240] shadow-lg shadow-black/20 transition hover:brightness-105"
            >
              <CalendarDays className="h-4.5 w-4.5" />
              Jadwalkan Diskusi
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-white px-5.5 text-sm font-extrabold text-[#0E2240] shadow-lg shadow-black/20 transition hover:bg-slate-100"
            >
              <MessageCircle className="h-4.5 w-4.5 text-[#13294B]" />
              {settings.contact.consultationPhoneDisplay || "0811 1143 989"}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
