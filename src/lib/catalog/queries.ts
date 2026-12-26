import { projectPublicProgramEditorial } from "../../../prisma/program-editorial-copy";
import { unstable_cache } from "next/cache";
import { Prisma, type CompetencyLevel, type DeliveryFormat } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { resolveProgramUnitPrices, type PriceTierInput } from "@/lib/pricing/engine";
import { getAcademyCodesForCategories } from "@/lib/catalog/categories";
import {
  getProgramTrainingRequirement,
  trainingRequirementCodes,
  trainingRequirementSearchCodes,
  type TrainingRequirement,
} from "./mandatory-training";
import { projectPrice, type PricingVisibility, type PublicPriceMode, type PublishedPrice } from "@/lib/pricing/visibility";

export interface ProgramCardDTO {
  id: string;
  code: string;
  slug: string;
  titleId: string;
  titleEn: string | null;
  taglineId: string;
  level: CompetencyLevel;
  days: number;
  formats: DeliveryFormat[];
  languages: string[];
  topics: string[];
  deliverables: string[];
  isFlagship: boolean;
  isNew: boolean;
  hasEarlyBird: boolean;
  popularityScore: number;
  academy: {
    code: string;
    slug: string;
    nameId: string;
    shortName: string;
    colorHex: string;
  };
  cluster: { key: string; nameId: string } | null;
  tierKey: string;
  tierName: string;
  inhousePrice: number;
  publicPrice: number | null;
  inhouseRangeLow: number | null;
  inhouseRangeHigh: number | null;
  segments: Array<{ slug: string; nameId: string }>;
  regulations: Array<{ code: string; title: string }>;
}

export type PublicProgramCardDTO = Omit<
  ProgramCardDTO,
  "inhousePrice" | "publicPrice" | "inhouseRangeLow" | "inhouseRangeHigh"
> & {
  inhousePrice: PublishedPrice;
  publicPrice: PublishedPrice | null;
  trainingRequirement: TrainingRequirement | null;
  trainingRequirementLabel: string | null;
};

export function publishProgramCard(
  card: ProgramCardDTO,
  mode: PublicPriceMode,
  pricing: PricingVisibility,
): PublicProgramCardDTO {
  const { inhousePrice, publicPrice, inhouseRangeLow, inhouseRangeHigh, ...program } = card;
  const requirementDetail = getProgramTrainingRequirement(program.code);
  return {
    ...program,
    trainingRequirement: requirementDetail?.requirement ?? null,
    trainingRequirementLabel: requirementDetail?.badgeLabel ?? null,
    inhousePrice: projectPrice(inhousePrice, mode, pricing, { low: inhouseRangeLow, high: inhouseRangeHigh }),
    publicPrice: publicPrice === null ? null : projectPrice(publicPrice, mode, pricing),
  };
}

export function mapProgramToCardDTO(p: {
  id: string;
  code: string;
  slug: string;
  titleId: string;
  titleEn: string | null;
  taglineId: string;
  level: CompetencyLevel;
  days: Prisma.Decimal;
  formats: DeliveryFormat[];
  languages: string[];
  topics: string[];
  deliverables: string[];
  isFlagship: boolean;
  isNew: boolean;
  hasEarlyBird: boolean;
  popularityScore: number;
  priceTierKey: string;
  priceOverrideInhouse: Prisma.Decimal | null;
  priceOverridePublic: Prisma.Decimal | null;
  academy: { code: string; slug: string; nameId: string; shortName: string; colorHex: string };
  cluster: { key: string; nameId: string } | null;
  priceTier: {
    key: string;
    tierName: string;
    days: Prisma.Decimal;
    inhousePrice: Prisma.Decimal;
    publicPrice: Prisma.Decimal | null;
    rangeLow?: Prisma.Decimal | null;
    rangeHigh?: Prisma.Decimal | null;
  };
  segments: Array<{ segment: { slug: string; nameId: string } }>;
  regulations: Array<{ regulation: { code: string; title: string } }>;
}): ProgramCardDTO {
  const tierInput: PriceTierInput = {
    key: p.priceTier.key,
    tierName: p.priceTier.tierName,
    days: Number(p.priceTier.days),
    inhousePrice: Number(p.priceTier.inhousePrice),
    publicPrice: p.priceTier.publicPrice ? Number(p.priceTier.publicPrice) : null,
  };

  const resolved = resolveProgramUnitPrices(tierInput, {
    inhouse: p.priceOverrideInhouse ? Number(p.priceOverrideInhouse) : null,
    public: p.priceOverridePublic ? Number(p.priceOverridePublic) : null,
  });

  return {
    id: p.id,
    code: p.code,
    slug: p.slug,
    titleId: p.titleId,
    titleEn: p.titleEn,
    taglineId: p.taglineId,
    level: p.level,
    days: Number(p.days),
    formats: p.formats,
    languages: p.languages,
    topics: p.topics,
    deliverables: p.deliverables,
    isFlagship: p.isFlagship,
    isNew: p.isNew,
    hasEarlyBird: p.hasEarlyBird,
    popularityScore: p.popularityScore,
    academy: p.academy,
    cluster: p.cluster,
    tierKey: p.priceTierKey,
    tierName: p.priceTier.tierName,
    inhousePrice: resolved.inhousePrice,
    publicPrice: resolved.publicPrice,
    // The tier's estimate range only describes the tier price, not a program-specific override.
    inhouseRangeLow: p.priceOverrideInhouse === null && p.priceTier.rangeLow ? Number(p.priceTier.rangeLow) : null,
    inhouseRangeHigh: p.priceOverrideInhouse === null && p.priceTier.rangeHigh ? Number(p.priceTier.rangeHigh) : null,
    segments: p.segments.map((s) => s.segment),
    regulations: p.regulations.map((r) => r.regulation),
  };
}

