import type { Metadata } from "next";
import { Fragment } from "react";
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
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { getHomePageData } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { projectPrice } from "@/lib/pricing/visibility";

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

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomePageData();
  return {
    title: home.seoTitle || undefined,
    description: home.seoDescription || undefined,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [home, { pricing }] = await Promise.all([getHomePageData(), getSiteSettings()]);
  const mode = await getPublicPriceMode(pricing);
  const slides = home.slides.flatMap(({ id, badgeId, titleId, subtitleId, accentHex, ctaPrimaryJson, ctaSecondaryJson }) => {
    const primary = ctaSchema.safeParse(ctaPrimaryJson);
    if (!primary.success) return [];
    return [{ id, badgeId, titleId, subtitleId, accentHex, ctaPrimaryJson: primary.data,
      ctaSecondaryJson: ctaSchema.safeParse(ctaSecondaryJson).data ?? null }];
  });

  const blocks: Record<(typeof homeBlockTypes)[number], React.ReactNode> = {
    HERO_CAROUSEL: slides.length ? <HeroCarousel slides={slides} /> : <HomeHeroBanner />,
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
    FINAL_CTA: <FinalCtaSection />,
  };
  const order = home.blocks ?? homeBlockTypes.map((blockType) => ({ id: blockType, blockType }));

  return <>{order.map(({ id, blockType }) => (
    <Fragment key={id}>{blocks[blockType as keyof typeof blocks]}</Fragment>
  ))}</>;
}
