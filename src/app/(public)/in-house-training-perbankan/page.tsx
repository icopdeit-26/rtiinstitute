import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Compass,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BreakevenCalculator } from "@/components/pricing/BreakevenCalculator";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta, SeoFaqSection } from "@/components/seo/SeoLeadSection";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
  type FaqSchemaItem,
} from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "In-House Training Perbankan — Kurikulum Custom & Studi Kasus Bank",
  description:
    "Layanan in-house training perbankan untuk 25–30 peserta/batch (on-site, online, hybrid). Kustomisasi studi kasus & regulasi OJK, diskon multi-batch 5–8%, proposal < 24 jam.",
  canonicalPath: "/in-house-training-perbankan",
  keywords: [
    "in house training perbankan",
    "in-house training bank",
    "pelatihan in-house bank",
    "corporate training perbankan",
    "customized training bank",
    "biaya in-house training perbankan",
  ],
});

const INHOUSE_STEPS = [
  {
    no: "01",
    title: "Diagnosa Kebutuhan & Konteks Bank",
    desc: "Memetakan target RBB, profil risiko, temuan audit, dan level jabatan peserta melalui TNA atau sesi briefing singkat bersama HRD & user division.",
  },
  {
    no: "02",
    title: "Kustomisasi Silabus & Studi Kasus",
    desc: "Menyesuaikan pokok bahasan, contoh kasus transaksi/produk, dan template kertas kerja agar relevan dengan SOP dan kebijakan internal bank.",
  },
  {
    no: "03",
    title: "Eksekusi Praktis (On-Site / Online / Hybrid)",
    desc: "Fasilitasi interaktif oleh trainer praktisi perbankan melalui simulasi, role-play, analisis kasus, dan penyusunan action plan 30–60–90 hari.",
  },
  {
    no: "04",
    title: "Evaluasi & Laporan Pertanggungjawaban HRD",
    desc: "Pengukuran pre-test, post-test, evaluasi reaksi (Kirkpatrick Level 1–2), penerbitan sertifikat resmi, serta laporan hasil dan rekomendasi tindak lanjut.",
  },
];

const INHOUSE_FAQS: FaqSchemaItem[] = [
  {
    question: "Berapa jumlah peserta ideal untuk satu batch In-House Training Perbankan?",
    answer:
      "Kapasitas standar satu batch in-house adalah 25–30 peserta agar diskusi studi kasus dan simulasi tetap efektif. Bila peserta lebih dari 30 orang, tersedia opsi penambahan peserta (60% harga publik/orang) atau pembagian multi-batch dengan diskon 5–8%.",
  },
  {
    question: "Apakah In-House Training dapat dilaksanakan di luar Jakarta?",
    answer:
      "Ya. RTI Institute menyelenggarakan in-house training di seluruh kota di Indonesia maupun secara Live Online/Hybrid. Untuk on-site di luar Jabodetabek, penyesuaian biaya transportasi dan akomodasi fasilitator disampaikan secara transparan di awal penawaran.",
  },
  {
    question: "Apakah materi bisa disesuaikan dengan SOP, temuan audit, atau produk internal bank kami?",
    answer:
      "Ya. Kustomisasi materi dan studi kasus termasuk dalam cakupan standar in-house training kami, dengan tetap menjaga kerahasiaan data dan dokumen internal bank Anda.",
  },
  {
    question: "Bagaimana jika bank membutuhkan pelaksanaan beberapa batch atau program sepanjang tahun?",
    answer:
      "Untuk 3–5 batch tersedia potongan multi-batch 5%, 6–11 batch sebesar 8%, dan untuk kebutuhan 12 kelas atau lebih per tahun tersedia Annual Learning Partnership dengan efisiensi 6–21%.",
  },
];