// Public portfolio metrics: exclude drafts and soft-deleted catalogue records.
export const getCatalogStats = unstable_cache(
  async () => {
    const [academies, programs, levels, pathways, flagships, hotTopics] = await Promise.all([
      prisma.academy.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.program.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.program.groupBy({ by: ["level"], where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.pathway.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.flagship.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.hotTopic.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    ]);
    return { academies, programs, levels: levels.length, pathways, flagships, hotTopics };
  },
  ["public-catalog-stats"],
  { tags: ["catalog"], revalidate: 300 }
);

export const getHomePageData = unstable_cache(
  async () => {
    const [
      slides,
      academies,
      flagships,
      hotTopics,
      segments,
      pathwaysCount,
      programsCount,
      verifiedProofs,
      homePage,
    ] = await Promise.all([
      prisma.heroSlide.findMany({
        where: {
          status: "PUBLISHED", deletedAt: null,
          AND: [
            { OR: [{ publishStart: null }, { publishStart: { lte: new Date() } }] },
            { OR: [{ publishEnd: null }, { publishEnd: { gt: new Date() } }] },
          ],
        },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.academy.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { programs: { where: { status: "PUBLISHED", deletedAt: null } } } } },
      }),
      prisma.flagship.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        include: { academy: { select: { code: true, shortName: true, colorHex: true, slug: true } } },
      }),
      prisma.hotTopic.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        include: {
          regulations: { include: { regulation: { select: { code: true, title: true } } } },
          _count: { select: { programs: true } },
        },
      }),
      prisma.segment.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.pathway.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.program.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.verifiedSocialProof.findMany({
        where: { isVerified: true, clientApproved: true, deletedAt: null },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.page.findUnique({
        where: { slug: "home", status: "PUBLISHED", deletedAt: null },
        select: {
          seoTitle: true,
          seoDescription: true,
          blocks: {
            where: { deletedAt: null },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            select: { id: true, blockType: true, isActive: true },
          },
        },
      }),
    ]);

    return {
      slides,
      academies,
      flagships: flagships.map((f) => ({
        ...f,
        basePrice: Number(f.basePrice),
        addonPrice: Number(f.addonPrice),
      })),
      hotTopics,
      segments,
      stats: {
        academies: academies.length,
        programs: programsCount,
        flagships: flagships.length,
        pathways: pathwaysCount,
        levels: 4,
      },
      verifiedProofs,
      seoTitle: homePage?.seoTitle,
      seoDescription: homePage?.seoDescription,
      blocks: homePage?.blocks.length ? homePage.blocks.filter((block) => block.isActive) : null,
    };
  },
  ["home-page-data"],
  { tags: ["catalog", "pages", "pricing"], revalidate: 300 }
);

