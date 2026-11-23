import { describe, expect, it } from "vitest";
import {
  calculateBreakeven,
  calculatePartnershipSavings,
  calculatePricing,
  DEFAULT_PRICING_RULES,
  type PriceTierInput,
} from "@/lib/pricing/engine";
import { hasPermission } from "@/lib/auth/rbac";

const I2_TIER: PriceTierInput = {
  key: "I2",
  tierName: "Intermediate Workshop 2 Hari",
  days: 2,
  inhousePrice: 35_000_000,
  publicPrice: 4_250_000,
};

const B1_TIER: PriceTierInput = {
  key: "B1",
  tierName: "Basic 1 Hari",
  days: 1,
  inhousePrice: 15_000_000,
  publicPrice: 1_850_000,
};

describe("Single Source of Truth Pricing Engine", () => {
  it("calculates standard 1-batch in-house price with no discount and disclaimer", () => {
    const res = calculatePricing(
      [
        {
          refType: "program",
          refId: "p1",
          code: "GRC-03",
          title: "GCG Bank",
          tierKey: "I2",
          tier: I2_TIER,
          format: "INHOUSE",
          participants: 25,
          batches: 1,
        },
      ],
      DEFAULT_PRICING_RULES
    );

    expect(res.grandTotal).toBe(35_000_000);
    expect(res.multiBatchDiscountTotal).toBe(0);
    expect(res.includeVat).toBe(false);
    expect(res.vatAmount).toBe(0);
    expect(res.disclaimer).toContain("belum termasuk PPN");
  });

  it("applies 5% multi-batch discount for 3-5 batches and 8% for 6-11 batches", () => {
    const res4 = calculatePricing(
      [
        {
          refType: "program",
          refId: "p1",
          code: "SBG-01",
          title: "Sales",
          tierKey: "B1",
          tier: B1_TIER,
          format: "INHOUSE",
          participants: 25,
          batches: 4,
        },
      ],
      DEFAULT_PRICING_RULES
    );
    expect(res4.lines[0].multiBatchDiscountPercent).toBe(5);
    expect(res4.subtotalBeforeDiscount).toBe(60_000_000);
    expect(res4.multiBatchDiscountTotal).toBe(3_000_000);
    expect(res4.grandTotal).toBe(57_000_000);
    expect(res4.suggestPartnership).toBe(false);

    const res8 = calculatePricing(
      [
        {
          refType: "program",
          refId: "p1",
          code: "SBG-01",
          title: "Sales",
          tierKey: "B1",
          tier: B1_TIER,
          format: "INHOUSE",
          participants: 25,
          batches: 8,
        },
      ],
      DEFAULT_PRICING_RULES
    );
    expect(res8.lines[0].multiBatchDiscountPercent).toBe(8);
    expect(res8.grandTotal).toBe(110_400_000);
    expect(res8.suggestPartnership).toBe(false);
  });

  it("recommends Annual Learning Partnership when total classes >= 12", () => {
    const res = calculatePricing(
      [
        {
          refType: "program",
          refId: "p1",
          code: "SBG-01",
          title: "Sales",
          tierKey: "B1",
          tier: B1_TIER,
          format: "INHOUSE",
          participants: 25,
          batches: 12,
        },
      ],
      DEFAULT_PRICING_RULES
    );
    expect(res.totalClasses).toBe(12);
    expect(res.suggestPartnership).toBe(true);
    expect(res.partnershipSuggestionNote).toContain("Annual Learning Partnership");
  });

  it("charges 60% of public price for each extra participant above 30 in-house", () => {
    const res = calculatePricing(
      [
        {
          refType: "program",
          refId: "p1",
          code: "GRC-03",
          title: "GCG",
          tierKey: "I2",
          tier: I2_TIER,
          format: "INHOUSE",
          participants: 35,
          batches: 1,
        },
      ],
      DEFAULT_PRICING_RULES
    );

    // 5 extra participants * 4,250,000 * 0.60 = 12,750,000
    expect(res.lines[0].extraParticipants).toBe(5);
    expect(res.lines[0].extraParticipantFee).toBe(12_750_000);
    expect(res.grandTotal).toBe(47_750_000);
  });

  it("respects program override and client override priority", () => {
    const res = calculatePricing(
      [
        {
          refType: "program",
          refId: "p1",
          code: "GRC-03",
          title: "GCG",
          tierKey: "I2",
          tier: I2_TIER,
          priceOverrideInhouse: 32_000_000,
          format: "INHOUSE",
          participants: 25,
          batches: 1,
        },
      ],
      DEFAULT_PRICING_RULES,
      {
        programPriceOverrides: { "GRC-03": { inhousePrice: 30_000_000 } },
      }
    );

    expect(res.lines[0].usesOverride).toBe(true);
    expect(res.grandTotal).toBe(30_000_000);
  });

  it("calculates In-House vs Public breakeven accurately", () => {
    // 35,000,000 / 4,250,000 = 8.23 -> breakeven at 9 participants
    const bLow = calculateBreakeven(I2_TIER, 6);
    expect(bLow.breakevenParticipants).toBe(9);
    expect(bLow.recommendedFormat).toBe("PUBLIC");

    const bHigh = calculateBreakeven(I2_TIER, 15);
    expect(bHigh.recommendedFormat).toBe("INHOUSE");
    expect(bHigh.savingsAmount).toBe(15 * 4_250_000 - 35_000_000);
  });

  it("moves the break-even point above capacity when each extra attendee has a surcharge", () => {
    const tier = { ...I2_TIER, inhousePrice: 50_000_000, publicPrice: 1_000_000 };
    const before = calculateBreakeven(tier, 79);
    const at = calculateBreakeven(tier, 80);
    expect(before.breakevenParticipants).toBe(80);
    expect(before.recommendedFormat).toBe("PUBLIC");
    expect(at.inhouseTotal).toBe(at.publicTotal);
    expect(at.recommendedFormat).toBe("INHOUSE");

    const fullFeeRules = {
      ...DEFAULT_PRICING_RULES,
      extraParticipant: { standardCapacity: 30, extraPercentOfPublic: 1 },
    };
    expect(calculateBreakeven(tier, 80, fullFeeRules).breakevenParticipants).toBeNull();
  });

  it("computes 6-21% Annual Learning Partnership savings vs Rp 18.25 jt baseline", () => {
    const essential = calculatePartnershipSavings(12, 205_000_000);
    const strategic = calculatePartnershipSavings(60, 860_000_000);

    expect(essential.savingsPercent).toBeGreaterThanOrEqual(6);
    expect(essential.savingsPercent).toBeLessThanOrEqual(7);
    expect(strategic.savingsPercent).toBeGreaterThanOrEqual(21);
    expect(strategic.savingsPercent).toBeLessThanOrEqual(22);
  });

  it("enforces RBAC separation between Content Editor and Pricing Manager", () => {
    expect(hasPermission("CONTENT_EDITOR", "catalog:write")).toBe(true);
    expect(hasPermission("CONTENT_EDITOR", "pricing:write")).toBe(false);
    expect(hasPermission("PRICING_MANAGER", "pricing:write")).toBe(true);
    expect(hasPermission("VIEWER", "catalog:write")).toBe(false);
    expect(hasPermission("SUPER_ADMIN", "settings:write")).toBe(true);
  });
});
