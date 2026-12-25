import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  Scale,
  Target,
  Users,
} from "lucide-react";
import { getSiteSettings } from "@/lib/cms/settings";
import { SECTORAL_TRAINING_BUDGET_MANDATES } from "@/lib/catalog/mandatory-training";
import { SectoralBudgetCalculator } from "@/components/catalog/SectoralBudgetCalculator";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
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
  title: "Solusi HRD, Human Capital & Corporate University Bank — 10 Layanan",
  description:
    "Pusat solusi HRD & L&D bank: Training Needs Analysis (TNA), Competency Gap Assessment, Annual Training Plan, Optimasi Budget, Learning Path, In-House Custom & Evaluasi Kirkpatrick.",
  canonicalPath: "/solusi-hrd-bank",
  keywords: [
    "solusi HRD bank",
    "training needs analysis bank",
    "annual training plan bank",
    "corporate university perbankan",
    "competency framework bank",
    "optimasi anggaran training bank",
  ],
});

interface HrdSolutionItem {
  no: string;
  title: string;
  problem: string;
  approach: string;
  stages: string[];
  stakeholders: string;
  deliverables: string;
  businessValue: string;
  ctaHref: string;
  ctaLabel: string;
}

const HRD_SOLUTIONS_10: HrdSolutionItem[] = [
  {
    no: "01",
    title: "Training Needs Analysis (TNA) Berbasis RBB",
    problem: "Usulan pelatihan dari divisi sering bersifat reaktif dan belum terhubung ke sasaran Rencana Bisnis Bank (RBB) maupun temuan audit.",
    approach: "Pemetaan kebutuhan pelatihan berbasis KPI unit kerja, perubahan regulasi OJK/BI, dan kesenjangan kompetensi prioritas.",
    stages: ["Briefing sasaran RBB & KPI", "Kuesioner & wawancara user division", "Prioritas program & matriks TNA"],
    stakeholders: "Head of HC, L&D Manager, Kepala Divisi Bisnis & Risiko",
    deliverables: "Dokumen TNA Unit Kerja, Peta Prioritas Program (T/S/R), Rekomendasi Katalog 2027",
    businessValue: "Anggaran training fokus pada kesenjangan kompetensi yang berdampak langsung pada target bisnis dan kepatuhan.",
    ctaHref: "/tna",
    ctaLabel: "Isi Formulir TNA Online",
  },
  {
    no: "02",
    title: "Competency Gap Assessment",
    problem: "Sulit membedakan pegawai yang membutuhkan pelatihan teknis mendasar vs penguatan manajerial lanjutan.",
    approach: "Pemetaan level kompetensi aktual terhadap target level jabatan (Level 1 Basic hingga Level 4 Executive).",
    stages: ["Penetapan standar level jabatan", "Asesmen kesenjangan per fungsi", "Rekomendasi Individual Development Plan (IDP)"],
    stakeholders: "Talent Management, HR Business Partner, L&D",
    deliverables: "Laporan Gap Kompetensi per Fungsi, Peta Rekomendasi IDP",
    businessValue: "Peserta masuk ke kelas yang tepat sasaran sehingga waktu kerja tidak terbuang untuk materi yang tidak relevan.",
    ctaHref: "/pathway",
    ctaLabel: "Lihat Matriks 13 Fungsi × 4 Level",
  },
  {
    no: "03",
    title: "Annual Training Plan & Kalender 12 Bulan",
    problem: "Pelaksanaan pelatihan sering menumpuk di akhir tahun karena tidak ada jadwal terstruktur sejak Q1.",
    approach: "Penyusunan kalender pembelajaran 12 bulan yang diselaraskan dengan siklus pelaporan, audit, dan batas RBB.",
    stages: ["Inventarisasi kebutuhan lintas divisi", "Penjadwalan per kuartal & segmen", "Review berkala Q1–Q4"],
    stakeholders: "L&D Manager, Corporate University, Divisi Perencanaan Strategis",
    deliverables: "Kalender Pelatihan 12 Bulan, Rencana Batch per Kuartal",
    businessValue: "Realisasi pelatihan merata sepanjang tahun dan ketersediaan trainer praktisi lebih terjamin.",
    ctaHref: "/kalender",
    ctaLabel: "Lihat Kalender Perbankan 2027",
  },
  {
    no: "04",
    title: "Training Budget Optimization (Efisiensi 6–21%)",
    problem: "Pembelian kelas secara ad-hoc membuat biaya per peserta tinggi dan proses pengadaan berulang.",
    approach: "Analisis titik impas (breakeven) In-House vs Publik serta konsolidasi ke skema Multi-Batch atau Annual Learning Partnership.",
    stages: ["Audit rencana jumlah kelas & peserta", "Simulasi breakeven & Learning Credits", "Penetapan 1 kontrak kemitraan tahunan"],
    stakeholders: "Head of HR, Procurement / Vendor Management, Finance",
    deliverables: "Simulasi Efisiensi Anggaran, Proposal Annual Learning Partnership",
    businessValue: "Efisiensi biaya 6–21% dengan tata kelola administrasi pengadaan yang jauh lebih ringkas.",
    ctaHref: "/harga",
    ctaLabel: "Buka Kalkulator & Paket Kemitraan",
  },
  {
    no: "05",
    title: "Learning Path Development (15 Jalur Karier)",
    problem: "Pelatihan berjalan parsial tanpa kesinambungan dari staf baru hingga pimpinan cabang/divisi.",
    approach: "Penerapan 15 Learning Pathway spesialis yang menghubungkan modul Basic → Intermediate → Advanced → Executive.",
    stages: ["Pemilihan fungsi prioritas", "Penyesuaian urutan modul & sertifikasi", "Rollout bertahap per angkatan"],
    stakeholders: "Corporate University, Talent Development, HRBP",
    deliverables: "Blueprint Jalur Pembelajaran Spesialis, Urutan Kurikulum Multi-Tahap",
    businessValue: "Mempercepat kesiapan kaderisasi pejabat kunci (branch manager, credit officer, risk & audit leader).",
    ctaHref: "/pathway",
    ctaLabel: "Jelajahi 15 Learning Pathway",
  },
  {
    no: "06",
    title: "Employee Competency Framework",
    problem: "Kamus kompetensi dan katalog pelatihan sering terpisah sehingga HRD kesulitan mencocokkan program.",
    approach: "Integrasi 6 Kompetensi Inti seluruh pegawai bank dengan Matriks Kompetensi 13 Fungsi × 4 Jenjang Jabatan.",
    stages: ["Review struktur jabatan bank", "Pemetaan kompetensi inti & teknis", "Tautan langsung ke kode program pelatihan"],
    stakeholders: "Organization Development (OD), Head of HC",
    deliverables: "Matriks Kompetensi Terpetakan ke Katalog Program & Flagship",
    businessValue: "Mempermudah penyusunan IDP, promosi jabatan, dan pertanggungjawaban pengembangan SDM ke Direksi.",
    ctaHref: "/pathway#matriks-fungsi",
    ctaLabel: "Lihat Competency Matrix",
  },
  {
    no: "07",
    title: "Customized In-House Training",
    problem: "Materi pelatihan umum sering terlalu normatif dan tidak menyentuh kasus transaksi atau kendala riil bank.",
    approach: "Kustomisasi silabus 25 elemen, studi kasus internal, serta fasilitasi oleh praktisi senior sesuai segmen bank.",
    stages: ["Intake kebutuhan & topik khusus", "Penyusunan draft silabus < 24 jam", "Pelaksanaan & debrief hasil kelas"],
    stakeholders: "L&D, Unit Bisnis, Unit Operasional & TI",
    deliverables: "Silabus Kustom 25 Elemen, Workbook & Template Kerja, Laporan Evaluasi",
    businessValue: "Peserta langsung membawa alat kerja dan rencana aksi yang dapat diterapkan keesokan harinya.",
    ctaHref: "/in-house-training-perbankan",
    ctaLabel: "Pelajari In-House Training",
  },
  {
    no: "08",
    title: "Technical & Regulatory Upskilling (OJK / BI / PDP)",
    problem: "Perubahan ketentuan OJK & BI (POJK 17/2026 RBB, CRMS, ICOFR, PTIBU, UU PDP, APU PPT) menuntut kesiapan cepat lintas fungsi.",
    approach: "Kurasi program berbasis Radar Regulasi 2027 dan 30 acuan ketentuan/standar resmi perbankan.",
    stages: ["Pemetaan dampak regulasi ke unit kerja", "Workshop teknis & simulasi kepatuhan", "Review kesiapan dokumen/kontrol"],
    stakeholders: "Compliance, Risk Management, Internal Audit, Legal, IT Security",
    deliverables: "Pemahaman Operasional Regulasi, Checklist Kesiapan & Kertas Kerja Kontrol",
    businessValue: "Mengurangi risiko temuan pemeriksaan regulator dan memperkuat tata kelola bank.",
    ctaHref: "/regulasi",
    ctaLabel: "Buka Radar Regulasi 2027",
  },
  {
    no: "09",
    title: "Leadership & Managerial Development",
    problem: "Staf teknis berprestasi sering kesulitan saat dipromosikan menjadi Supervisor, Branch Manager, atau Kepala Divisi.",
    approach: "Program kepemimpinan perbankan berbasis kasus nyata: coaching tim cabang, manajemen kinerja, negosiasi, dan kepemimpinan strategis.",
    stages: ["Pemetaan tantangan kepemimpinan per jenjang", "Workshop & simulasi coaching", "Action plan 30–60–90 hari"],
    stakeholders: "Direksi, Head of HC, Pemimpin Wilayah & Cabang",
    deliverables: "Toolkit Kepemimpinan & Coaching, Action Plan Peningkatan Kinerja Unit",
    businessValue: "Meningkatkan efektivitas supervisi cabang, retensi talenta, dan pencapaian target tim.",
    ctaHref: "/academy/leadership-human-capital-professional",
    ctaLabel: "Lihat Program Leadership Academy",
  },
  {
    no: "10",
    title: "Training Effectiveness Evaluation (Kirkpatrick L1–L4)",
    problem: "Direksi dan komite anggaran menanyakan bukti hasil pelatihan di luar sekadar daftar hadir dan skor kepuasan.",
    approach: "Evaluasi berjenjang dari reaksi & pembelajaran (Level 1–2 di setiap kelas) hingga review penerapan perilaku & KPI 30–60–90 hari (Level 3–4 untuk program strategis).",
    stages: ["Pre-test & post-test terukur", "Review deliverable & action plan", "Sesi follow-up implementasi 30–90 hari"],
    stakeholders: "Head of HC, L&D, Atasan Langsung Peserta, Direksi",
    deliverables: "Laporan Pre/Post-Test, Ringkasan Deliverable Unit, Evaluasi Tindak Lanjut",
    businessValue: "Memberikan bukti terukur bagi HRD dalam mengevaluasi efektivitas investasi pengembangan SDM.",
    ctaHref: "/tentang",
    ctaLabel: "Pelajari Model Evaluasi RTI",
  },
];

