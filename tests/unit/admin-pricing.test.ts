import { beforeEach, describe, expect, it, vi } from "vitest";
import { PUT } from "@/app/api/admin/pricing/route";

const fixture = vi.hoisted(() => ({
  findTier: vi.fn(),
  updateTier: vi.fn(),
  findPrograms: vi.fn(),
  requirePermission: vi.fn(),
  audit: vi.fn(),
  revalidate: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    priceTier: { findUnique: fixture.findTier, update: fixture.updateTier },
    program: { findMany: fixture.findPrograms },
    $transaction: fixture.transaction,
  },
}));
vi.mock("@/lib/auth/session", () => ({ requireAdminPermission: fixture.requirePermission }));
vi.mock("@/lib/audit/logger", () => ({ writeAuditEntry: fixture.audit }));
vi.mock("@/lib/cms/settings", () => ({ revalidateAllCatalogTags: fixture.revalidate }));

const currentTier = {
  id: "tier-fixture",
  key: "I2",
  tierName: "Intermediate",
  inhousePrice: 18_250_000,
  publicPrice: 2_500_000,
  updatedAt: new Date("2026-01-01T00:00:00Z"),
};

function submit(changes: Record<string, unknown> = {}) {
  return PUT(new Request("http://127.0.0.1/api/admin/pricing", {
    method: "PUT",
    headers: { "content-type": "application/json", Origin: "http://127.0.0.1" },
    body: JSON.stringify({
      key: currentTier.key,
      inhousePrice: currentTier.inhousePrice,
      publicPrice: currentTier.publicPrice,
      simulateOnly: true,
      ...changes,
    }),
  }));
}

describe("admin pricing simulator", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fixture.requirePermission.mockResolvedValue({ userId: "tester", email: "tester@example.invalid" });
    fixture.findTier.mockResolvedValue(currentTier);
    fixture.findPrograms.mockResolvedValue([{ id: "fixture-program", code: "TEST-1", titleId: "Test program" }]);
    fixture.updateTier.mockResolvedValue({ ...currentTier, publicPrice: null });
    fixture.transaction.mockImplementation((work) => work({ priceTier: { update: fixture.updateTier } }));
  });

  it("reports public-only impact and never writes during simulation", async () => {
    const response = await submit({ publicPrice: 2_600_000 });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      simulation: {
        oldPublicPrice: 2_500_000,
        newPublicPrice: 2_600_000,
        deltaAmount: 0,
        affectedProgramCount: 1,
        updatedAt: currentTier.updatedAt.toISOString(),
      },
    });
    expect(fixture.findPrograms).toHaveBeenCalledWith(expect.objectContaining({
      where: { priceTierKey: "I2", deletedAt: null, OR: [{ priceOverridePublic: null }] },
    }));
    expect(fixture.updateTier).not.toHaveBeenCalled();
    expect(fixture.audit).not.toHaveBeenCalled();
  });

  it("can publish removal of the public price after a fresh simulation", async () => {
    const preview = await (await submit({ publicPrice: null })).json();
    const response = await submit({
      publicPrice: null,
      simulateOnly: false,
      expectedUpdatedAt: preview.simulation.updatedAt,
    });
    expect(response.status).toBe(200);
    expect(fixture.requirePermission).toHaveBeenCalledWith("pricing:publish");
    expect(fixture.updateTier).toHaveBeenCalledWith({
      where: { key: "I2", deletedAt: null, updatedAt: currentTier.updatedAt },
      data: { inhousePrice: 18_250_000, publicPrice: null },
    });
    expect(fixture.audit).toHaveBeenCalledWith({ priceTier: { update: fixture.updateTier } }, expect.objectContaining({
      action: "PRICE_TIER_UPDATED",
      after: { key: "I2", inhousePrice: 18_250_000, publicPrice: null, affectedPrograms: 1 },
    }));
    expect(fixture.revalidate).toHaveBeenCalledOnce();
  });

  it("requires a fresh simulation after another editor updates the tier", async () => {
    const response = await submit({ publicPrice: null, simulateOnly: false, expectedUpdatedAt: "2025-12-31T00:00:00Z" });
    expect(response.status).toBe(409);
    expect(fixture.updateTier).not.toHaveBeenCalled();
    expect(fixture.audit).not.toHaveBeenCalled();
  });
});
