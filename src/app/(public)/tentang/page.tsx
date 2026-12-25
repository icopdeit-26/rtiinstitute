import { CatalogDownloadLink } from "@/components/shared/CatalogDownloadLink";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Briefcase,
  Building2,
  GraduationCap,
  Monitor,
  Network,
  Presentation,
  Users,
  BookOpen,
  ClipboardList,
  MessageCircle,
  Zap,
  Download,
  Layers,
  ShieldCheck,
  Target,
} from "lucide-react";
import { getSiteSettings } from "@/lib/cms/settings";
import { getCatalogStats } from "@/lib/catalog/queries";
import { getServerLocale } from "@/lib/i18n/locale";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildAboutPageJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import {
  CAPABILITY_MODEL_6_STEPS,
  DELIVERY_METHODS_12,
  DESIGN_PRINCIPLES_5,
  KIRKPATRICK_LEVELS,
  PARTNERSHIP_GOVERNANCE,
  PARTNERSHIP_STAGES,
  QUALITY_TARGETS_6,
  REGISTRATION_PROCESS_6,
  RTI_FOUR_ROLES,
  WHY_RTI_12,
} from "@/data/catalog-reference-2027";

const deliveryIcons = [
  Building2, Users, Monitor, Network, ClipboardList, GraduationCap,
  Target, Presentation, MessageCircle, Zap, Briefcase, BookOpen,
] as const;

const deliveryLevelNames: Record<string, string> = {
  B: "Basic", I: "Intermediate", A: "Advanced", E: "Executive",
};

export const metadata: Metadata = buildPageMetadata({
  title: "Tentang Kami — Strategic Learning & Human Capital Partner Perbankan",
  description:
    "Profil RTI Institute (Riset Teknologi Indonesia): 4 Peran Strategis, Strategic Partnership Model, 6-Step Capability Development Model, Evaluasi Kirkpatrick Level 1–4, dan 12 Keunggulan Layanan.",
  canonicalPath: "/tentang",
  keywords: [
    "tentang RTI Institute",
    "Riset Teknologi Indonesia",
    "lembaga pelatihan perbankan Jakarta",
    "konsultan human capital perbankan",
  ],
});

