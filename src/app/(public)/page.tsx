import type { Metadata } from "next";
import { headers } from "next/headers";
import { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  VerifiedProofSection,
} from "@/components/home/HomeSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { z } from "zod";
import { getHomePageData } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import {
  buildFaqJsonLd,
  buildItemListJsonLd,
  type FaqSchemaItem,
} from "@/lib/seo/structured-data";

const homeBlockTypes = [
  "HERO_CAROUSEL", "SEGMENT_TILES", "FACTUAL_STATS", "ACADEMY_CAROUSEL", "FLAGSHIP_CAROUSEL",
  "HOT_TOPICS", "PARTNERSHIP_LADDER", "VERIFIED_PROOF", "FINAL_CTA",
] as const;
const proofSchema = z.object({ category: z.string().optional(), summary: z.string().optional() });

function getHomeFaqs(stats: { academies: number; programs: number; flagships: number; pathways: number }): FaqSchemaItem[] {
  return [
  {
    question: "Program pelatihan perbankan apa saja yang tersedia di RTI Institute?",
    answer:
      `RTI Institute menyediakan ${stats.academies} Academy spesialis, ${stats.programs} program terstruktur, ${stats.flagships} Program Flagship, dan ${stats.pathways} Learning Pathway mencakup GRC, Kepatuhan OJK & BI, Digital Banking & AI, Cybersecurity, Credit, Treasury, Sharia Banking, Operations, CX, hingga Leadership.`,
  },
  {
    question: "Apakah pelatihan bisa diselenggarakan secara In-House dan dikustomisasi sesuai studi kasus bank?",
    answer:
      "Ya. Seluruh program dapat dijalankan secara In-House (kapasitas standar 25–30 peserta per kelas), Online/Live Virtual, Hybrid, maupun Kelas Publik. Materi, studi kasus, dan deliverables disesuaikan dengan profil risiko, segmen institusi (Bank Umum, BPD, Bank Syariah, BPR, Multifinance/LJK), serta target RBB Anda.",
  },
  {
    question: "Berapa lama proses pengajuan proposal, silabus, dan estimasi biaya untuk HRD/Procurement?",
    answer:
      "Setelah Anda mengirimkan kebutuhan melalui halaman TNA/RFQ, Request Tema Kustom, atau WhatsApp resmi, tim konsultan kami menyiapkan draft silabus 25 elemen, opsi trainer praktisi, dan estimasi awal dalam waktu kurang dari 24 jam kerja (target penawaran resmi 3 hari kerja).",
  },
  {
    question: "Bagaimana mekanisme efisiensi anggaran dengan Annual Learning Partnership?",
    answer:
      "Untuk institusi yang merencanakan 12 kelas atau lebih dalam satu tahun anggaran, skema Annual Learning Partnership (12 hingga 60+ Learning Credits) memberikan efisiensi anggaran sekitar 6–21% dibanding tarif per kelas, satu kontrak induk, kalender pembelajaran 12 bulan, serta pelaporan evaluasi terpusat.",
  },
  {
    question: "Apa saja yang termasuk dalam biaya pelatihan in-house dan laporan evaluasi yang diterima HRD?",
    answer:
      "Biaya standar mencakup trainer praktisi perbankan, kustomisasi materi & studi kasus, modul digital & workbook/template kerja, pre-test & post-test (evaluasi Kirkpatrick Level 1–2), sertifikat resmi, serta laporan pelaksanaan dan rekomendasi tindak lanjut untuk pertanggungjawaban HRD.",
  },
  {
    question: "Bagaimana kepatuhan tata kelola data dan privasi klien di RTI Institute?",
    answer:
      "Seluruh pengajuan konsultasi, TNA, dan permintaan penawaran dikelola sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) dengan pencatatan persetujuan eksplisit, kontrol akses berbasis peran, dan jalur kontak Pejabat Pelindungan Data Pribadi (DPO).",
  },
];
}

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomePageData(), getSiteSettings()]);
  return buildPageMetadata({
    title: "Training Perbankan & LJK Indonesia",
    description: `RTI Institute menyediakan ${home.stats.programs} program training perbankan dan LJK, in-house training, GRC, audit, cybersecurity, serta pengembangan kompetensi SDM.`,
    canonicalPath: "/",
    brandName: settings.brand.name,
  });
}

