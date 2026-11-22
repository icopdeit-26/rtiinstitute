"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Cpu,
  FileCheck2,
  GraduationCap,
  Landmark,
  MapPin,
  MessageCircle,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl } from "@/lib/utils";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Landmark,
  Scale,
  Building2,
  Briefcase,
  ShieldCheck,
  Cpu,
  Users,
  Building,
  MapPin,
  GraduationCap,
};

export interface SegmentTileDTO {
  slug: string;
  nameId: string;
  icon: string;
  examplesText: string;
  dominantNeeds: string;
  status: string;
}

export function CatalogReleaseNotice() {
  const { settings, locale } = useApp();
  const isEn = locale === "en";
  if (!settings.promoBanner.active) return null;

  return (
    <section aria-label={isEn ? "2027 Catalog Release" : "Pengumuman Katalog 2027"} className="pt-8 sm:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--card-bg)] shadow-xs">
          {/* Formal left vertical brass accent bar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#0B1F3A] via-[#A8843E] to-[#0B1F3A]"
          />

          <div className="flex flex-col gap-4 py-4 pl-5 pr-5 sm:flex-row sm:items-center sm:justify-between sm:pl-6 sm:pr-6">
            <div className="flex items-start gap-3.5 sm:items-center">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#E2C78E] dark:bg-[#D4B474]/15 dark:text-[#E2C78E]">
                <CalendarCheck2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#A8843E]">
                    {isEn ? "CATALOG RELEASE · 2027 EDITION" : "PEMBARUAN KATALOG · EDISI 2027"}
                  </span>
                  <span className="hidden h-3 w-px bg-[var(--border-strong)] sm:inline-block" />
                  <span className="hidden text-[11px] font-semibold text-[#1B4B8A] dark:text-[#93C5FD] sm:inline">
                    {isEn ? "Ready for Annual RBB & TNA Planning" : "Siap Perencanaan RBB & TNA Tahunan"}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)] sm:text-[13.5px]">
                  {isEn ? settings.promoBanner.textEn : settings.promoBanner.textId}
                </p>
              </div>
            </div>

            <Link
              href={settings.promoBanner.ctaHref}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#0B1F3A] bg-[var(--surface)] px-4.5 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:border-[#D4B474]/60 dark:text-[#E2C78E] dark:hover:bg-[#D4B474] dark:hover:text-[#071528]"
            >
              {isEn ? "View Pricing & Partnerships" : settings.promoBanner.ctaLabelId}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SegmentTilesSection({ segments }: { segments: SegmentTileDTO[] }) {
  const { selectedSegment, setSelectedSegment, locale } = useApp();
  const isEn = locale === "en";

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="h-[2px] w-6 bg-[#A8843E]" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1B4B8A] dark:text-[#D4B474]">
                {isEn ? "Solutions by Institutional Profile" : "Solusi Berdasarkan Profil Institusi"}
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl lg:text-[34px]">
              {isEn ? "Curated Programs for 10 Financial Services Segments" : "Kurasi Program untuk 10 Segmen Jasa Keuangan"}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
              {isEn
                ? "Select your institution type to view curated curricula, regulatory references, and recommended packages."
                : "Klik segmen institusi Anda untuk langsung membuka kurikulum, regulasi, dan rekomendasi paket."}
            </p>
          </div>
          {selectedSegment && (
            <button
              type="button"
              onClick={() => setSelectedSegment(null)}
              className="self-start rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface)] sm:self-auto"
            >
              Reset preferensi segmen
            </button>
          )}
        </div>

        <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {segments.map((seg, idx) => {
            const Icon = ICON_MAP[seg.icon] ?? Landmark;
            const active = selectedSegment === seg.slug;
            return (
              <motion.div
                key={seg.slug}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.25, delay: idx * 0.025 }}
              >
                <Link
                  href={`/solusi/${seg.slug}`}
                  onClick={() => setSelectedSegment(seg.slug)}
                  className={`group rti-card rti-card-hover relative flex h-full flex-col overflow-hidden p-5 ${
                    active ? "border-[#0B1F3A] ring-1 ring-[#0B1F3A]/30 dark:border-[#D4B474]" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#0B1F3A] transition-opacity dark:bg-[#D4B474] ${
                      active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                  />

                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                        active
                          ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                          : "border-[var(--border-subtle)] bg-[var(--surface)] text-[#0B1F3A] group-hover:border-[#0B1F3A] group-hover:bg-[#0B1F3A] group-hover:text-white dark:text-[#E2C78E]"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-[#0B1F3A] dark:group-hover:text-[#E2C78E]" />
                  </div>

                  <h3 className="mt-4 font-sans text-[14px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--royal)]">
                    {seg.nameId}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    {seg.dominantNeeds}
                  </p>
                  {seg.status === "DRAFT" && (
                    <span className="mt-3 inline-flex w-fit rounded border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                      Kurikulum khusus segera hadir
                    </span>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FactualStatsSection({
  stats,
}: {
  stats: { academies: number; programs: number; flagships: number; pathways: number; levels: number };
}) {
  const items = [
    { value: stats.academies, label: "Academy Spesialis", sub: "Cakupan menyeluruh fungsi perbankan" },
    { value: stats.programs, label: "Program Katalog 2027", sub: "Silabus terstruktur 25 elemen" },
    { value: stats.flagships, label: "Program Flagship", sub: "Learning journey 4 tahap" },
    { value: stats.pathways, label: "Learning Pathway", sub: "Peta jenjang karier & jabatan" },
    { value: stats.levels, label: "Level Kompetensi", sub: "Basic hingga Executive" },
  ];

  return (
    <section className="py-2">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-xl border border-[#D4B474]/30 px-6 py-8 text-white shadow-md rti-hex-grid sm:px-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#A8843E] via-[#E2C78E] to-[#A8843E]"
          />
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-white/12">
            {items.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.28, delay: idx * 0.04 }}
                className="flex flex-col lg:px-6 lg:first:pl-0 lg:last:pr-0"
              >
                <p className="font-editorial text-3xl font-semibold leading-none text-[#E2C78E] tabular-nums sm:text-[40px]">
                  {item.value}
                </p>
                <p className="mt-2.5 text-[13px] font-bold tracking-tight text-white">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-slate-300/85">
                  {item.sub}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export interface HotTopicCardDTO {
  no: number;
  slug: string;
  titleId: string;
  whyNowId: string;
  programCount: number;
  regulations: Array<{ code: string }>;
}

export function HotTopicsSection({ topics }: { topics: HotTopicCardDTO[] }) {
  return (
    <section className="border-y border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="h-[2px] w-6 bg-[#A8843E]" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1B4B8A] dark:text-[#D4B474]">
                8 Agenda Regulasi &amp; Strategis 2027
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl lg:text-[34px]">
              Prioritas Kepatuhan OJK, Bank Indonesia &amp; Industri
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
              8 fokus strategis 2027 yang langsung terhubung ke program pelatihan RBB Anda.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((ht, idx) => (
            <Link
              key={ht.slug}
              href={`/topik/${ht.slug}`}
              className={`group rti-card rti-card-hover relative flex flex-col overflow-hidden ${
                idx === 0
                  ? "border-[#0B1F3A] text-white rti-hex-grid sm:col-span-2"
                  : "p-5"
              }`}
            >
              {idx === 0 && (
                <div className="relative h-36 w-full overflow-hidden border-b border-white/15">
                  <Image
                    src="/brand/digital-banking-ai.jpg"
                    alt="Arsitektur tata kelola dan transformasi perbankan 2027"
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A] via-[#0B1F3A]/45 to-transparent" />
                  <div className="absolute inset-x-5 bottom-3 flex items-center justify-between gap-2">
                    <span className="rounded border border-[#D4B474]/45 bg-[#0B1F3A]/80 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#E2C78E] backdrop-blur-xs">
                      PRIORITAS UTAMA · TOPIK 01
                    </span>
                    <span className="rounded bg-white/15 px-2.5 py-0.5 tabular-nums text-[11px] font-bold text-white backdrop-blur-xs">
                      {ht.programCount} program
                    </span>
                  </div>
                </div>
              )}

              <div className={idx === 0 ? "flex flex-1 flex-col p-5" : "flex flex-1 flex-col"}>
                {idx !== 0 && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0B1F3A] dark:text-[#E2C78E]">
                      TOPIK {String(ht.no).padStart(2, "0")}
                    </span>
                    <span className="tabular-nums text-[11px] font-semibold text-[var(--text-secondary)]">
                      {ht.programCount} program
                    </span>
                  </div>
                )}

                <h3
                  className={`${idx === 0 ? "font-editorial text-xl font-semibold text-white sm:text-2xl" : "mt-3.5 font-sans text-[14.5px] font-bold text-[var(--text-primary)] group-hover:text-[var(--royal)]"} leading-snug`}
                >
                  {ht.titleId}
                </h3>

                <p
                  className={`mt-2 flex-1 text-xs leading-relaxed ${
                    idx === 0
                      ? "line-clamp-2 text-slate-200/85"
                      : "line-clamp-2 text-[var(--text-secondary)]"
                  }`}
                >
                  {ht.whyNowId}
                </p>

                <div
                  className={`mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 ${
                    idx === 0 ? "border-white/15" : "border-[var(--border-subtle)]"
                  }`}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {ht.regulations.slice(0, 2).map((r) => (
                      <span
                        key={r.code}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          idx === 0
                            ? "border border-white/15 bg-white/10 text-white"
                            : "border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {r.code}
                      </span>
                    ))}
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 transition-transform group-hover:translate-x-1 ${
                      idx === 0 ? "text-[#E2C78E]" : "text-[#0B1F3A] dark:text-[#E2C78E]"
                    }`}
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PartnershipLadderSection() {
  const stages = [
    {
      step: "01",
      tag: "Kebutuhan Taktis",
      title: "Pelatihan Individual & Tematik",
      desc: "Menjawab kebutuhan mendesak divisi melalui kelas in-house, publik, atau online dengan struktur investasi transparan.",
      outcome: "Implementasi cepat per unit kerja",
    },
    {
      step: "02",
      tag: "Efisiensi 6–21%",
      title: "Kontrak Kompetensi Tahunan",
      desc: "Annual Learning Partnership (12–60+ kredit) untuk kepastian anggaran RBB, satu perjanjian induk, dan kalender 12 bulan.",
      outcome: "Optimalisasi anggaran L&D tahunan",
      featured: true,
    },
    {
      step: "03",
      tag: "Evaluasi Terukur",
      title: "Pendampingan Implementasi",
      desc: "Review deliverable unit, coaching manajerial, dan evaluasi dampak 30-60-90 hari pasca-pelatihan.",
      outcome: "Peningkatan KPI & retensi kompetensi",
    },
    {
      step: "04",
      tag: "Mitra Strategis",
      title: "Konsultasi & Corporate Academy",
      desc: "Integrasi pelatihan + advisory RBB, ICOFR, CRMS, AI Governance, hingga perancangan Corporate University internal.",
      outcome: "Transformasi kapabilitas institusi",
    },
  ];

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="h-[2px] w-6 bg-[#A8843E]" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1B4B8A] dark:text-[#D4B474]">
                Model Kemitraan Divisi HRD &amp; L&amp;D
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl lg:text-[34px]">
              Skema Kemitraan Berjenjang Sesuai Maturitas Institusi
            </h2>
          </div>
          <Link
            href="/harga#kemitraan"
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1F3A] px-5 text-xs font-semibold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
          >
            Simulasi Paket Kemitraan
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stages.map((st, idx) => (
            <div
              key={st.step}
              className={`rti-card rti-card-hover relative flex flex-col overflow-hidden p-5 ${
                st.featured ? "border-[#0B1F3A] dark:border-[#D4B474]" : ""
              }`}
            >
              {st.featured && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#0B1F3A] dark:bg-[#D4B474]"
                />
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#A8843E]">
                  TAHAP {st.step}
                </span>
                <span className="rounded border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  {st.tag}
                </span>
              </div>

              {/* Compact Visual Step Height Indicator */}
              <div className="mt-4 flex h-10 items-end gap-1.5 rounded-lg bg-[var(--surface)] px-3 pb-2 pt-2">
                {[0, 1, 2, 3].map((bar) => (
                  <div
                    key={bar}
                    className={`flex-1 rounded-t-xs transition-all ${
                      bar <= idx ? "bg-[#0B1F3A] dark:bg-[#D4B474]" : "bg-[var(--border-subtle)]"
                    }`}
                    style={{ height: `${30 + bar * 22}%` }}
                  />
                ))}
              </div>

              <h3 className="mt-4 font-sans text-[15px] font-bold leading-snug text-[var(--text-primary)]">
                {st.title}
              </h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {st.desc}
              </p>

              <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] font-semibold text-[#1B4B8A] dark:text-[#D4B474]">
                {st.outcome}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function VerifiedProofSection({
  proofs,
}: {
  proofs: Array<{ id: string; type: string; title: string; contentJson: Record<string, string> }>;
}) {
  if (proofs.length === 0) return null;

  const docRefs = ["DOC-GRC-01", "DOC-ALCO-02", "DOC-IMP-03"];

  return (
    <section className="border-t border-[var(--border-subtle)] bg-[var(--surface-muted)]/55 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[var(--border-subtle)] pb-6">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-[2px] w-6 bg-[#A8843E]" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1B4B8A] dark:text-[#D4B474]">
              Tata Kelola Mutu &amp; Keluaran Pelatihan
            </span>
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl lg:text-[34px]">
            Deliverable Terstandar untuk Pertanggungjawaban HRD
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Setiap peserta dan unit kerja memperoleh kertas kerja aplikatif, workbook terstruktur, serta action plan 30-60-90 hari. Logo &amp; testimoni klien hanya dipublikasikan setelah verifikasi tertulis.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {proofs.map((item, idx) => (
            <div
              key={item.id}
              className="rti-card rti-card-hover flex flex-col overflow-hidden p-6"
            >
              {/* Formal Corporate Document Specimen */}
              <div className="mb-5 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)]">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--card-bg)] px-3.5 py-2 text-[10px] font-bold">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[#0B1F3A] dark:text-[#E2C78E]">
                    <FileCheck2 className="h-3.5 w-3.5 text-[#A8843E]" />
                    {docRefs[idx] ?? `DOC-RTI-0${idx + 1}`}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--teal)]">
                    <CheckCircle2 className="h-3 w-3" /> Terverifikasi
                  </span>
                </div>

                <div className="p-4">
                  {idx === 0 && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-1.5 text-[9.5px] font-bold">
                        <span className="rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 py-1 text-[#0B1F3A] dark:text-white">
                          Risk ID
                        </span>
                        <span className="rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 py-1 text-[var(--text-secondary)]">
                          Control Matrix
                        </span>
                        <span className="rounded border border-[var(--teal)]/25 bg-[var(--teal)]/10 px-2 py-1 text-[var(--teal)]">
                          ToD / ToE
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-12 rounded-xs bg-[#0B1F3A]/25 dark:bg-white/25" />
                        <span className="h-2 flex-1 rounded-xs bg-[var(--border-subtle)]" />
                        <span className="h-2 w-8 rounded-xs bg-[var(--teal)]/45" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-12 rounded-xs bg-[#0B1F3A]/15 dark:bg-white/15" />
                        <span className="h-2 w-3/5 rounded-xs bg-[var(--border-subtle)]" />
                        <span className="h-2 w-10 rounded-xs bg-[#A8843E]/55" />
                      </div>
                    </div>
                  )}
                  {idx === 1 && (
                    <div className="flex h-14 items-end gap-2.5 border-b border-[var(--border-subtle)] px-1 pb-1">
                      <div className="h-5 flex-1 rounded-t-xs bg-[#0B1F3A]/20 dark:bg-white/20" />
                      <div className="h-8 flex-1 rounded-t-xs bg-[#1B4B8A]/50" />
                      <div className="h-10 flex-1 rounded-t-xs bg-[#1B4B8A]/80" />
                      <div className="h-13 flex-1 rounded-t-xs bg-[#0B1F3A] dark:bg-[#D4B474]" />
                    </div>
                  )}
                  {idx >= 2 && (
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                      <div className="rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] py-2 text-[#0B1F3A] dark:text-white">
                        Hari 30
                        <span className="mt-0.5 block text-[8.5px] font-medium text-[var(--text-secondary)]">
                          Quick Wins
                        </span>
                      </div>
                      <div className="rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] py-2 text-[#1B4B8A] dark:text-[#93C5FD]">
                        Hari 60
                        <span className="mt-0.5 block text-[8.5px] font-medium text-[var(--text-secondary)]">
                          Rollout
                        </span>
                      </div>
                      <div className="rounded border border-[#A8843E]/35 bg-[#A8843E]/10 py-2 text-[#856426] dark:text-[#E2C78E]">
                        Hari 90
                        <span className="mt-0.5 block text-[8.5px] font-medium opacity-85">
                          Impact Review
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#A8843E]">
                {item.contentJson.category || "Deliverable"}
              </span>
              <h3 className="mt-2 font-sans text-[15.5px] font-bold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.contentJson.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  const { settings, setCartOpen, locale } = useApp();
  const isEn = locale === "en";
  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    isEn
      ? `Hello ${settings.brand.name} Team, we would like to schedule a 30-minute consultation for our 2027 training plan.`
      : `Halo Tim ${settings.brand.name}, kami dari Divisi HRD/L&D ingin menjadwalkan konsultasi 30 menit untuk perencanaan pelatihan 2027.`
  );

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-[#D4B474]/30 p-8 text-white shadow-xl rti-hex-grid sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#A8843E] via-[#E2C78E] to-[#A8843E]"
          />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-[2px] w-6 bg-[#E2C78E]" aria-hidden="true" />
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#E2C78E]">
                  {settings.brand.brandPromise}
                </span>
              </div>
              <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
                {isEn
                  ? "Discuss Your Institution's 2027 Human Capital & RBB Training Plan"
                  : "Diskusikan Rencana Pengembangan SDM & RBB 2027 Institusi Anda"}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-200/90 sm:text-[15px]">
                {isEn
                  ? "Our learning consultants are ready to assist with in-house syllabi, flagship programs, and Annual Learning Partnership calendars aligned with business targets and OJK regulations."
                  : "Tim konsultan pembelajaran kami siap membantu penyusunan silabus in-house, program flagship, hingga rancangan Annual Learning Partnership yang selaras dengan target bisnis dan ketentuan OJK."}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#E2C78E] px-6 text-sm font-bold text-[#071528] transition hover:bg-white"
                >
                  {isEn ? "Request Official Proposal" : "Ajukan Permintaan Penawaran"}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href="/kontak"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/25 bg-white/[0.06] px-5 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/12"
                >
                  {isEn ? "Schedule 30-Min Consultation" : "Jadwalkan Konsultasi 30 Menit"}
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#2DD4BF]/35 bg-[#0F766E] px-5 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  <MessageCircle className="h-4 w-4" />
                  {settings.contact.consultationPhoneDisplay}
                </a>
              </div>
            </div>

            {/* Formal Corporate HRD & Procurement Service Desk Specification with Editorial Visual */}
            <div className="overflow-hidden rounded-xl border border-white/15 bg-white/[0.05] backdrop-blur-xs lg:col-span-5">
              <div className="relative h-32 w-full overflow-hidden border-b border-white/15">
                <Image
                  src="/brand/banking-advisory.jpg"
                  alt="Materi workbook, kertas kerja dan konsultasi pelatihan HRD perbankan"
                  fill
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/90 via-[#0B1F3A]/35 to-transparent" />
                <p className="absolute bottom-3 left-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#E2C78E]">
                  HRD, L&amp;D &amp; PROCUREMENT DESK
                </p>
              </div>
              <div className="p-5">
                <ul className="space-y-3 text-xs text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#E2C78E]" />
                    <span>
                      <strong className="text-white">Proposal &lt; 24 Jam Kerja</strong> — silabus 25 elemen, CV trainer &amp; estimasi awal.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E2C78E]" />
                    <span>
                      <strong className="text-white">Kustomisasi TNA &amp; OJK</strong> — studi kasus disesuaikan profil risiko bank.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2C78E]" />
                    <span>
                      <strong className="text-white">Laporan Evaluasi Audit-Ready</strong> — pre/post-test, workbook &amp; sertifikat resmi.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