const HRD_CENTER_FAQS: FaqSchemaItem[] = [
  {
    question: "Apakah RTI Institute dapat membantu menyusun rencana pelatihan tahunan dari nol?",
    answer:
      "Ya. Melalui kombinasi formulir TNA 2027, HRD Training Planner, dan sesi diskusi bersama konsultan pembelajaran kami, RTI Institute membantu memetakan kebutuhan lintas divisi menjadi kalender pelatihan 12 bulan beserta simulasi anggarannya.",
  },
  {
    question: "Bagaimana mekanisme kerja sama untuk tim Procurement & Vendor Management bank?",
    answer:
      "Kami menyediakan dokumen lengkap untuk kebutuhan pengadaan: Katalog Resmi 2027, Silabus 25 Elemen, profil kualifikasi trainer, penawaran resmi terstruktur dengan ketentuan wilayah & PPN yang transparan, serta opsi satu kontrak induk melalui Annual Learning Partnership.",
  },
  {
    question: "Apakah RTI Institute menjamin kenaikan KPI bisnis setelah pelatihan?",
    answer:
      "Secara profesional, RTI Institute memisahkan target pembelajaran (kompetensi, deliverable, dan rencana aksi) dari target bisnis yang dipengaruhi banyak faktor operasional bank. Evaluasi dampak dilakukan secara transparan melalui kerangka Kirkpatrick Level 1–4.",
  },
];

