export type PricingFormat = "INHOUSE" | "PUBLIC" | "ONLINE" | "HYBRID" | "WEBINAR";

export interface PriceTierInput {
  key: string;
  tierName: string;
  level?: string | null;
  days: number;
  format?: string;
  inhousePrice: number;
  publicPrice: number | null;
  rangeLow?: number | null;
  rangeHigh?: number | null;
}

export interface MultiBatchRuleParams {
  tiers: Array<{ minBatches: number; maxBatches: number | null; discountPercent: number }>;
  partnershipThresholdClasses: number;
}

export interface ExtraParticipantRuleParams {
  standardCapacity: number;
  extraPercentOfPublic: number; // default 0.60
}

export interface TaxRuleParams {
  vatPercent: number; // default 11
  includeVatByDefault: boolean;
  disclaimerText: string;
}

export interface CreditConversionRuleParams {
  baselineClassPrice: number; // default 18_250_000
  tierCredits: Record<string, number>;
}

export interface PricingRulesConfig {
  multiBatch: MultiBatchRuleParams;
  extraParticipant: ExtraParticipantRuleParams;
  tax: TaxRuleParams;
  creditConversion: CreditConversionRuleParams;
}

export interface ClientPricingOverride {
  clientId?: string;
  discountPercent?: number;
  programPriceOverrides?: Record<string, { inhousePrice?: number; publicPrice?: number }>;
}

export interface PricingLineInput {
  refType: "program" | "flagship" | "package" | "bundle";
  refId: string;
  code: string;
  title: string;
  tierKey?: string;
  tier?: PriceTierInput | null;
  priceOverrideInhouse?: number | null;
  priceOverridePublic?: number | null;
  customUnitPrice?: number | null;
  format: PricingFormat;
  participants: number;
  batches: number;
}

export interface PricingLineResult {
  refType: PricingLineInput["refType"];
  refId: string;
  code: string;
  title: string;
  format: PricingFormat;
  participants: number;
  batches: number;
  tierKey: string | null;
  unitPrice: number;
  extraParticipants: number;
  extraParticipantFee: number;
  grossLineTotal: number;
  multiBatchDiscountPercent: number;
  multiBatchDiscountAmount: number;
  clientDiscountAmount: number;
  netLineTotal: number;
  learningCredits: number;
  usesOverride: boolean;
}

export interface PricingCalculationResult {
  lines: PricingLineResult[];
  totalClasses: number;
  totalLearningCredits: number;
  subtotalBeforeDiscount: number;
  multiBatchDiscountTotal: number;
  clientDiscountTotal: number;
  subtotalAfterDiscount: number;
  vatPercent: number;
  vatAmount: number;
  grandTotal: number;
  includeVat: boolean;
  suggestPartnership: boolean;
  partnershipSuggestionNote: string | null;
  disclaimer: string;
}

export const DEFAULT_PRICING_RULES: PricingRulesConfig = {
  multiBatch: {
    tiers: [
      { minBatches: 1, maxBatches: 2, discountPercent: 0 },
      { minBatches: 3, maxBatches: 5, discountPercent: 5 },
      { minBatches: 6, maxBatches: 11, discountPercent: 8 },
      { minBatches: 12, maxBatches: null, discountPercent: 8 },
    ],
    partnershipThresholdClasses: 12,
  },
  extraParticipant: {
    standardCapacity: 30,
    extraPercentOfPublic: 0.6,
  },
  tax: {
    vatPercent: 11,
    includeVatByDefault: false,
    // Keep in sync with PRICE_DISCLAIMER_TEXT in src/lib/cms/settings.ts (settings overrides this at runtime).
    disclaimerText:
      "Nilai harga merupakan estimasi awal (belum termasuk PPN) dan berlaku untuk wilayah Jakarta dan sekitarnya. Pelaksanaan di luar wilayah tersebut dikenakan penyesuaian harga terkait transportasi dan akomodasi. Harga dapat berubah pasca pembahasan detail scope pelatihan, opsi trainer, dan deliverables yang dibutuhkan.",
  },
  creditConversion: {
    baselineClassPrice: 18_250_000,
    tierCredits: {
      "E0.5": 0.5,
      B1: 1,
      B2: 2,
      I1: 1,
      I2: 2,
      I3: 3,
      A1: 1.5,
      A2: 2.5,
      A3: 3.5,
      A5: 6,
      E1: 2,
      E2: 3.5,
      WEB: 0.5,
      "ONL-H": 0.5,
      "ONL-F": 0.75,
      "ONL-I": 1.5,
      "HYB-1": 1,
      "HYB-2": 2,
    },
  },
};

