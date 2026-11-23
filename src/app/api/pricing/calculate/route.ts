import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getPricingRulesConfig, getSiteSettings } from "@/lib/cms/settings";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { calculateBreakeven, calculatePricing, resolveProgramUnitPrices, type PricingLineInput } from "@/lib/pricing/engine";
import { projectPrice } from "@/lib/pricing/visibility";
import { formError, readPublicForm } from "@/lib/leads/public-submissions";

const lineSchema = z.object({
  refType: z.enum(["program", "flagship", "package", "tier"]),
  refId: z.string().trim().min(1).max(160),
  format: z.enum(["INHOUSE", "PUBLIC", "ONLINE", "HYBRID", "WEBINAR"]).default("INHOUSE"),
  participants: z.number().int().min(1).max(500).default(25),
  batches: z.number().int().min(1).max(100).default(1),
  flagshipOption: z.enum(["A", "B", "C"]).optional(),
});

const requestSchema = z.object({
  items: z.array(lineSchema).min(1).max(50),
  includeVat: z.boolean().optional(),
});

type RequestedItem = z.output<typeof lineSchema>;
type ResolvedLine = PricingLineInput & { customUnitRange?: { low: number | null; high: number | null } };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const published = { status: "PUBLISHED", deletedAt: null } as const;
const headers = { "Cache-Control": "private, no-store" };

function matchingReferences(items: RequestedItem[], refType: RequestedItem["refType"]) {
  const values = items.filter((item) => item.refType === refType).map((item) => item.refId);
  return {
    ids: values.filter((value) => UUID_RE.test(value)),
    keys: values.filter((value) => !UUID_RE.test(value)),
  };
}

function readTier(tier: {
  key: string; tierName: string; days: Prisma.Decimal;
  inhousePrice: Prisma.Decimal; publicPrice: Prisma.Decimal | null;
  rangeLow: Prisma.Decimal | null; rangeHigh: Prisma.Decimal | null;
}) {
  return {
    key: tier.key,
    tierName: tier.tierName,
    days: Number(tier.days),
    inhousePrice: Number(tier.inhousePrice),
    publicPrice: tier.publicPrice === null ? null : Number(tier.publicPrice),
    rangeLow: tier.rangeLow === null ? null : Number(tier.rangeLow),
    rangeHigh: tier.rangeHigh === null ? null : Number(tier.rangeHigh),
  };
}

async function resolveLines(items: RequestedItem[]) {
  const programs = matchingReferences(items, "program");
  const flagships = matchingReferences(items, "flagship");
  const packages = matchingReferences(items, "package");
  const tierKeys = items.filter((item) => item.refType === "tier").map((item) => item.refId);
  const [programRows, flagshipRows, packageRows, tierRows] = await Promise.all([
    programs.ids.length || programs.keys.length ? prisma.program.findMany({
      where: {
        ...published,
        academy: published,
        priceTier: { deletedAt: null },
        OR: [{ id: { in: programs.ids } }, { code: { in: programs.keys } }],
      },
      include: { priceTier: true },
    }) : [],
    flagships.ids.length || flagships.keys.length ? prisma.flagship.findMany({
      where: { ...published, OR: [{ id: { in: flagships.ids } }, { code: { in: flagships.keys } }] },
    }) : [],
    packages.ids.length || packages.keys.length ? prisma.partnershipPackage.findMany({
      where: { ...published, isCustom: false, OR: [{ id: { in: packages.ids } }, { slug: { in: packages.keys } }] },
    }) : [],
    tierKeys.length ? prisma.priceTier.findMany({ where: { key: { in: tierKeys }, deletedAt: null } }) : [],
  ]);

  return items.map((item): ResolvedLine | null => {
    const { refId, format, participants, batches } = item;
    if (item.refType === "program") {
      const row = programRows.find((program) => program.id === refId || program.code === refId);
      if (!row || !row.formats.includes(format)) return null;
      const tier = readTier(row.priceTier);
      const inhouse = row.priceOverrideInhouse === null ? null : Number(row.priceOverrideInhouse);
      const publicPrice = row.priceOverridePublic === null ? null : Number(row.priceOverridePublic);
      if (format === "PUBLIC" && (publicPrice ?? tier.publicPrice) === null) return null;
      return {
        refType: "program", refId: row.id, code: row.code, title: row.titleId, tierKey: tier.key,
        tier, priceOverrideInhouse: inhouse, priceOverridePublic: publicPrice, format, participants, batches,
      };
    }
    if (item.refType === "tier") {
      const row = tierRows.find((tier) => tier.key === refId);
      if (!row || (format !== row.format && !(format === "PUBLIC" && row.publicPrice !== null))) return null;
      return {
        refType: "program", refId, code: row.key, title: row.tierName,
        tier: readTier(row), tierKey: row.key, format, participants, batches,
      };
    }
    if (item.refType === "flagship") {
      const row = flagshipRows.find((flagship) => flagship.id === refId || flagship.code === refId);
      if (!row || format !== "INHOUSE") return null;
      const option = item.flagshipOption ?? "A";
      return {
        refType: "flagship", refId: row.id, code: row.code, title: `${row.titleId} (Opsi ${option})`,
        customUnitPrice: Number(row.basePrice) + (option === "B" ? Number(row.addonPrice) : 0),
        format: "INHOUSE", participants, batches: option === "C" ? Math.max(batches, row.rolloutBatches) : batches,
      };
    }

    const row = packageRows.find((pkg) => pkg.id === refId || pkg.slug === refId);
    if (format !== "INHOUSE" || !row?.price || Number(row.price) <= 0) return null;
    return {
      refType: "package", refId: row.id, code: row.slug.toUpperCase(), title: row.name,
      customUnitPrice: Number(row.price), format: "INHOUSE", participants: 30, batches,
      customUnitRange: {
        low: row.rangeLow === null ? null : Number(row.rangeLow),
        high: row.rangeHigh === null ? null : Number(row.rangeHigh),
      },
    };
  });
}