export default async function HrdSolutionCenterPage() {
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;

  const schemas = [
    buildBreadcrumbJsonLd(siteUrl, [
      { name: "Beranda", path: "/" },
      { name: "Solusi HRD & Corporate University Bank", path: "/solusi-hrd-bank" },
    ]),
    buildServiceJsonLd({
      siteUrl,
      name: "HRD & Corporate University Solution Center untuk Perbankan",
      description:
        "10 solusi strategis pengembangan SDM bank: TNA, Competency Gap Assessment, Annual Training Plan, Budget Optimization, Learning Path, In-House Custom, dan Evaluasi Kirkpatrick.",
      path: "/solusi-hrd-bank",
      serviceType: "Banking Human Capital & Learning Development Advisory",
      providerName: settings.brand.name,
      catalogItems: HRD_SOLUTIONS_10.map((s) => s.title),
    }),
    buildFaqJsonLd(HRD_CENTER_FAQS),
  ];

  return (
    <div>
      <JsonLd data={schemas} nonce={nonce} />

      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Solusi HRD & Corporate University Bank" }]} />
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
              <Users className="h-3.5 w-3.5" /> Solutions for HRD, Human Capital &amp; Corporate University
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">
              10 Solusi Pengembangan SDM untuk Divisi HRD, L&amp;D &amp; Corporate University Bank
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Dirancang khusus untuk menjawab tantangan praktis Head of Human Capital, L&amp;D Manager,
              HRBP, dan Procurement perbankan—mulai dari pemetaan TNA, optimalisasi anggaran tahunan,
              hingga evaluasi efektivitas pelatihan pasca kelas.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/hrd-planner"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0B1F3A] px-5 text-sm font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                <Compass className="h-4 w-4" />
                Gunakan HRD Training Planner
              </Link>
              <Link
                href="/tna"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#A8843E] bg-[#A8843E]/10 px-5 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
              >
                <ClipboardCheck className="h-4 w-4" />
                Isi TNA Form / RFQ 2027
              </Link>
              <Link
                href="/dokumen"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--card-bg)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#0F766E]" />
                Unduh Paket Katalog &amp; Template HRD
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {HRD_SOLUTIONS_10.map((sol) => (
            <article key={sol.no} className="rti-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-7 w-10 items-center justify-center rounded bg-[#0B1F3A] font-mono text-xs font-bold text-[#E2C78E]">
                    {sol.no}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {sol.stakeholders}
                  </span>
                </div>

                <h2 className="mt-3 font-sans text-lg font-bold text-[var(--text-primary)]">
                  {sol.title}
                </h2>

                <div className="mt-4 space-y-3 text-xs leading-relaxed">
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3">
                    <p className="font-bold text-[#0B1F3A] dark:text-[#E2C78E]">Tantangan Umum HRD</p>
                    <p className="mt-1 text-[var(--text-secondary)]">{sol.problem}</p>
                  </div>

                  <div>
                    <p className="font-bold text-[var(--royal)]">Pendekatan RTI Institute</p>
                    <p className="mt-1 text-[var(--text-secondary)]">{sol.approach}</p>
                  </div>

                  <div>
                    <p className="font-bold text-[var(--text-primary)]">Tahapan Pelaksanaan</p>
                    <ol className="mt-1.5 flex flex-wrap gap-1.5">
                      {sol.stages.map((st, idx) => (
                        <li
                          key={st}
                          className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)]"
                        >
                          {idx + 1}. {st}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="grid gap-2.5 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-2">
                    <div>
                      <p className="inline-flex items-center gap-1 font-bold text-[#0F766E]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Deliverables
                      </p>
                      <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
                        {sol.deliverables}
                      </p>
                    </div>
                    <div>
                      <p className="inline-flex items-center gap-1 font-bold text-[var(--gold-ink)]">
                        <Target className="h-3.5 w-3.5" /> Nilai Bisnis
                      </p>
                      <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
                        {sol.businessValue}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                <Link
                  href={sol.ctaHref}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--royal)] hover:underline"
                >
                  {sol.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Kewajiban Minimum Anggaran Pengembangan SDM Bank & LJK (OJK) */}
        <div className="mt-12 rti-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
                <Scale className="h-4 w-4 text-[var(--gold-ink)]" /> Acuan Regulasi Anggaran Pengembangan SDM OJK
              </span>
              <h2 className="mt-1.5 text-2xl font-bold text-[var(--text-primary)]">
                Kewajiban Minimum Dana Pendidikan &amp; Pelatihan Bank dan LJK
              </h2>
              <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                Selain kewajiban pelatihan tahunan dan berkala, OJK menetapkan porsi minimum
                anggaran pengembangan kualitas SDM lintas sektor sebagai dasar penyusunan rencana
                pembelajaran tahunan dan RBB.
              </p>
            </div>
            <Link
              href="/regulasi#pelatihan-tahunan"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
            >
              Lihat Matriks Wajib Tahunan OJK &amp; BI
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SECTORAL_TRAINING_BUDGET_MANDATES.map((item) => (
              <div
                key={item.sector}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4"
              >
                <div>
                  <p className="font-editorial text-3xl font-bold text-[#0B1F3A] dark:text-[#E2C78E] tabular-nums">
                    {item.percentage}
                  </p>
                  <h3 className="mt-1.5 font-sans text-sm font-bold text-[var(--text-primary)]">
                    {item.sector}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Basis: {item.basis}
                  </p>
                  {item.note && (
                    <p className="mt-1.5 text-[11px] italic text-[var(--text-secondary)]">
                      {item.note}
                    </p>
                  )}
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--gold-ink)] underline underline-offset-2 hover:text-[#0B1F3A] dark:text-[#E2C78E]"
                >
                  {item.regulation}
                </a>
              </div>
            ))}
          </div>
          <SectoralBudgetCalculator />
          <p className="mt-4 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
            Catatan: Penelusuran regulasi per 24 November 2026 dan bukan inventaris lengkap seluruh
            ketentuan sektoral. Sebelum digunakan dalam perencanaan resmi, validasikan kembali
            terhadap izin usaha dan ketentuan pelaksanaan masing-masing institusi.
          </p>
        </div>

        <ContextualLeadCta
          eyebrow="KONSULTASI STRATEGIS HRD & PROCUREMENT"
          title="Jadwalkan Diskusi 30 Menit untuk Rencana Kompetensi & Anggaran Bank Anda"
          description="Tim konsultan RTI Institute membantu menyusun peta TNA, rekomendasi program prioritas, serta simulasi paket Annual Learning Partnership."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami dari Divisi HRD/L&D ingin mendiskusikan solusi pengembangan kompetensi SDM bank kami.`}
          primaryHref="/hrd-planner"
          primaryLabel="Mulai HRD Training Planner"
          secondaryHref="/tna?tab=rfq"
          secondaryLabel="Ajukan Proposal (RFQ)"
        />
      </section>

      <SeoFaqSection
        title="Pertanyaan Umum Tim HRD & Procurement Bank"
        items={HRD_CENTER_FAQS}
        ctaHref="/hrd-planner"
        ctaLabel="Buka HRD Training Planner"
      />
    </div>
  );
}
