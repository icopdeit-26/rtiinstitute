import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  Compass,
  Layers,
  ShieldCheck,
  Target,
} from "lucide-react";
import { STRATEGIC_PAGES, strategicPath } from "@/data/strategic-pages";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { FIVE_PRIORITY_ANNUAL_PROGRAMS } from "@/lib/catalog/mandatory-training";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta, SeoFaqSection } from "@/components/seo/SeoLeadSection";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildItemListJsonLd,
  buildServiceJsonLd,
  type FaqSchemaItem,
} from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Training Perbankan: Pelatihan SDM Bank",
  description:
    "Provider training perbankan untuk bank umum, BPD, bank syariah dan BPR/BPRS. Pilih pelatihan in-house atau publik dan ajukan proposal pengembangan SDM bank.",
  canonicalPath: "/training-perbankan",
  keywords: [
    "training perbankan",
    "pelatihan perbankan",
    "provider training perbankan",
    "vendor training perbankan",
    "jasa training bank",
    "jasa pelatihan karyawan bank",
    "penyedia training perbankan",
    "corporate training perbankan",
    "program pelatihan SDM bank",
  ],
});

const TRAINING_PERBANKAN_FAQS: FaqSchemaItem[] = [
  {
    question: "Lembaga jasa keuangan apa saja yang dilayani oleh RTI Institute?",
    answer:
      "RTI Institute melayani Bank Umum Konvensional (KBMI 1–4), Bank Pembangunan Daerah (BPD), Bank Umum Syariah & UUS, BPR/BPRS, perusahaan pembiayaan (multifinance), asuransi, fintech, dan lembaga jasa keuangan lainnya di seluruh Indonesia.",
  },
  {
    question: "Bisakah program pelatihan disesuaikan dengan kebutuhan bank kami?",
    answer:
      "Bisa. Studi kasus, simulasi, dan kertas kerja dapat kami sesuaikan dengan profil risiko, temuan audit internal, dan target Rencana Bisnis Bank (RBB) institusi Anda.",
  },
  {
    question: "Format penyelenggaraan apa saja yang tersedia?",
    answer:
      "Tersedia In-House Training (on-site di kantor bank atau hotel, kapasitas standar 25–30 peserta), Live Online / Virtual Classroom, Blended / Hybrid Learning, serta Kelas Publik per peserta.",
  },
  {
    question: "Bagaimana cara meminta silabus, profil trainer, dan proposal?",
    answer:
      "Tim HRD atau pengadaan dapat mengisi HRD Training Planner atau formulir TNA/RFQ. Kami menargetkan rancangan silabus 25 elemen, kualifikasi trainer, dan estimasi awal dalam tiga hari kerja.",
  },
];

const HRD_BUYING_ANSWERS = [
  {
    q: "Cakupan Fungsi Bank",
    a: "12 Academy spesialis meliputi Sales & Kredit, GRC, Audit Internal, Treasury/ALCO, Operasional, Digital & Cyber, ESG/CRMS, Syariah, CX, dan Leadership.",
  },
  {
    q: "Keselarasan Regulasi",
    a: "Materi merujuk acuan regulasi & standar terkini (OJK, Bank Indonesia, PSAK, UU PDP, COSO, Basel) yang dimutakhirkan sebelum pelaksanaan.",
  },
  {
    q: "Jenjang Peserta",
    a: "4 level kompetensi berjenjang: Basic (Staf/Officer), Intermediate (Supervisor), Advanced (Manager/Pinca), hingga Executive (Kadiv/Direksi).",
  },
  {
    q: "Evaluasi & Deliverable",
    a: "Setiap kelas menyertakan workbook/template kerja, pre-test & post-test (Kirkpatrick Level 1–2), sertifikat resmi, dan laporan pelaksanaan untuk HRD.",
  },
];