export function resolveProgramUnitPrices(
  tier: PriceTierInput,
  programOverrides?: { inhouse?: number | null; public?: number | null },
  clientOverride?: ClientPricingOverride,
  programCode?: string
): { inhousePrice: number; publicPrice: number | null; usesOverride: boolean } {
  const clientProg = programCode ? clientOverride?.programPriceOverrides?.[programCode] : undefined;

  const inhousePrice =
    clientProg?.inhousePrice ?? programOverrides?.inhouse ?? tier.inhousePrice;

  const publicPrice =
    clientProg?.publicPrice ?? programOverrides?.public ?? tier.publicPrice ?? null;

  const usesOverride = Boolean(
    clientProg?.inhousePrice != null ||
      clientProg?.publicPrice != null ||
      programOverrides?.inhouse != null ||
      programOverrides?.public != null
  );

  return { inhousePrice, publicPrice, usesOverride };
}

function getMultiBatchDiscountPercent(batches: number, rules: MultiBatchRuleParams): number {
  for (const tier of rules.tiers) {
    const meetsMin = batches >= tier.minBatches;
    const meetsMax = tier.maxBatches === null || batches <= tier.maxBatches;
    if (meetsMin && meetsMax) {
      return tier.discountPercent;
    }
  }
  return 0;
}

/**
 * Single Source of Truth pricing service used across UI cards, detail pages,
 * quote builder, chatbot tool calls, and generated PDFs.
 */
export function calculatePricing(
  items: PricingLineInput[],
  rules: PricingRulesConfig = DEFAULT_PRICING_RULES,
  client?: ClientPricingOverride,
  options?: { includeVat?: boolean }
): PricingCalculationResult {
  const includeVat = options?.includeVat ?? rules.tax.includeVatByDefault;
  const lines: PricingLineResult[] = [];

  let totalClasses = 0;
  let totalLearningCredits = 0;
  let subtotalBeforeDiscount = 0;
  let multiBatchDiscountTotal = 0;
  let clientDiscountTotal = 0;

  for (const item of items) {
    const safeBatches = Math.max(1, Math.floor(item.batches || 1));
    const safeParticipants = Math.max(1, Math.floor(item.participants || 1));

    let unitPrice = 0;
    let publicPerPerson = 0;
    let usesOverride = false;
    let extraParticipants = 0;
    let extraParticipantFee = 0;

    if (item.refType === "program" && item.tier) {
      const resolved = resolveProgramUnitPrices(
        item.tier,
        {
          inhouse: item.priceOverrideInhouse,
          public: item.priceOverridePublic,
        },
        client,
        item.code
      );
      usesOverride = resolved.usesOverride;
      publicPerPerson = resolved.publicPrice ?? 0;

      if (item.format === "PUBLIC") {
        unitPrice = resolved.publicPrice ?? resolved.inhousePrice / 10;
      } else {
        unitPrice = resolved.inhousePrice;
        if (
          item.format === "INHOUSE" &&
          safeParticipants > rules.extraParticipant.standardCapacity &&
          publicPerPerson > 0
        ) {
          extraParticipants = safeParticipants - rules.extraParticipant.standardCapacity;
          extraParticipantFee =
            extraParticipants *
            publicPerPerson *
            rules.extraParticipant.extraPercentOfPublic *
            safeBatches;
        }
      }
    } else {
      unitPrice = item.customUnitPrice ?? item.priceOverrideInhouse ?? 0;
      usesOverride = Boolean(item.customUnitPrice != null);
    }

    const grossLineTotal =
      item.format === "PUBLIC"
        ? unitPrice * safeParticipants * safeBatches
        : unitPrice * safeBatches + extraParticipantFee;

    const multiBatchDiscountPercent =
      item.refType === "package"
        ? 0
        : item.format === "PUBLIC"
          ? 0
          : getMultiBatchDiscountPercent(safeBatches, rules.multiBatch);

    const multiBatchDiscountAmount = Math.round(
      (grossLineTotal * multiBatchDiscountPercent) / 100
    );

    const afterMultiBatch = grossLineTotal - multiBatchDiscountAmount;
    const clientDiscountAmount =
      client?.discountPercent && client.discountPercent > 0
        ? Math.round((afterMultiBatch * client.discountPercent) / 100)
        : 0;

    const netLineTotal = Math.max(0, afterMultiBatch - clientDiscountAmount);

    const perClassCredits =
      item.tierKey && rules.creditConversion.tierCredits[item.tierKey]
        ? rules.creditConversion.tierCredits[item.tierKey]
        : 1;
    const learningCredits =
      item.refType === "program" || item.refType === "flagship"
        ? Number((perClassCredits * safeBatches).toFixed(2))
        : 0;

    if (item.refType === "program" || item.refType === "flagship") {
      totalClasses += safeBatches;
      totalLearningCredits += learningCredits;
    }

    subtotalBeforeDiscount += grossLineTotal;
    multiBatchDiscountTotal += multiBatchDiscountAmount;
    clientDiscountTotal += clientDiscountAmount;

    lines.push({
      refType: item.refType,
      refId: item.refId,
      code: item.code,
      title: item.title,
      format: item.format,
      participants: safeParticipants,
      batches: safeBatches,
      tierKey: item.tierKey ?? item.tier?.key ?? null,
      unitPrice,
      extraParticipants,
      extraParticipantFee,
      grossLineTotal,
      multiBatchDiscountPercent,
      multiBatchDiscountAmount,
      clientDiscountAmount,
      netLineTotal,
      learningCredits,
      usesOverride,
    });
  }

  const subtotalAfterDiscount = Math.max(
    0,
    subtotalBeforeDiscount - multiBatchDiscountTotal - clientDiscountTotal
  );
  const vatAmount = includeVat
    ? Math.round((subtotalAfterDiscount * rules.tax.vatPercent) / 100)
    : 0;
  const grandTotal = subtotalAfterDiscount + vatAmount;

  const suggestPartnership = totalClasses >= rules.multiBatch.partnershipThresholdClasses;
  const partnershipSuggestionNote = suggestPartnership
    ? `Kebutuhan Anda mencapai ${totalClasses} kelas. Paket Annual Learning Partnership (mulai 12 kredit) memberikan efisiensi biaya 6–21% serta manajemen kalender tahunan terintegrasi.`
    : null;

  return {
    lines,
    totalClasses,
    totalLearningCredits: Number(totalLearningCredits.toFixed(2)),
    subtotalBeforeDiscount,
    multiBatchDiscountTotal,
    clientDiscountTotal,
    subtotalAfterDiscount,
    vatPercent: rules.tax.vatPercent,
    vatAmount,
    grandTotal,
    includeVat,
    suggestPartnership,
    partnershipSuggestionNote,
    disclaimer: rules.tax.disclaimerText,
  };
}

