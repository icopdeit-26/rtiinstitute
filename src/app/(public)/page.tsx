import type { Metadata } from "next";
import { headers } from "next/headers";
import { Fragment, type ReactNode } from "react";
import { z } from "zod";
import {
  AcquisitionCta,
  CorporateSolutions,
  CredibilityStats,
  ExpertiseAreas,
  FeaturedPrograms,
  HomeFaq,
  HomeHero,
  KnowledgeCenter,
  LearningJourneyFinder,
  TrustSection,
  UpcomingTraining,
} from "@/components/home/FluidHome";
import { NextAcademyPromo } from "@/components/next-academy/Promo";
import { JsonLd } from "@/components/seo/JsonLd";
import { QuickInquiry } from "@/components/shared/QuickInquiry";
import { getHomeFaqs, homeDescription } from "@/data/home-faqs";
import { INSIGHT_ARTICLES_2027 } from "@/data/insights-2027";
import { getHomeDiscoveryData, getHomePageData } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildFaqJsonLd, buildItemListJsonLd } from "@/lib/seo/structured-data";
import { buildInterestMessage, buildWhatsAppUrl } from "@/lib/utils";

const homeBlockTypes = [
  "HERO_CAROUSEL", "FACTUAL_STATS", "SEGMENT_TILES", "ACADEMY_CAROUSEL", "FLAGSHIP_CAROUSEL",
  "PARTNERSHIP_LADDER", "HOT_TOPICS", "VERIFIED_PROOF", "FINAL_CTA",
] as const;
const FEATURED_FLAGSHIPS = ["FLG-08", "FLG-09", "FLG-11", "FLG-10", "FLG-05"];
const proofSchema = z.object({ summary: z.string().optional() });

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomePageData(), getSiteSettings()]);
  return buildPageMetadata({
    title: "Provider Training Perbankan & LJK Indonesia",
    description: homeDescription(home.stats.programs),
    canonicalPath: "/",
    brandName: settings.brand.name,
  });
}

export default async function HomePage() {
  const [home, discovery, settings, requestHeaders] = await Promise.all([
    getHomePageData(),
    getHomeDiscoveryData(),
    getSiteSettings(),
    headers(),
  ]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const homeFaqs = getHomeFaqs(home.stats);

  const academiesJsonLd = buildItemListJsonLd({
    siteUrl,
    name: "Academy Pelatihan Perbankan RTI Institute",
    description: "Academy spesialis dari katalog RTI Institute.",
    path: "/",
    items: home.academies.map((ac) => ({
      name: `${ac.code} — ${ac.nameId}`,
      url: `/academy/${ac.slug}`,
      description: ac.focusId,
    })),
  });

  const deliverables = home.verifiedProofs.flatMap(({ id, type, title, contentJson }) => {
    if (type === "TESTIMONIAL" || type === "CLIENT_LOGO") return [];
    const proof = proofSchema.safeParse(contentJson);
    return proof.success ? [{ id, title, summary: proof.data.summary ?? "" }] : [];
  }).slice(0, 3);

  const latestInsights = INSIGHT_ARTICLES_2027
    .filter((article) => article.status === "PUBLISHED")
    .toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3);

  // Program dengan relevansi regulasi tertinggi didahulukan; sisanya mengikuti urutan CMS bila ada yang tidak terbit.
  const featuredFlagships = [
    ...FEATURED_FLAGSHIPS.flatMap((code) => home.flagships.filter((flagship) => flagship.code === code)),
    ...home.flagships.filter((flagship) => !FEATURED_FLAGSHIPS.includes(flagship.code)),
  ].slice(0, 5);

  const order = home.blocks ?? homeBlockTypes.map((blockType) => ({ id: blockType, blockType }));
  const isActive = (type: (typeof homeBlockTypes)[number]) => order.some(({ blockType }) => blockType === type);

  // CMS tetap menentukan urutan dan aktivasi blok. Setiap blok memetakan satu atau lebih seksi editorial.
  const blocks: Record<(typeof homeBlockTypes)[number], ReactNode> = {
    HERO_CAROUSEL: <><HomeHero badge={home.slides[0]?.badgeId} /><NextAcademyPromo /></>,
    FACTUAL_STATS: <CredibilityStats stats={home.stats} />,
    SEGMENT_TILES: (
      <LearningJourneyFinder
        segments={home.segments}
        pathways={discovery.pathways}
        topics={isActive("HOT_TOPICS") ? home.hotTopics : []}
        regulations={discovery.regulations}
      />
    ),
    ACADEMY_CAROUSEL: (
      <ExpertiseAreas
        academies={home.academies.map(({ code, slug, nameId, colorHex, _count }) => ({
          code, slug, nameId, colorHex, programCount: _count.programs,
        }))}
      />
    ),
    FLAGSHIP_CAROUSEL: (
      <>
        <FeaturedPrograms flagships={featuredFlagships} total={home.stats.flagships} />
        <UpcomingTraining sessions={discovery.sessions} />
      </>
    ),
    HOT_TOPICS: <KnowledgeCenter articles={latestInsights} />,
    PARTNERSHIP_LADDER: <CorporateSolutions />,
    VERIFIED_PROOF: <TrustSection deliverables={deliverables} />,
    FINAL_CTA: (
      <>
        <HomeFaq faqs={homeFaqs} />
        <QuickInquiry source="home" />
        <AcquisitionCta
          whatsappUrl={buildWhatsAppUrl(settings.contact.whatsappNumber, buildInterestMessage(settings.brand.name))}
        />
      </>
    ),
  };

  return (
    <>
      <JsonLd data={[academiesJsonLd, buildFaqJsonLd(homeFaqs)]} nonce={nonce} />
      {!isActive("HERO_CAROUSEL") && <NextAcademyPromo />}
      {order.map(({ id, blockType }) => (
        <Fragment key={id}>{blocks[blockType as keyof typeof blocks]}</Fragment>
      ))}
    </>
  );
}