/** Data eksplorasi beranda: jalur jabatan, regulasi, dan jadwal publik yang benar-benar terbuka. */
export const getHomeDiscoveryData = unstable_cache(
  async () => {
    const [pathways, regulations, sessions] = await Promise.all([
      prisma.pathway.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        select: { slug: true, nameId: true, descriptionId: true },
      }),
      prisma.regulation.findMany({
        where: {
          deletedAt: null,
          category: "BINDING",
          programs: { some: { program: { status: "PUBLISHED", deletedAt: null } } },
        },
        orderBy: { code: "asc" },
        take: 6,
        select: { code: true, title: true },
      }),
      prisma.publicSession.findMany({
        where: {
          deletedAt: null,
          status: "OPEN",
          startDate: { gte: new Date() },
          program: { status: "PUBLISHED", deletedAt: null },
        },
        orderBy: { startDate: "asc" },
        take: 4,
        select: {
          id: true,
          startDate: true,
          endDate: true,
          cityOrOnline: true,
          program: { select: { slug: true, titleId: true } },
        },
      }),
    ]);

    return {
      pathways,
      regulations,
      sessions: sessions.map(({ startDate, endDate, ...session }) => ({
        ...session,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      })),
    };
  },
  ["home-discovery-data"],
  { tags: ["catalog", "pages"], revalidate: 300 }
);

export interface ProgramFilterParams {
  q?: string;
  mandatory?: string;
  category?: string;
  academy?: string;
  cluster?: string;
  level?: string;
  days?: string;
  duration?: string;
  format?: string;
  segment?: string;
  regulation?: string;
  flagship?: string;
  lang?: string;
  priceMax?: number;
  sort?: "relevance" | "popular" | "price_asc" | "price_desc" | "duration_asc" | "newest";
  page?: number;
  pageSize?: number;
}

