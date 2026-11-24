import type { Metadata } from "next";
import { headers } from "next/headers";
import { Fragment } from "react";
import Link from "next/link";
import { z } from "zod";
import { AcademyCarousel } from "@/components/carousels/AcademyCarousel";
import { FlagshipCarousel } from "@/components/carousels/FlagshipCarousel";
import { HeroCarousel } from "@/components/carousels/HeroCarousel";
import { HomeHeroBanner } from "@/components/home/HomepageRedesign";
import {
  FactualStatsSection,
  FinalCtaSection,
  HotTopicsSection,
  PartnershipLadderSection,
  SegmentTilesSection,
  VerifiedProofSection,
} from "@/components/home/HomeSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { SeoFaqSection } from "@/components/seo/SeoLeadSection";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { getHomePageData } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { projectPrice } from "@/lib/pricing/visibility";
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
const ctaSchema = z.object({
  labelId: z.string().min(1).max(120),
  href: z.string().regex(/^\/(?![\/\\])[^\r\n\\]*$/).max(500),
});
const journeySchema = z.array(z.object({ stage: z.string(), title: z.string(), description: z.string() }));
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
    title:
      home.seoTitle?.replace(/\b306\b/g, String(home.stats.programs)) ||
      "Training Perbankan & In-House Training Bank",
    description:
      home.seoDescription?.replace(/\b306\b/g, String(home.stats.programs)) ||
      `Training perbankan, in-house training bank dan pengembangan kompetensi berbasis regulasi OJK/BI. ${home.stats.programs} program dan Annual Learning Partnership.`,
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
  const { pricing } = settings;
  const mode = await getPublicPriceMode(pricing);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;

  const slides = home.slides.flatMap(({ id, badgeId, titleId, subtitleId, accentHex, ctaPrimaryJson, ctaSecondaryJson }) => {
    const primary = ctaSchema.safeParse(ctaPrimaryJson);
    if (!primary.success) return [];
    return [{ id, badgeId, titleId, subtitleId, accentHex, ctaPrimaryJson: primary.data,
      ctaSecondaryJson: ctaSchema.safeParse(ctaSecondaryJson).data ?? null }];
  });

  const academiesJsonLd = buildItemListJsonLd({
    siteUrl,
    name: "12 Academy Spesialis Pelatihan Perbankan 2027",
    description: "Daftar 12 Academy pelatihan perbankan dan jasa keuangan RTI Institute.",
    path: "/",
    items: home.academies.map((ac) => ({
      name: `${ac.code} — ${ac.nameId}`,
      url: `/academy/${ac.slug}`,
      description: ac.focusId,
    })),
  });

  const homeFaqs = getHomeFaqs(home.stats);
  const faqJsonLd = buildFaqJsonLd(homeFaqs);

  const blocks: Record<(typeof homeBlockTypes)[number], React.ReactNode> = {
    HERO_CAROUSEL: slides.length ? <HeroCarousel slides={slides} stats={home.stats} academyCounts={Object.fromEntries(home.academies.map((a) => [a.code, a._count.programs]))} /> : <HomeHeroBanner />,
    SEGMENT_TILES: <SegmentTilesSection segments={home.segments.map(
      ({ slug, nameId, icon, examplesText, dominantNeeds, status }) => ({ slug, nameId, icon, examplesText, dominantNeeds, status }),
    )} />,
    FACTUAL_STATS: <FactualStatsSection stats={home.stats} />,
    ACADEMY_CAROUSEL: <AcademyCarousel academies={home.academies.map(
      ({ code, no, slug, nameId, shortName, colorHex, focusId, _count }) => ({
        code, no, slug, nameId, shortName, colorHex, focusId, programCount: _count.programs,
      }),
    )} />,
    FLAGSHIP_CAROUSEL: <FlagshipCarousel disclaimer={pricing.disclaimerText} flagships={home.flagships.map(
      ({ id, code, slug, titleId, taglineId, level, durationLabel, format, basePrice, journeyJson, academy }) => ({
        id, code, slug, titleId, taglineId, level, durationLabel, format, academy,
        basePrice: projectPrice(basePrice, mode, pricing),
        journeyJson: journeySchema.safeParse(journeyJson).data ?? [],
      }),
    )} />,
    HOT_TOPICS: <HotTopicsSection topics={home.hotTopics.map(({ no, slug, titleId, whyNowId, _count, regulations }) => ({
      no, slug, titleId, whyNowId, programCount: _count.programs, regulations: regulations.map(({ regulation }) => ({ code: regulation.code })),
    }))} />,
    PARTNERSHIP_LADDER: <PartnershipLadderSection />,
    VERIFIED_PROOF: <VerifiedProofSection proofs={home.verifiedProofs.flatMap(({ id, type, title, contentJson }) => {
      if (type === "TESTIMONIAL" || type === "CLIENT_LOGO") return [];
      const proof = proofSchema.safeParse(contentJson);
      if (!proof.success) return [];
      return [{ id, type, title, contentJson: { category: proof.data.category ?? "", summary: proof.data.summary ?? "" } }];
    })} />,
    FINAL_CTA: (
      <>
        <SeoFaqSection
          title="Pertanyaan yang Sering Diajukan Tim HRD, L&D & Procurement Bank"
          subtitle="Ringkasan mekanisme in-house training, kustomisasi regulasi OJK/BI, estimasi waktu proposal, dan paket kemitraan tahunan RTI Institute."
          items={homeFaqs}
        />
        <FinalCtaSection />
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
          {blockType === "HERO_CAROUSEL" && (
            <section aria-label="Informasi untuk HRD dan procurement" className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]">
              <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
                {[
                  { href: "/trust-center", title: "Trust Center & kurasi trainer", desc: "Kriteria kompetensi, dokumen pengadaan dan privasi." },
                  { href: "/regulasi", title: "Pemetaan kebutuhan regulasi", desc: "Temukan program sesuai kebutuhan dan konteks institusi." },
                  { href: "/hrd-planner", title: "Perencanaan training tahunan", desc: "Susun kebutuhan pembelajaran dan estimasi investasi." },
                ].map((item) => (
                  <Link key={item.href} href={item.href} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-4 focus-visible:outline-2 focus-visible:outline-[var(--royal)] hover:border-[var(--royal)]">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{item.title}</p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.desc}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </Fragment>
      ))}
    </>
  );
}