export default async function TrainingPerbankanPage() {
  const [academies, flagships, segments, programCount, priorityPrograms, settings, requestHeaders] = await Promise.all([
    prisma.academy.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { programs: { where: { status: "PUBLISHED", deletedAt: null } } } } },
    }),
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      take: 6,
      include: { academy: { select: { shortName: true, colorHex: true } } },
    }),
    prisma.segment.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, nameId: true, dominantNeeds: true },
    }),
    prisma.program.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    prisma.program.findMany({
      where: {
        code: { in: Array.from(new Set(FIVE_PRIORITY_ANNUAL_PROGRAMS.flatMap((p) => p.programCodes))) },
        status: "PUBLISHED",
        deletedAt: null,
      },
      select: { code: true, slug: true, titleId: true },
    }),
    getSiteSettings(),
    headers(),
  ]);
  const priorityProgByCode = new Map(priorityPrograms.map((p) => [p.code, p]));

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;

  const schemas = [
    buildBreadcrumbJsonLd(siteUrl, [
      { name: "Beranda", path: "/" },
      { name: "Training Perbankan", path: "/training-perbankan" },
    ]),
    buildServiceJsonLd({
      siteUrl,
      name: "Jasa Training Perbankan & Pengembangan SDM Bank — RTI Institute",
      description:
        `Layanan pelatihan perbankan terstruktur lintas ${academies.length} Academy dan ${programCount} program untuk Bank Umum, BPD, Bank Syariah, BPR, dan LJK di Indonesia.`,
      path: "/training-perbankan",
      serviceType: "Banking Corporate Training & Human Capital Development",
      providerName: settings.brand.name,
      catalogItems: academies.map((a) => `${a.code} — ${a.nameId}`),
    }),
    buildItemListJsonLd({
      siteUrl,
      name: "12 Kategori Academy Training Perbankan RTI Institute",
      description: "Struktur 12 Academy pelatihan perbankan & jasa keuangan 2027.",
      path: "/training-perbankan",
      items: academies.map((a) => ({
        name: `${a.code} — ${a.nameId}`,
        url: `/academy/${a.slug}`,
        description: a.focusId,
      })),
    }),
    buildFaqJsonLd(TRAINING_PERBANKAN_FAQS),
  ];

  return (
    <div>
      <JsonLd data={schemas} nonce={nonce} />

      {/* Hero Section */}
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Training Perbankan" }]} />
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
              <Building2 className="h-3.5 w-3.5" /> Banking Training &amp; Human Capital Development Partner
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">
              Training Perbankan untuk Pengembangan Kompetensi SDM Bank
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Sebagai penyedia training perbankan, RTI Institute ({settings.brand.legalName}) menawarkan {programCount} program pelatihan
              perbankan lintas {academies.length} Academy spesialis—dirancang bagi Divisi Human Capital,
              L&amp;D, Corporate University, dan Procurement untuk menjawab target bisnis, penguatan
              manajemen risiko, dan kepatuhan regulasi OJK &amp; Bank Indonesia.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/hrd-planner"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0B1F3A] px-5 text-sm font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                <Compass className="h-4 w-4" />
                Susun Rencana di HRD Training Planner
              </Link>
              <Link
                href="/tna?tab=rfq"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#A8843E] bg-[#A8843E]/10 px-5 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
              >
                <ClipboardList className="h-4 w-4" />
                Request Training Proposal (RFQ)
              </Link>
              <Link
                href="/program"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--card-bg)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                Jelajahi {programCount} Program
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 4 Instant HRD Decision Answers */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HRD_BUYING_ANSWERS.map((item) => (
              <div key={item.q} className="rti-card p-5">
                <h2 className="font-sans text-sm font-extrabold text-[#1B4B8A] dark:text-[#E2C78E]">
                  {item.q}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* 12 Academies Directory */}
        <div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
                ARSITEKTUR KURIKULUM 2027
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {academies.length} Academy Pelatihan untuk Seluruh Fungsi Bank
              </h2>
            </div>
            <Link
              href="/program"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--royal)] hover:underline"
            >
              Lihat Direktori Lengkap {programCount} Program <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {academies.map((ac) => (
              <Link
                key={ac.slug}
                href={`/academy/${ac.slug}`}
                className="group rti-card rti-card-hover flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex rounded px-2.5 py-0.5 font-mono text-[11px] font-bold text-white"
                      style={{ backgroundColor: ac.colorHex }}
                    >
                      {ac.code}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                      {ac._count.programs} program
                    </span>
                  </div>
                  <h3 className="mt-3 font-sans text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--royal)]">
                    {ac.nameId}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {ac.focusId}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--royal)]">
                  Lihat daftar program {ac.shortName} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Service Modes Strip: In-House, HRD Solutions, Partnership */}
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rti-card flex flex-col justify-between p-6">
            <div>
              <Layers className="h-6 w-6 text-[#1B4B8A] dark:text-[#E2C78E]" />
              <h2 className="mt-3 font-sans text-lg font-bold text-[var(--text-primary)]">
                In-House Training Perbankan
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Pelatihan eksklusif 1 batch (25–30 peserta) dengan studi kasus internal bank, tersedia
                on-site, online, atau hybrid. Lebih hemat dibanding kelas publik mulai dari 9 peserta.
              </p>
            </div>
            <Link
              href="/in-house-training-perbankan"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--royal)] hover:underline"
            >
              Pelajari skema In-House Training <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rti-card flex flex-col justify-between p-6">
            <div>
              <Target className="h-6 w-6 text-[#0F766E]" />
              <h2 className="mt-3 font-sans text-lg font-bold text-[var(--text-primary)]">
                Solutions Center untuk HRD &amp; CorpU
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                10 solusi strategis dari Training Needs Analysis (TNA), Competency Gap Assessment,
                Annual Training Plan, hingga evaluasi dampak Kirkpatrick Level 1–4.
              </p>
            </div>
            <Link
              href="/solusi-hrd-bank"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--royal)] hover:underline"
            >
              Buka HRD Solution Center <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rti-card flex flex-col justify-between p-6">
            <div>
              <Award className="h-6 w-6 text-[var(--gold-ink)]" />
              <h2 className="mt-3 font-sans text-lg font-bold text-[var(--text-primary)]">
                Annual Learning Partnership (6–21%)
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Satu kontrak tahunan dengan 12–60+ Learning Credits lintas divisi untuk kepastian jadwal,
                efisiensi anggaran RBB, dan laporan kompetensi terpusat.
              </p>
            </div>
            <Link
              href="/harga#kemitraan"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--royal)] hover:underline"
            >
              Bandingkan paket &amp; tarif 2027 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Featured Flagships */}
        <div>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
                PROGRAM PRIORITAS 2027
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                Sorotan Program Flagship Perbankan (4-Stage Learning Journey)
              </h2>
            </div>
            <Link href="/flagship" className="text-xs font-bold text-[var(--royal)] hover:underline">
              Lihat seluruh 15 Flagship →
            </Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {flagships.map((flg) => (
              <Link
                key={flg.slug}
                href={`/flagship/${flg.slug}`}
                className="group rti-card rti-card-hover flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded bg-[#0B1F3A] px-2 py-0.5 font-mono font-bold text-[#E2C78E]">
                      {flg.code}
                    </span>
                    <span className="font-semibold text-[var(--text-secondary)]">
                      {flg.durationLabel}
                    </span>
                  </div>
                  <h3 className="mt-3 font-sans text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--royal)]">
                    {flg.titleId}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {flg.taglineId}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--royal)]">
                  Detail silabus &amp; Opsi A/B/C <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* 5 Prioritas Pelatihan Wajib Tahunan & Kepatuhan Regulasi OJK/BI */}
        <div className="rti-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                <ShieldCheck className="h-4 w-4" /> Annual Regulatory Training &amp; Compliance Partner
              </span>
              <h2 className="mt-1.5 text-2xl font-bold text-[var(--text-primary)]">
                5 Prioritas Program Pelatihan Tahunan Berbasis Regulasi OJK &amp; BI
              </h2>
              <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                Mitra pengembangan kompetensi SDM sektor jasa keuangan melalui program pelatihan
                berbasis regulasi OJK dan Bank Indonesia, dilengkapi program pendukung Cybersecurity
                Awareness, Personal Data Protection, BCM, dan GRC.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/program?mandatory=annual"
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-800 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-900"
              >
                Lihat Wajib Tahunan
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/regulasi#pelatihan-tahunan"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                Matriks Regulasi &amp; Anggaran OJK
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {FIVE_PRIORITY_ANNUAL_PROGRAMS.map((item) => (
              <div
                key={item.priority}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4"
              >
                <div>
                  <span className="inline-flex h-6 w-7 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[11px] font-bold text-[#E2C78E]">
                    0{item.priority}
                  </span>
                  <h3 className="mt-2.5 font-sans text-sm font-bold text-[var(--text-primary)]">
                    {item.program}
                  </h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    {item.targetMarket}
                  </p>
                  <p className="mt-1.5 font-mono text-[10.5px] font-semibold text-[var(--gold-ink)]">
                    {item.regulation}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
                  {item.programCodes.map((code) => {
                    const p = priorityProgByCode.get(code);
                    if (!p) return null;
                    return (
                      <Link
                        key={code}
                        href={`/program/${p.slug}`}
                        className="inline-flex items-center rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[var(--royal)] transition hover:border-[var(--royal)]"
                      >
                        {p.code} →
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Institutional Segments */}
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Kurasi Pelatihan Berdasarkan Jenis Institusi Keuangan
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">Untuk perusahaan pembiayaan, asuransi, fintech, dan lembaga jasa keuangan nonbank, lihat <Link href="/training-lembaga-jasa-keuangan" className="font-semibold text-[var(--royal)] hover:underline">pelatihan khusus lembaga jasa keuangan</Link> dan konsultasikan kebutuhan tim Anda.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {segments.map((seg) => (
              <Link
                key={seg.slug}
                href={`/solusi/${seg.slug}`}
                className="rti-card rti-card-hover p-4"
              >
                <p className="text-sm font-bold text-[var(--text-primary)]">{seg.nameId}</p>
                <p className="mt-1 line-clamp-2 text-[11.5px] text-[var(--text-secondary)]">
                  {seg.dominantNeeds}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Trust & Methodology Strip */}
        <div className="rti-card p-6 sm:p-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4B8A]" />
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Standar Silabus 25 Elemen</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Transparan sejak tahap proposal: relevansi regulasi, tujuan, pokok bahasan, studi
                  kasus, deliverables, hingga metode evaluasi.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Kepatuhan Tata Kelola &amp; UU PDP</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Seluruh data pengajuan klien diproses sesuai UU No. 27/2022; kerahasiaan kasus
                  internal bank dijaga secara ketat.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-ink)]" />
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Kualifikasi Trainer Terverifikasi</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Praktisi dan fasilitator senior industri keuangan dengan profil yang dapat ditinjau
                  HRD sebelum konfirmasi kelas.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="fx-heading">Training perbankan menurut topik</h2>
          <ul className="mt-5 grid gap-x-12 md:grid-cols-2">
            {STRATEGIC_PAGES.map((page) => (
              <li key={page.slug} className="fx-row">
                <Link href={strategicPath(page)} className="group block py-4">
                  <span className="font-semibold text-[var(--text-primary)] group-hover:underline">{page.label}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-[var(--text-secondary)]">{page.teaser}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <ContextualLeadCta
          eyebrow="VENDOR TRAINING PERBANKAN TERSTRUKTUR"
          title="Mari susun rencana pelatihan untuk tahun anggaran Anda"
          description="Gunakan HRD Training Planner untuk melihat rekomendasi program atau ajukan permintaan penawaran resmi (RFQ)."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin berkonsultasi mengenai kebutuhan training perbankan untuk institusi kami.`}
          primaryHref="/hrd-planner"
          primaryLabel="Mulai HRD Training Planner"
          secondaryHref="/tna?tab=rfq"
          secondaryLabel="Ajukan Proposal (RFQ)"
        />
      </section>

      <SeoFaqSection
        title="Pertanyaan Umum tentang Layanan Training Perbankan RTI Institute"
        items={TRAINING_PERBANKAN_FAQS}
        ctaHref="/hrd-planner"
        ctaLabel="Buka HRD Training Planner"
      />
    </div>
  );
}