export async function queryPrograms(params: ProgramFilterParams) {
  const page = boundedInteger(params.page, 1, 1, 10_000);
  const pageSize = boundedInteger(params.pageSize, 18, 6, 48);
  const andConditions: Prisma.ProgramWhereInput[] = [];
  const where: Prisma.ProgramWhereInput = {
    status: "PUBLISHED",
    deletedAt: null,
    academy: { status: "PUBLISHED", deletedAt: null },
    priceTier: { deletedAt: null },
  };

  const requirementCodes = trainingRequirementCodes(params.mandatory);
  if (requirementCodes) andConditions.push({ code: { in: requirementCodes } });

  if (params.q && params.q.trim()) {
    const q = params.q.trim().slice(0, 120);
    const searchCodes = trainingRequirementSearchCodes(q);
    andConditions.push({
      OR: [
        ...(searchCodes ? [{ code: { in: searchCodes } }] : []),
        { code: { contains: q, mode: "insensitive" } },
        { titleId: { contains: q, mode: "insensitive" } },
        { taglineId: { contains: q, mode: "insensitive" } },
        { regulatoryRelevance: { contains: q, mode: "insensitive" } },
        { businessRelevance: { contains: q, mode: "insensitive" } },
        { topics: { hasSome: [q] } },
        { tags: { has: q.toLowerCase() } },
        { academy: { nameId: { contains: q, mode: "insensitive" } } },
        {
          regulations: {
            some: {
              regulation: {
                OR: [
                  { code: { contains: q, mode: "insensitive" } },
                  { title: { contains: q, mode: "insensitive" } },
                ],
              },
            },
          },
        },
      ],
    });
  }

  const categoryAcademyCodes = getAcademyCodesForCategories(params.category);
  if (categoryAcademyCodes.length > 0) {
    andConditions.push({
      academy: {
        code: { in: categoryAcademyCodes },
      },
    });
  }

  if (params.academy) {
    const parts = params.academy
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 1) {
      andConditions.push({
        academy: {
          OR: [
            { code: { equals: parts[0], mode: "insensitive" } },
            { slug: { equals: parts[0], mode: "insensitive" } },
          ],
        },
      });
    } else if (parts.length > 1) {
      andConditions.push({
        academy: {
          OR: [
            { code: { in: parts.map((p) => p.toUpperCase()) } },
            { slug: { in: parts.map((p) => p.toLowerCase()) } },
          ],
        },
      });
    }
  }

  if (params.cluster) {
    where.cluster = { key: params.cluster };
  }

  if (params.level) {
    const validLevels = params.level
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter((s): s is CompetencyLevel =>
        ["BASIC", "INTERMEDIATE", "ADVANCED", "EXECUTIVE"].includes(s)
      );
    if (validLevels.length === 1) {
      where.level = validLevels[0];
    } else if (validLevels.length > 1) {
      where.level = { in: validLevels };
    }
  }

  if (params.days) {
    const d = Number(params.days);
    if (Number.isFinite(d)) where.days = d;
  }

  if (params.duration) {
    const buckets = params.duration
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const durationOr: Prisma.ProgramWhereInput[] = [];
    for (const b of buckets) {
      if (b === "lte1") durationOr.push({ days: { lte: 1 } });
      else if (b === "2") durationOr.push({ days: { gt: 1, lte: 2 } });
      else if (b === "3to5") durationOr.push({ days: { gte: 3, lte: 5 } });
      else if (b === "gt5") durationOr.push({ days: { gt: 5 } });
    }
    if (durationOr.length > 0) {
      andConditions.push({ OR: durationOr });
    }
  }

  if (params.format) {
    const validFormats = params.format
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter((s): s is DeliveryFormat =>
        ["INHOUSE", "PUBLIC", "ONLINE", "HYBRID", "WEBINAR"].includes(s)
      );
    if (validFormats.length === 1) {
      where.formats = { has: validFormats[0] };
    } else if (validFormats.length > 1) {
      where.formats = { hasSome: validFormats };
    }
  }

  if (params.segment) {
    where.segments = { some: { segment: { slug: params.segment, status: "PUBLISHED", deletedAt: null } } };
  }

  if (params.regulation) {
    where.regulations = { some: { regulation: { code: params.regulation, deletedAt: null } } };
  }

  if (params.flagship === "true") {
    where.isFlagship = true;
  }

  if (params.lang) {
    where.languages = { has: params.lang };
  }

  if (params.priceMax !== undefined && Number.isFinite(params.priceMax) && params.priceMax >= 0) {
    andConditions.push({ OR: [
      { priceOverrideInhouse: { lte: params.priceMax } },
      { priceOverrideInhouse: null, priceTier: { inhousePrice: { lte: params.priceMax } } },
    ] });
  }
  if (andConditions.length > 0) where.AND = andConditions;

  let orderBy: Prisma.ProgramOrderByWithRelationInput[] = [
    { isFlagship: "desc" },
    { popularityScore: "desc" },
    { code: "asc" },
  ];

  if (params.sort === "duration_asc") {
    orderBy = [{ days: "asc" }, { code: "asc" }];
  } else if (params.sort === "newest") {
    orderBy = [{ isNew: "desc" }, { createdAt: "desc" }, { code: "asc" }];
  } else if (params.sort === "popular") {
    orderBy = [{ popularityScore: "desc" }, { code: "asc" }];
  }

  const include = {
    academy: { select: { code: true, slug: true, nameId: true, shortName: true, colorHex: true } },
    cluster: { select: { key: true, nameId: true } },
    priceTier: {
      select: { key: true, tierName: true, days: true, inhousePrice: true, publicPrice: true, rangeLow: true, rangeHigh: true },
    },
    segments: {
      where: { segment: { status: "PUBLISHED", deletedAt: null } },
      include: { segment: { select: { slug: true, nameId: true } } },
    },
    regulations: {
      where: { regulation: { deletedAt: null } },
      include: { regulation: { select: { code: true, title: true } } },
    },
  } satisfies Prisma.ProgramInclude;
  const skip = (page - 1) * pageSize;
  if (params.sort === "price_asc" || params.sort === "price_desc") {
    const direction = params.sort === "price_asc" ? 1 : -1;
    // Rank the matching price index before loading a page of cards. Prisma cannot
    // sort by the first non-null value across the program and its tier.
    return prisma.$transaction(async (tx) => {
      const priceIndex = await tx.program.findMany({
        where,
        orderBy: { code: "asc" },
        select: { id: true, priceOverrideInhouse: true, priceTier: { select: { inhousePrice: true } } },
      });
      const sorted = priceIndex.map((item) => ({
        id: item.id,
        price: Number(item.priceOverrideInhouse ?? item.priceTier.inhousePrice),
      })).sort((left, right) => direction * (left.price - right.price));
      const ids = sorted.slice(skip, skip + pageSize).map((item) => item.id);
      const rows = ids.length ? await tx.program.findMany({ where: { id: { in: ids } }, include }) : [];
      const byId = new Map(rows.map((row) => [row.id, row]));
      return {
        total: sorted.length, page, pageSize,
        totalPages: Math.max(1, Math.ceil(sorted.length / pageSize)),
        items: ids.map((id) => mapProgramToCardDTO(byId.get(id)!)),
      };
    }, { isolationLevel: "RepeatableRead" });
  }

  const [total, items] = await Promise.all([
    prisma.program.count({ where }),
    prisma.program.findMany({
      where, orderBy, skip, take: pageSize, include,
    }),
  ]);

  return {
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    items: items.map(mapProgramToCardDTO),
  };
}

export function boundedInteger(value: number | undefined, fallback: number, min: number, max: number): number {
  return Number.isSafeInteger(value) ? Math.min(max, Math.max(min, value!)) : fallback;
}