export default async function HomePage() {
  const [home, settings, requestHeaders] = await Promise.all([
    getHomePageData(),
    getSiteSettings(),
    headers(),
  ]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;

  // Retain CMS ordering and the first published hero message, without autoplay or duplicated panels.
  const hero = home.slides[0];
  const featuredAcademies = home.academies.slice(0, 6);
  const featuredFlagships = home.flagships.slice(0, 6);
  const section = "mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8";
  const card = "block rounded-none border-b border-[var(--border-subtle)] p-4 transition hover:border-[#A8843E] focus-visible:outline-2 focus-visible:outline-[#A8843E] sm:p-5";
  const link = "inline-flex min-h-11 items-center font-semibold text-[#1B4B8A] dark:text-[#E2C78E] hover:underline";
  const heading = "text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl";
  const description = "mt-2 text-sm leading-relaxed text-[var(--text-secondary)]";
  const hrdTools = [
    { href: "/hrd-planner", title: "HRD Training Planner", desc: "Petakan kompetensi dan pilih program yang sesuai." },
    { href: "/harga#kalkulator-breakeven", title: "Kalkulator anggaran", desc: "Bandingkan skema investasi pelatihan." },
    { href: "/regulasi", title: "Regulatory Training Radar", desc: "Telusuri kebutuhan pelatihan terkait regulasi." },
  ];

  const academiesJsonLd = buildItemListJsonLd({
    siteUrl,
    name: "Pilihan Academy Pelatihan Perbankan RTI Institute",
    description: "Pilihan Academy dari katalog RTI Institute.",
    path: "/",
    items: featuredAcademies.map((ac) => ({
      name: `${ac.code} — ${ac.nameId}`,
      url: `/academy/${ac.slug}`,
      description: ac.focusId,
    })),
  });

  const homeFaqs = getHomeFaqs(home.stats);
  const faqJsonLd = buildFaqJsonLd(homeFaqs);

  const blocks: Record<(typeof homeBlockTypes)[number], React.ReactNode> = {
    HERO_CAROUSEL: (
      <section className="rti-hex-grid rti-home-hero relative isolate overflow-hidden bg-[#211537] text-white rounded-br-[3rem] sm:rounded-br-[6rem] lg:rounded-br-[9rem]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E2C78E]">RTI Institute — Strategic Learning &amp; Human Capital Partner</p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Membangun Kompetensi Perbankan &amp; LJK. Mendorong Kinerja Institusi.</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200">Pelatihan perbankan dan jasa keuangan berbasis kebutuhan bisnis, regulasi, studi kasus praktis, dan pendampingan implementasi.</p>
            {hero?.badgeId && <p className="mt-3 text-sm text-[#E2C78E]">{hero.badgeId}</p>}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/kontak#quick-inquiry" className="inline-flex min-h-12 items-center rounded-full bg-[#E2C78E] px-5 font-bold text-[#211537] hover:bg-white">Konsultasi Kebutuhan Pelatihan</Link>
              <Link href="/program" className="inline-flex min-h-12 items-center rounded-full border border-white/50 px-5 font-semibold hover:bg-white/10">Eksplorasi Program</Link>
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] rounded-tr-[5rem] md:aspect-[4/5] lg:aspect-[4/3]">
            <Image src="/brand/hero-banking-team.jpg" alt="Ilustrasi tim profesional perbankan berdiskusi" fill priority sizes="(min-width: 768px) 48vw, 92vw" className="object-cover" />
          </div>
        </div>
      </section>
    ),
    FACTUAL_STATS: (
      <section aria-label="Cakupan katalog" className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:grid-cols-4 sm:px-6 lg:px-8">
          {[{ n: home.stats.academies, label: "Academy" }, { n: home.stats.programs, label: "Program" }, { n: home.stats.flagships, label: "Flagship" }, { n: home.stats.pathways, label: "Learning Pathway" }].map(({ n, label }) => (
            <div key={label}><p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{n}</p><p className="mt-1 text-sm text-[var(--text-secondary)]">{label}</p></div>
          ))}
        </div>
      </section>
    ),
    SEGMENT_TILES: (
      <section className={section}>
        <h2 className={heading}>Solusi sesuai kebutuhan institusi Anda</h2>
        <p className={description}>Pilih segmen untuk menemukan prioritas pengembangan kompetensi.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {home.segments.slice(0, 6).map((s) => <Link key={s.slug} href={`/solusi/${s.slug}`} className={card}><h3 className="font-semibold text-[var(--text-primary)]">{s.nameId}</h3><span className="mt-2 block text-sm text-[var(--text-secondary)]">{s.examplesText}</span></Link>)}
        </div>
        <Link href="/solusi-hrd-bank" className={link}>Jelajahi solusi HRD dan Corporate University →</Link>
      </section>
    ),
    ACADEMY_CAROUSEL: (
      <section className={section}>
        <h2 className={heading}>Temukan program sesuai fungsi kerja</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredAcademies.map((ac) => <Link key={ac.code} href={`/academy/${ac.slug}`} className={card}><h3 className="font-semibold text-[var(--text-primary)]">{ac.nameId}</h3><p className={description}>{ac._count.programs} program</p></Link>)}
        </div>
        <Link href="/program" className={link}>Lihat seluruh {home.stats.programs} program →</Link>
      </section>
    ),
    FLAGSHIP_CAROUSEL: (
      <section className={section}>
        <h2 className={heading}>Program unggulan</h2>
        <p className={description}>Pilihan pelatihan dan pendampingan untuk prioritas institusi.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredFlagships.map((flg) => (
            <article key={flg.code} className={card}>
              <p className="text-xs font-semibold text-[var(--text-secondary)]">{flg.durationLabel}</p>
              <h3 className="mt-2 font-semibold text-[var(--text-primary)]">{flg.titleId}</h3>
              <p className={description}>{flg.taglineId}</p>
              <Link href={`/flagship/${flg.slug}`} className={link}>Detail &amp; penawaran →</Link>
            </article>
          ))}
        </div>
        <Link href="/flagship" className={link}>Lihat semua {home.stats.flagships} flagship →</Link>
      </section>
    ),
    HOT_TOPICS: (
      <section className={section}>
        <h2 className={heading}>Prioritas regulasi &amp; bisnis</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {home.hotTopics.slice(0, 3).map((topic) => <Link key={topic.slug} href={`/topik/${topic.slug}`} className={card}><h3 className="font-semibold text-[var(--text-primary)]">{topic.titleId}</h3><p className={description}>Pelajari topik dan program terkait.</p></Link>)}
        </div>
        <Link href="/insight" className={link}>Jelajahi Banking Insights →</Link>
      </section>
    ),
    PARTNERSHIP_LADDER: (
      <section className={section}>
        <div className="rounded-[2rem] rounded-tr-[5rem] bg-[var(--surface-muted)] p-6 sm:p-10">
          <h2 className={heading}>Annual Learning Partnership</h2>
          <p className={description}>Susun kalender kompetensi, rencanakan investasi, dan koordinasikan pelatihan lintas unit dalam satu rencana tahunan.</p>
          <Link href="/harga#kemitraan" className={link}>Pelajari skema kemitraan →</Link>
        </div>
      </section>
    ),
    VERIFIED_PROOF: (
      <section className={section}>
        <h2 className={heading}>Mengapa RTI Institute?</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {["Kurasi praktisi perbankan", "Kurikulum berbasis kebutuhan institusi", "Studi kasus dan praktik", "Evaluasi dan deliverables"].map((label) => <p key={label} className={card}>{label}</p>)}
        </div>
        <Link href="/trust-center" className={link}>Lihat standar mutu dan Trust Center →</Link>
        <VerifiedProofSection proofs={home.verifiedProofs.slice(0, 3).flatMap(({ id, type, title, contentJson }) => {
          if (type === "TESTIMONIAL" || type === "CLIENT_LOGO") return [];
          const proof = proofSchema.safeParse(contentJson);
          if (!proof.success) return [];
          return [{ id, type, title, contentJson: { category: proof.data.category ?? "", summary: proof.data.summary ?? "" } }];
        })} />
      </section>
    ),
    FINAL_CTA: (
      <>
        <section className={section}>
          <h2 className={heading}>Alat bantu HRD</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {hrdTools.map((tool) => <Link key={tool.href} href={tool.href} className={card}><h3 className="font-semibold text-[var(--text-primary)]">{tool.title}</h3><p className={description}>{tool.desc}</p></Link>)}
          </div>
        </section>
        <section className={section}>
          <h2 className={heading}>Pertanyaan umum</h2>
          <div className="mt-4 divide-y divide-[var(--border-subtle)]">
            {homeFaqs.map((faq) => <details key={faq.question} className="py-3"><summary className="cursor-pointer font-semibold text-[var(--text-primary)]">{faq.question}</summary><p className={description}>{faq.answer}</p></details>)}
          </div>
        </section>
        <section className="rti-hex-grid text-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold sm:text-4xl">Rancang Program Pengembangan Kompetensi Institusi Anda.</h2>
            <p className="mt-3 max-w-2xl text-slate-200">Diskusikan kebutuhan, kalender, dan anggaran bersama konsultan RTI Institute.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/tna?tab=rfq" className="inline-flex min-h-12 items-center rounded-full bg-[#E2C78E] px-5 font-bold text-[#211537] hover:bg-white">Dapatkan Proposal Pelatihan</Link><Link href="/kontak#quick-inquiry" className="inline-flex min-h-12 items-center rounded-full border border-white/50 px-5 font-semibold hover:bg-white/10">Hubungi Konsultan Kami</Link></div>
          </div>
        </section>
      </>
    ),
  };
  const order = home.blocks ?? homeBlockTypes.map((blockType) => ({ id: blockType, blockType }));

  return (
    <>
      <JsonLd data={[academiesJsonLd, faqJsonLd]} nonce={nonce} />
      {order.map(({ id, blockType }) => (
        <Fragment key={id}>
          {blocks[blockType as keyof typeof blocks]}
        </Fragment>
      ))}
      <nav aria-label="Akses cepat program dan konsultasi" className="sticky bottom-0 z-30 flex gap-2 border-t border-[var(--border-subtle)] bg-[var(--card-bg)] p-3 md:hidden" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
        <Link href="/program" className="flex min-h-12 flex-1 items-center justify-center rounded-full border border-[var(--border-strong)] px-3 text-center text-sm font-semibold">Cari Program</Link>
        <Link href="/kontak#quick-inquiry" className="flex min-h-12 flex-1 items-center justify-center rounded-full bg-[#211537] px-3 text-center text-sm font-bold text-white">Hubungi RTI</Link>
      </nav>
    </>
  );
}
