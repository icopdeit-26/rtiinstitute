import { beforeEach, describe, expect, it, vi } from "vitest";
import { PUT as saveHome } from "@/app/api/admin/pages/home/route";
import { PATCH as saveSegment } from "@/app/api/admin/segments/route";
import { PUT as saveSettings } from "@/app/api/admin/settings/route";

const fixture = vi.hoisted(() => ({
  db: {
    pageBlock: { update: vi.fn() },
    segment: { update: vi.fn() },
    setting: { findUnique: vi.fn(), upsert: vi.fn() },
    pricingRule: { findMany: vi.fn(), update: vi.fn() },
  },
  audit: vi.fn(),
  revalidate: vi.fn(),
  requirePermission: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({ prisma: { ...fixture.db, $transaction: fixture.transaction } }));
vi.mock("@/lib/auth/session", () => ({ requireAdminPermission: fixture.requirePermission }));
vi.mock("@/lib/audit/logger", () => ({ writeAuditEntry: fixture.audit }));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag: fixture.revalidate }));

const testId = "11111111-1111-4111-8111-111111111111";

function payload(path: string, method: "PUT" | "PATCH", body: object) {
  return new Request(`http://127.0.0.1/api/admin/${path}`, {
    method,
    headers: { "content-type": "application/json", Origin: "http://127.0.0.1" },
    body: JSON.stringify(body),
  });
}

describe("admin content controls", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fixture.requirePermission.mockResolvedValue({ userId: testId, email: "tester@example.invalid" });
    fixture.transaction.mockImplementation(async (work) =>
      typeof work === "function" ? work(fixture.db) : Promise.all(work)
    );
    fixture.db.setting.upsert.mockImplementation(async ({ update }) => ({ id: testId, ...update }));
  });

  it("saves configured home blocks in a transaction with immediate cache expiry", async () => {
    const response = await saveHome(payload("pages/home", "PUT", {
      blocks: [{ id: testId, sortOrder: 1, isActive: false }],
    }));
    expect(response.status).toBe(200);
    expect(fixture.transaction).toHaveBeenCalledOnce();
    expect(fixture.db.pageBlock.update).toHaveBeenCalledWith({
      where: { id: testId, page: { slug: "home" }, deletedAt: null },
      data: { sortOrder: 1, isActive: false },
    });
    expect(fixture.revalidate).toHaveBeenCalledWith("pages", { expire: 0 });
  });

  it("rejects duplicate home rows before writing", async () => {
    const blocks = [1, 2].map((sortOrder) => ({ id: testId, sortOrder, isActive: true }));
    const response = await saveHome(payload("pages/home", "PUT", { blocks }));
    expect(response.status).toBe(400);
    expect(fixture.db.pageBlock.update).not.toHaveBeenCalled();
  });

  it("publishes a segment and records the saved state", async () => {
    fixture.db.segment.update.mockResolvedValue({ id: testId, slug: "segmen-uji", status: "PUBLISHED" });
    const response = await saveSegment(payload("segments", "PATCH", { id: testId, status: "PUBLISHED" }));
    expect(response.status).toBe(200);
    expect(fixture.db.segment.update).toHaveBeenCalledWith({
      where: { id: testId, deletedAt: null }, data: { status: "PUBLISHED", publishedAt: expect.any(Date) },
    });
    expect(fixture.audit).toHaveBeenCalledWith(fixture.db, expect.objectContaining({
      action: "SEGMENT_UPDATED", after: { slug: "segmen-uji", status: "PUBLISHED" },
    }));
  });

  it("saves pricing policy and keeps the active tax rule in sync", async () => {
    fixture.db.setting.findUnique.mockResolvedValue({ valueJson: { quoteNumberPrefix: "RTI-QT" } });
    fixture.db.pricingRule.findMany.mockResolvedValue([{ id: "tax-fixture", paramsJson: { includeVatByDefault: true } }]);
    const response = await saveSettings(payload("settings", "PUT", {
      key: "pricing",
      value: { visibilityMode: "RANGE", vatPercent: 12, disclaimerText: "Catatan harga uji." },
    }));
    expect(response.status).toBe(200);
    expect(fixture.db.setting.upsert).toHaveBeenCalledWith(expect.objectContaining({
      update: { valueJson: { quoteNumberPrefix: "RTI-QT", visibilityMode: "RANGE", vatPercent: 12, disclaimerText: "Catatan harga uji." } },
    }));
    expect(fixture.db.pricingRule.update).toHaveBeenCalledWith({
      where: { id: "tax-fixture" },
      data: { paramsJson: { includeVatByDefault: true, vatPercent: 12, disclaimerText: "Catatan harga uji." } },
    });
  });

  it("keeps the displayed WhatsApp number synchronized and retains other contact values", async () => {
    fixture.db.setting.findUnique.mockResolvedValue({ valueJson: { email: "contact@example.invalid" } });
    const response = await saveSettings(payload("settings", "PUT", {
      key: "contact", value: { whatsappNumber: "+62 811-000-0000" },
    }));
    expect(response.status).toBe(200);
    expect(fixture.db.setting.upsert).toHaveBeenCalledWith(expect.objectContaining({
      update: { valueJson: { email: "contact@example.invalid", whatsappNumber: "628110000000", whatsappDisplay: "wa.me/628110000000" } },
    }));
  });

  it("normalizes the legacy consultation email while preserving other contact addresses", async () => {
    fixture.db.setting.findUnique.mockResolvedValue({ valueJson: { email: "consultation@rtiinstitute.id", dpoEmail: "privacy@rtiinstitute.id" } });
    const response = await saveSettings(payload("settings", "PUT", {
      key: "contact", value: { whatsappNumber: "+62 811-000-0000" },
    }));
    expect(response.status).toBe(200);
    expect(fixture.db.setting.upsert).toHaveBeenCalledWith(expect.objectContaining({
      update: { valueJson: expect.objectContaining({ email: "learning@rtiinstitute.id", dpoEmail: "privacy@rtiinstitute.id" }) },
    }));
  });

  it("validates theme colors and refuses an empty active banner", async () => {
    const theme = await saveSettings(payload("settings", "PUT", { key: "theme", value: { navy: "green" } }));
    const banner = await saveSettings(payload("settings", "PUT", { key: "promoBanner", value: { active: true, textId: " " } }));
    expect(theme.status).toBe(400);
    expect(banner.status).toBe(400);
    expect(fixture.db.setting.upsert).not.toHaveBeenCalled();
  });
});