export async function queryPublicPrograms(
  params: ProgramFilterParams,
  mode: PublicPriceMode,
  pricing: PricingVisibility,
) {
  const rangedSort = params.sort === "price_asc" || params.sort === "price_desc";
  const result = await queryPrograms(mode === "exact" ? params : {
    ...params,
    priceMax: undefined,
    sort: rangedSort ? undefined : params.sort,
  });
  return { ...result, items: result.items.map((card) => publishProgramCard(card, mode, pricing)) };
}

export const getFilterFacets = unstable_cache(
  async () => {
    const [academies, clusters, segments, regulations] = await Promise.all([
      prisma.academy.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        select: {
          code: true,
          slug: true,
          nameId: true,
          shortName: true,
          colorHex: true,
          _count: { select: { programs: { where: { status: "PUBLISHED", deletedAt: null } } } },
        },
      }),
      prisma.cluster.findMany({
        where: { deletedAt: null, academy: { status: "PUBLISHED", deletedAt: null } },
        orderBy: { sortOrder: "asc" },
        select: { key: true, nameId: true, academy: { select: { code: true } } },
      }),
      prisma.segment.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        select: { slug: true, nameId: true, status: true },
      }),
      prisma.regulation.findMany({
        where: { deletedAt: null },
        orderBy: { code: "asc" },
        select: { code: true, title: true, category: true },
      }),
    ]);

    return { academies, clusters, segments, regulations };
  },
  ["filter-facets"],
  { tags: ["catalog"], revalidate: 300 }
);

export async function getProgramDetailBySlugOrCode(codeSlug: string) {
  const lower = codeSlug.toLowerCase();
  const published = { status: "PUBLISHED", deletedAt: null } as const;
  const program = await prisma.program.findFirst({
    where: {
      ...published,
      academy: published,
      priceTier: { deletedAt: null },
      OR: [{ slug: lower }, { code: { equals: codeSlug, mode: "insensitive" } }],
    },
    include: {
      academy: true,
      cluster: true,
      priceTier: true,
      nextProgram: { select: { code: true, slug: true, titleId: true, level: true, status: true, deletedAt: true, academy: { select: { status: true, deletedAt: true } } } },
      regulations: { where: { regulation: { deletedAt: null } }, include: { regulation: true } },
      segments: { where: { segment: published }, include: { segment: true } },
      pathwaySteps: {
        where: { pathway: published },
        include: {
          pathway: {
            include: {
              steps: {
                where: { program: { ...published, academy: published } },
                orderBy: { stepOrder: "asc" },
                include: { program: { select: { code: true, slug: true, titleId: true, level: true } } },
              },
            },
          },
        },
      },
      flagships: {
        where: { flagship: published },
        include: {
          flagship: { select: { code: true, slug: true, titleId: true, basePrice: true } },
        },
      },
      trainingAssets: {
        where: { visibility: "PUBLIC_PREVIEW", deletedAt: null },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!program) return null;

  const next = program.nextProgram;
  const nextProgram = next?.status === "PUBLISHED" && !next.deletedAt
    && next.academy.status === "PUBLISHED" && !next.academy.deletedAt ? next : null;

  // Program satu klaster lebih relevan daripada program terpopuler di academy, yang sama untuk semua halaman.
  const siblings = (where: Prisma.ProgramWhereInput, take: number) => prisma.program.findMany({
    where: { academyId: program.academyId, ...published, priceTier: { deletedAt: null }, ...where },
    orderBy: [{ popularityScore: "desc" }, { code: "asc" }],
    take,
    include: {
      academy: { select: { code: true, slug: true, nameId: true, shortName: true, colorHex: true } },
      cluster: { select: { key: true, nameId: true } },
      priceTier: { select: { key: true, tierName: true, days: true, inhousePrice: true, publicPrice: true, rangeLow: true, rangeHigh: true } },
      segments: { include: { segment: { select: { slug: true, nameId: true } } } },
      regulations: { include: { regulation: { select: { code: true, title: true } } } },
    },
  });
  const cluster = program.clusterId ? await siblings({ clusterId: program.clusterId, id: { not: program.id } }, 4) : [];
  const related = cluster.length === 4
    ? cluster
    : [...cluster, ...await siblings({ id: { notIn: [program.id, ...cluster.map(({ id }) => id)] } }, 4 - cluster.length)];

  return {
    program: { ...projectPublicProgramEditorial(program), nextProgram },
    card: mapProgramToCardDTO(program),
    related: related.map(mapProgramToCardDTO),
  };
}