export interface BreakevenResult {
  participants: number;
  inhouseTotal: number;
  publicTotal: number | null;
  breakevenParticipants: number | null;
  recommendedFormat: "INHOUSE" | "PUBLIC";
  savingsAmount: number;
  savingsPercent: number;
  extraParticipants: number;
  extraFee: number;
}

export function calculateBreakeven(
  tier: PriceTierInput,
  participants: number,
  rules: PricingRulesConfig = DEFAULT_PRICING_RULES,
  overrides?: { inhouse?: number | null; public?: number | null }
): BreakevenResult {
  const safeP = Math.max(1, Math.floor(participants || 1));
  const { inhousePrice, publicPrice } = resolveProgramUnitPrices(tier, overrides);

  const { standardCapacity, extraPercentOfPublic } = rules.extraParticipant;
  const extraParticipants = Math.max(0, safeP - standardCapacity);
  const extraFee =
    extraParticipants > 0 && publicPrice
      ? extraParticipants * publicPrice * extraPercentOfPublic
      : 0;

  const inhouseTotal = inhousePrice + extraFee;
  const publicTotal = publicPrice ? publicPrice * safeP : null;

  if (!publicPrice || publicTotal === null) {
    return {
      participants: safeP,
      inhouseTotal,
      publicTotal: null,
      breakevenParticipants: null,
      recommendedFormat: "INHOUSE",
      savingsAmount: 0,
      savingsPercent: 0,
      extraParticipants,
      extraFee,
    };
  }

  const baseParticipants = inhousePrice / publicPrice;
  // Beyond capacity, each added participant increases both prices and narrows
  // the gap only by the share of the public price excluded from the surcharge.
  const breakevenParticipants = baseParticipants <= standardCapacity
    ? Math.ceil(baseParticipants)
    : extraPercentOfPublic < 1
      ? Math.ceil(standardCapacity + (baseParticipants - standardCapacity) / (1 - extraPercentOfPublic))
      : null;
  const recommendedFormat = inhouseTotal <= publicTotal ? "INHOUSE" : "PUBLIC";
  const savingsAmount = Math.abs(publicTotal - inhouseTotal);
  const higher = Math.max(publicTotal, inhouseTotal);
  const savingsPercent = higher > 0 ? Math.round((savingsAmount / higher) * 100) : 0;

  return {
    participants: safeP,
    inhouseTotal,
    publicTotal,
    breakevenParticipants,
    recommendedFormat,
    savingsAmount,
    savingsPercent,
    extraParticipants,
    extraFee,
  };
}

export function calculatePartnershipSavings(
  credits: number,
  packagePrice: number,
  baselineClassPrice = DEFAULT_PRICING_RULES.creditConversion.baselineClassPrice
): {
  pricePerCredit: number;
  baselineTotal: number;
  savingsAmount: number;
  savingsPercent: number;
} {
  if (credits <= 0 || packagePrice <= 0) {
    return { pricePerCredit: 0, baselineTotal: 0, savingsAmount: 0, savingsPercent: 0 };
  }
  const pricePerCredit = Math.round(packagePrice / credits);
  const baselineTotal = credits * baselineClassPrice;
  const savingsAmount = Math.max(0, baselineTotal - packagePrice);
  const savingsPercent =
    baselineTotal > 0 ? Math.round((savingsAmount / baselineTotal) * 100) : 0;
  return { pricePerCredit, baselineTotal, savingsAmount, savingsPercent };
}