export async function POST(request: Request) {
  try {
    // Same-origin, per-client rate limit, content type, and a byte ceiling — the same
    // envelope every other public endpoint uses. 50 items of quote input fit well inside 16 KB.
    const { body } = await readPublicForm(request, 16 * 1024, "pricing-calculate");
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Input kalkulasi harga tidak valid" }, { status: 400, headers });
    }

    const [rules, { pricing }, lines] = await Promise.all([
      getPricingRulesConfig(),
      getSiteSettings(),
      resolveLines(parsed.data.items),
    ]);
    const validLines = lines.filter((line) => line !== null);
    if (validLines.length !== parsed.data.items.length) {
      return NextResponse.json({ error: "Satu atau lebih item tidak tersedia untuk format yang dipilih." }, {
        status: 422, headers,
      });
    }

    const mode = await getPublicPriceMode(pricing);
    const options = { includeVat: parsed.data.includeVat };
    const result = calculatePricing(validLines, rules, undefined, options);
    // A quote in RANGE mode aggregates approved rate bands. Recalculating with arbitrary
    // quantities never returns a rounded derivative of the original point price.
    const rangeBound = (line: ResolvedLine, bound: "low" | "high"): PricingLineInput => {
      const priceAtBound = (value: number, stored?: { low?: number | null; high?: number | null }) => {
        const price = projectPrice(value, "range", pricing, stored);
        return price.kind === "range" ? price.range[bound] : value;
      };
      if (!line.tier) return { ...line, customUnitPrice: priceAtBound(line.customUnitPrice ?? 0, line.customUnitRange) };
      const tier = line.tier;
      const { inhousePrice, publicPrice } = resolveProgramUnitPrices(tier, {
        inhouse: line.priceOverrideInhouse, public: line.priceOverridePublic,
      });
      return {
        ...line,
        priceOverrideInhouse: null,
        priceOverridePublic: null,
        tier: {
          ...tier,
          inhousePrice: priceAtBound(inhousePrice, line.priceOverrideInhouse == null ? { low: tier.rangeLow, high: tier.rangeHigh } : undefined),
          publicPrice: publicPrice === null ? null : priceAtBound(publicPrice),
        },
      };
    };
    const low = mode === "range" ? calculatePricing(validLines.map((line) => rangeBound(line, "low")), rules, undefined, options) : null;
    const high = mode === "range" ? calculatePricing(validLines.map((line) => rangeBound(line, "high")), rules, undefined, options) : null;
    const quoteLines = result.lines.map(({ code, title, format, participants, batches, netLineTotal }, index) => ({
      code, title, format, participants, batches,
      price: low && high
        ? { kind: "range", range: { low: low.lines[index].netLineTotal, high: high.lines[index].netLineTotal } }
        : projectPrice(netLineTotal, mode, pricing),
    }));
    const total = low && high
      ? { kind: "range", range: { low: low.grandTotal, high: high.grandTotal } }
      : projectPrice(result.grandTotal, mode, pricing);
    const baseline = validLines[0];
    const comparison = validLines[1];
    const compare = mode === "exact" && baseline?.tier
      && validLines.length === 2 && comparison.refId === baseline.refId
      && baseline.format === "INHOUSE" && comparison.format === "PUBLIC"
      && baseline.batches === 1 && comparison.batches === 1 && baseline.participants === comparison.participants
      ? calculateBreakeven(baseline.tier, baseline.participants, rules, {
          inhouse: baseline.priceOverrideInhouse, public: baseline.priceOverridePublic,
        })
      : null;

    return NextResponse.json({
      ...(mode === "exact" ? result : {}),
      priceGated: mode === "locked",
      priceMode: mode,
      totalClasses: result.totalClasses,
      totalLearningCredits: result.totalLearningCredits,
      suggestPartnership: result.suggestPartnership,
      partnershipSuggestionNote: result.partnershipSuggestionNote,
      disclaimer: result.disclaimer,
      estimate: { lines: quoteLines, total },
      breakevenParticipants: compare?.breakevenParticipants ?? null,
    }, { headers });
  } catch (error) {
    return formError(error, "Gagal menghitung estimasi harga", "pricing/calculate");
  }
}