export default async function AboutPage() {
  const [settings, locale, requestHeaders, stats] = await Promise.all([
    getSiteSettings(),
    getServerLocale(),
    headers(),
    getCatalogStats(),
  ]);
  const isEn = locale === "en";
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Tentang Kami", path: "/tentang" },
  ]);
  const aboutJsonLd = buildAboutPageJsonLd(settings, siteUrl);

  return (
    <div className="w-full min-w-0 max-w-full">
      <JsonLd data={[breadcrumbJsonLd, aboutJsonLd]} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: isEn ? "About Us" : "Tentang Kami" }]} />
          <div className="grid min-w-0 grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-7">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-[2px] w-6 bg-[#A8843E]" aria-hidden="true" />
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1B4B8A] dark:text-[#D4B474]">
                  {settings.brand.legalName}
                </span>
              </div>
              <h1 className="mt-3 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl lg:text-[42px]">
                {settings.brand.name} — {settings.brand.positioning}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {settings.brand.tagline} RTI Institute adalah unit pembelajaran dan pengembangan
                kapabilitas dari Riset Teknologi Indonesia yang membantu perbankan merancang,
                menjalankan, mengukur, dan menanamkan kompetensi guna mencapai target Rencana Bisnis
                Bank (RBB).
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-6">
                {[
                  { v: stats.academies, l: "Academy" },
                  { v: stats.programs, l: "Program" },
                  { v: stats.levels, l: "Level" },
                  { v: stats.pathways, l: "Pathway" },
                  { v: stats.flagships, l: "Flagship" },
                  { v: stats.hotTopics, l: "Hot Topics" },
                ].map((s) => (
                  <div key={s.l}>
                    <p className="font-editorial text-2xl font-semibold text-[#0B1F3A] dark:text-[#E2C78E]">
                      {s.v.toLocaleString(isEn ? "en-US" : "id-ID")}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--text-secondary)]">{s.l}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="min-w-0 space-y-3 lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-[var(--border-strong)] shadow-md">
                <div className="relative aspect-[16/10] w-full bg-[#0B1F3A]">
                  <Image
                    src="/brand/executive-workshop.jpg"
                    alt={
                      isEn
                        ? "RTI Institute executive banking workshop"
                        : "Pembelajaran eksekutif perbankan RTI Institute"
                    }
                    fill
                    priority
                    sizes="(min-width: 1024px) 42vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <CatalogDownloadLink label="Executive Summary Katalog 2027"
                href="/downloads/03_Executive_Summary_Catalog_2027.pdf"
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#A8843E]/50 bg-[#A8843E]/10 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh Executive Summary Catalog 2027 (PDF)
              </CatalogDownloadLink>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full min-w-0 max-w-7xl space-y-8 px-4 py-8 sm:space-y-12 sm:px-6 sm:py-12 lg:px-8">
        {/* 4 Peran RTI Institute */}
        <div>
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
            STRATEGIC POSITIONING
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            4 Peran Strategis RTI Institute
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RTI_FOUR_ROLES.map((r) => (
              <div key={r.no} className="rti-card p-5">
                <span className="inline-flex h-7 w-9 items-center justify-center rounded bg-[#0B1F3A] font-mono text-xs font-bold text-[#E2C78E]">
                  {r.no}
                </span>
                <h3 className="mt-3 font-sans text-base font-bold text-[var(--text-primary)]">
                  {r.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {r.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Strategic Partnership Model & Governance */}
        <div className="rti-card min-w-0 p-4 sm:p-8">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
            STRATEGIC PARTNERSHIP MODEL
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Dari Pelatihan Individual ke Kemitraan Kompetensi Berkelanjutan
          </h2>
          <p className="mt-2 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            Hubungan kerja sama tumbuh bertahap: dari peningkatan kompetensi individu menuju
            kapabilitas unit kerja, perubahan proses, hingga ketahanan institusi.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PARTNERSHIP_STAGES.map((st) => (
              <div
                key={st.stage}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4"
              >
                <div>
                  <span className="font-mono text-xs font-extrabold text-[var(--gold-ink)]">
                    TAHAP {st.stage}
                  </span>
                  <h3 className="mt-1 font-sans text-sm font-bold text-[var(--text-primary)]">
                    {st.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {st.scope}
                  </p>
                </div>
                <span className="mt-4 inline-flex w-fit rounded bg-[#0B1F3A] px-2.5 py-1 font-mono text-[10.5px] font-bold text-[#E2C78E]">
                  Hasil: {st.result}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
            <h3 className="font-sans text-sm font-bold uppercase tracking-wider text-[var(--royal)]">
              Tata Kelola Kemitraan (4 Pilar)
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PARTNERSHIP_GOVERNANCE.map((g) => (
                <div
                  key={g.no}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-3.5 text-xs"
                >
                  <p className="font-bold text-[var(--text-primary)]">
                    {g.no}. {g.title}
                  </p>
                  <p className="mt-1 text-[var(--text-secondary)]">{g.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RTI Capability Development Model (6 Steps) + 5 Principles */}
        <div className="rti-card min-w-0 p-4 sm:p-8">
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
                LEARNING PHILOSOPHY
              </span>
              <h2 className="mt-1.5 text-2xl font-semibold text-[var(--text-primary)]">
                RTI Capability Development Model (6 Langkah)
              </h2>
            </div>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Beyond Training. Building Capabilities. Delivering Business Impact.
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITY_MODEL_6_STEPS.map((m) => (
              <div
                key={m.step}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-4"
              >
                <span className="inline-flex h-7 w-10 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[11px] font-bold text-[#E2C78E]">
                  {m.step}
                </span>
                <h3 className="mt-3 font-sans text-base font-bold text-[var(--text-primary)]">
                  {m.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {m.caption}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
              5 Prinsip Desain Pembelajaran
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {DESIGN_PRINCIPLES_5.map((p) => (
                <div
                  key={p.title}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-3 text-xs"
                >
                  <p className="font-bold text-[var(--text-primary)]">{p.title}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Responsive delivery methodology — no fixed-width tables on mobile. */}
        <section aria-labelledby="delivery-methods-title" className="rti-card min-w-0 p-4 sm:p-6 lg:p-8">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
            DELIVERY METHODOLOGY
          </span>
          <h2 id="delivery-methods-title" className="mt-2 text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {DELIVERY_METHODS_12.length} Metode Pelaksanaan Pembelajaran
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Pilih metode sesuai tujuan pembelajaran, profil peserta, dan kebutuhan institusi Anda.
          </p>
          <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 sm:gap-4">
            {DELIVERY_METHODS_12.map((dm, index) => {
              const Icon = deliveryIcons[index] ?? BookOpen;
              return (
                <article key={dm.method} className="flex min-w-0 flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#A8843E]/12 text-[#98712E] dark:text-[#E2C78E]">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-[15px] font-bold leading-snug text-[var(--text-primary)]">{dm.method}</h3>
                      <p className="mt-1 break-words text-sm leading-relaxed text-[var(--text-secondary)]">{dm.desc}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex-1 border-t border-[var(--border-subtle)] pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">Paling sesuai untuk</p>
                    <p className="mt-1 break-words text-sm font-medium leading-relaxed text-[var(--text-primary)]">{dm.bestFor}</p>
                  </div>
                  <div aria-label="Level kompetensi" className="mt-3 flex flex-wrap gap-1.5">
                    {dm.levels.split("·").map((level) => {
                      const name = deliveryLevelNames[level.trim()] ?? level.trim();
                      return <span key={name} className="rounded-md border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)]">{name}</span>;
                    })}
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-5 flex flex-col gap-3 rounded-xl bg-[#0B1F3A] p-4 text-white sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0">
              <p className="text-sm font-bold">Butuh metode yang tepat untuk tim Anda?</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">Diskusikan format, durasi, dan target kompetensi bersama RTI Institute.</p>
            </div>
            <Link href="/request-tema" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#E2C78E] px-4 py-2 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#F0D9AA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Konsultasi Pelatihan <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </section>

        {/* Quality assurance has its own full-width layout. */}
        <section aria-label="Quality assurance and measurement" className="rti-card min-w-0 p-4 sm:p-6 lg:p-8">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#0F766E]">
              QUALITY ASSURANCE &amp; MEASUREMENT
            </span>
            <h2 className="mt-1 font-sans text-xl font-bold text-[var(--text-primary)]">
              Evaluasi Kirkpatrick Level 1–4
            </h2>
            <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {KIRKPATRICK_LEVELS.map((k) => (
                <div
                  key={k.level}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3 text-xs"
                >
                  <div className="flex flex-wrap items-start gap-1.5">
                    <span className="font-bold text-[var(--text-primary)]">
                      {k.level} · {k.focus}
                    </span>
                    <span className="w-full break-words text-xs text-[var(--text-secondary)]">{k.instrument}</span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{k.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                6 Target Mutu Pembelajaran
              </h3>
              <div className="mt-2.5 grid min-w-0 grid-cols-2 gap-2 text-xs sm:grid-cols-3 lg:grid-cols-6">
                {QUALITY_TARGETS_6.map((q) => (
                  <div
                    key={q.metric}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-2.5"
                  >
                    <p className="font-mono text-sm font-extrabold text-[#0F766E]">{q.target}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{q.metric}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                Evaluasi lanjutan 30, 60, dan 90 hari untuk program strategis. Target pembelajaran
                dipisahkan dari target bisnis; RTI Institute tidak memberikan jaminan peningkatan
                kinerja.
              </p>
            </div>
        </section>

        {/* 12 Why RTI Institute */}
        <div>
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
            WHY RTI INSTITUTE
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            12 Keunggulan Pendekatan Layanan RTI Institute
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_RTI_12.map((w) => (
              <div key={w.no} className="rti-card p-5">
                <span className="font-mono text-xs font-extrabold text-[var(--gold-ink)]">{w.no}</span>
                <h3 className="mt-1.5 font-sans text-sm font-bold text-[var(--text-primary)]">
                  {w.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {w.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 6-Step Request & Registration Process + Integrity & CTA */}
        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rti-card min-w-0 p-4 sm:p-6 lg:col-span-8">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--royal)]">
              REQUEST &amp; REGISTRATION PROCESS
            </span>
            <h2 className="mt-1 font-sans text-xl font-bold text-[var(--text-primary)]">
              6 Langkah Pengajuan hingga Evaluasi Program
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {REGISTRATION_PROCESS_6.map((p) => (
                <div
                  key={p.step}
                  className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5 text-xs"
                >
                  <span className="flex h-7 w-8 shrink-0 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[11px] font-bold text-[#E2C78E]">
                    {p.step}
                  </span>
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{p.title}</p>
                    <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3 text-xs">
              <div className="flex items-start gap-2">
                <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4B8A]" />
                <span className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Transparansi Rate Card:</strong>{" "}
                  berbasis Pricing Matrix resmi 2027.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-ink)]" />
                <span className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Integritas Terverifikasi:</strong>{" "}
                  rujukan klien/trainer hanya dengan persetujuan tertulis.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Kepatuhan UU PDP:</strong> tata
                  kelola data sesuai UU No. 27/2022.
                </span>
              </div>
            </div>
          </div>

          <aside className="rti-card flex h-fit min-w-0 flex-col justify-between p-4 sm:p-6 lg:col-span-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
                <Layers className="h-3.5 w-3.5" /> LANGKAH BERIKUTNYA
              </span>
              <h2 className="mt-2 font-sans text-lg font-bold text-[var(--text-primary)]">
                Mulai Perencanaan SDM 2027
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                  {stats.programs} program × 25 elemen terstruktur
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                  Kalender 12 bulan &amp; Competency Matrix
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                  TNA Form &amp; Template RFQ resmi siap pakai
                </li>
              </ul>
            </div>
            <div className="mt-5 grid gap-2.5">
              <Link
                href="/program"
                className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] text-xs font-semibold text-white transition hover:bg-[#1B4B8A]"
              >
                Buka katalog program
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/tna"
                className="flex h-11 items-center justify-center rounded-lg border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                Isi TNA Form / RFQ 2027
              </Link>
              <Link
                href="/dokumen"
                className="flex h-11 items-center justify-center rounded-lg bg-[#0F766E] text-xs font-semibold text-white transition hover:brightness-110"
              >
                Pusat Unduhan Katalog 2027
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