export default async function InHouseTrainingPage() {
  const [inhouseTiers, flagships, settings, requestHeaders] = await Promise.all([
    prisma.priceTier.findMany({
      where: { deletedAt: null, format: "INHOUSE" },
      orderBy: { inhousePrice: "asc" },
    }),
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
    getSiteSettings(),
    headers(),
  ]);

  const calculatorTiers = inhouseTiers.map((t) => ({
    key: t.key,
    tierName: t.tierName,
    refType: "tier" as const,
    format: t.format,
    hasPublic: t.publicPrice !== null,
  }));

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const schemas = [
    buildBreadcrumbJsonLd(siteUrl, [
      { name: "Beranda", path: "/" },
      { name: "Training Perbankan", path: "/training-perbankan" },
      { name: "In-House Training Perbankan", path: "/in-house-training-perbankan" },
    ]),
    buildServiceJsonLd({
      siteUrl,
      name: "In-House Training Perbankan & Customized Corporate Learning",
      description:
        "Pelatihan in-house eksklusif untuk 25–30 peserta per batch dengan kustomisasi studi kasus bank, trainer praktisi, dan laporan evaluasi Kirkpatrick.",
      path: "/in-house-training-perbankan",
      serviceType: "In-House Banking Training",
      providerName: settings.brand.name,
      catalogItems: flagships.map((f) => `${f.code} — ${f.titleId}`),
    }),
    buildFaqJsonLd(INHOUSE_FAQS),
  ];

  return (
    <div>
      <JsonLd data={schemas} nonce={nonce} />

      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Training Perbankan", href: "/training-perbankan" },
              { label: "In-House Training Perbankan" },
            ]}
          />
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
              <Building2 className="h-3.5 w-3.5" /> Customized Corporate Learning · 25–30 Peserta / Batch
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">
              In-House Training Perbankan yang Disesuaikan dengan Profil Risiko &amp; Target Bank Anda
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Tingkatkan kompetensi satu unit kerja sekaligus secara lebih hemat dan fokus. Materi,
              studi kasus, serta template kertas kerja diselaraskan dengan produk, SOP, regulasi OJK/BI,
              dan prioritas RBB institusi Anda—tersedia on-site di seluruh Indonesia, online, maupun hybrid.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/hrd-planner"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0B1F3A] px-5 text-sm font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                <Compass className="h-4 w-4" />
                Rancang Program di HRD Planner
              </Link>
              <Link
                href="/tna?tab=rfq"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#A8843E] bg-[#A8843E]/10 px-5 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
              >
                <ClipboardList className="h-4 w-4" />
                Minta Penawaran In-House (RFQ)
              </Link>
              <Link
                href="/request-tema"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--card-bg)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                Request Tema Kustom
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rti-card p-5">
              <Users className="h-5 w-5 text-[#1B4B8A] dark:text-[#E2C78E]" />
              <h2 className="mt-2.5 text-sm font-extrabold text-[var(--text-primary)]">
                Efisien Mulai 9 Peserta
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Kapasitas standar 25–30 peserta per kelas memberikan biaya per peserta jauh lebih rendah
                dibanding mengirim tim ke kelas publik.
              </p>
            </div>
            <div className="rti-card p-5">
              <Layers className="h-5 w-5 text-[var(--gold-ink)]" />
              <h2 className="mt-2.5 text-sm font-extrabold text-[var(--text-primary)]">
                Studi Kasus &amp; Kerahasiaan Terjaga
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Diskusi terbuka terkait tantangan kredit, temuan audit, atau kendala operasional khusus
                internal bank dalam ruang kelas eksklusif.
              </p>
            </div>
            <div className="rti-card p-5">
              <ShieldCheck className="h-5 w-5 text-[#0F766E]" />
              <h2 className="mt-2.5 text-sm font-extrabold text-[var(--text-primary)]">
                Diskon Multi-Batch &amp; Kemitraan
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Potongan 5% (3–5 batch), 8% (6–11 batch), dan efisiensi 6–21% melalui skema Annual
                Learning Partnership (12–60+ kelas).
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* 4-Step In-House Execution */}
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
            METODOLOGI PELAKSANAAN
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            4 Tahap Penyelenggaraan In-House Training RTI Institute
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {INHOUSE_STEPS.map((st) => (
              <div key={st.no} className="rti-card p-5">
                <span className="inline-flex h-8 w-10 items-center justify-center rounded-md bg-[#0B1F3A] font-mono text-xs font-bold text-[#E2C78E]">
                  {st.no}
                </span>
                <h3 className="mt-3 font-sans text-base font-bold text-[var(--text-primary)]">
                  {st.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Breakeven Calculator */}
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Simulasi Titik Impas: In-House Training vs Kelas Publik
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
            Uji efisiensi anggaran pelatihan berdasarkan tier program dan jumlah peserta unit kerja Anda.
          </p>
          <div className="mt-4">
            <BreakevenCalculator
              tiers={calculatorTiers}
              initialTierKey="I2"
              disclaimer={settings.pricing.disclaimerText}
            />
          </div>
        </div>

        {/* Deliverables Checklist */}
        <div className="rti-card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
            Cakupan Standar Paket In-House Training
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs text-[var(--text-secondary)]">
            {[
              "Trainer praktisi senior & co-facilitator sesuai level kompetensi",
              "Kustomisasi modul, studi kasus, dan latihan sesuai konteks bank",
              "Materi digital, workbook peserta, dan template kertas kerja",
              "Pre-test, post-test, dan evaluasi reaksi (Kirkpatrick Level 1–2)",
              "Sertifikat keikutsertaan resmi RTI Institute",
              "Laporan pelaksanaan kelas & rekomendasi tindak lanjut HRD",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span className="text-[var(--text-primary)]">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top In-House Flagships */}
        <div>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">
              Program Flagship Terpopuler untuk In-House Rollout
            </h2>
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
                  <span className="font-mono text-xs font-bold text-[var(--gold-ink)]">
                    {flg.code} · {flg.durationLabel}
                  </span>
                  <h3 className="mt-2 font-sans text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--royal)]">
                    {flg.titleId}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {flg.taglineId}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--royal)]">
                  Lihat Opsi A/B/C <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        <ContextualLeadCta
          eyebrow="PROPOSAL IN-HOUSE TRAINING < 24 JAM"
          title="Diskusikan Kebutuhan In-House Training Unit Kerja Anda"
          description="Sampaikan topik, estimasi jumlah peserta, dan target jadwal. Tim konsultan kami menyiapkan draft silabus 25 elemen dan simulasi biaya."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin meminta proposal In-House Training Perbankan untuk tim kami.`}
          primaryHref="/tna?tab=rfq"
          primaryLabel="Ajukan Proposal In-House (RFQ)"
          secondaryHref="/hrd-planner"
          secondaryLabel="Buka HRD Planner"
        />
      </section>

      <SeoFaqSection
        title="Pertanyaan Umum tentang In-House Training Perbankan"
        items={INHOUSE_FAQS}
        ctaHref="/tna?tab=rfq"
        ctaLabel="Minta Penawaran In-House"
      />
    </div>
  );
}
