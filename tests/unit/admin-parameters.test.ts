import { beforeEach, describe, expect, it, vi } from "vitest";
import { PUT as saveHome } from "@/app/api/admin/pages/home/route";
import { PATCH as saveSegment } from "@/app/api/admin/segments/route";
import { PUT as savePricingConfig } from "@/app/api/admin/pricing/config/route";

const fixture = vi.hoisted(() => ({
  db: {
    page: { update: vi.fn() },
    pageBlock: { update: vi.fn() },
    heroSlide: { update: vi.fn(), create: vi.fn() },
    segment: { update: vi.fn() },
    partnershipPackage: { update: vi.fn() },
    priceTier: { update: vi.fn() },
    pricingRule: { findFirst: vi.fn(), update: vi.fn(), create: vi.fn() },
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

function req(path: string, method: "PUT" | "PATCH", body: object) {
  return new Request(`http://127.0.0.1/api/admin/${path}`, {
    method,
    headers: { "content-type": "application/json", Origin: "http://127.0.0.1" },
    body: JSON.stringify(body),
  });
}

describe("admin parameter management APIs", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fixture.requirePermission.mockResolvedValue({ userId: testId, email: "admin@rtiinstitute.id" });
    fixture.transaction.mockImplementation(async (work) =>
      typeof work === "function" ? work(fixture.db) : Promise.all(work)
    );
  });

  it("updates homepage SEO metadata and hero slides with cache expiry", async () => {
    fixture.db.page.update.mockResolvedValue({ id: testId, slug: "home" });
    fixture.db.heroSlide.update.mockResolvedValue({ id: testId });
    fixture.db.heroSlide.create.mockResolvedValue({ id: "22222222-2222-4222-8222-222222222222" });

    const res = await saveHome(req("pages/home", "PUT", {
      seo: {
        seoTitle: "Pelatihan Perbankan Enterprise | RTI Institute",
        seoDescription: "Solusi In-House Training dan Annual Learning Partnership untuk bank di Indonesia.",
      },
      slides: [
        {
          id: testId,
          titleId: "Slide Utama 2027",
          subtitleId: "Kurikulum perbankan berbasis regulasi OJK dan kebutuhan bisnis.",
          badgeId: "KATALOG 2027",
          accentHex: "#0B1F3A",
          ctaPrimaryJson: { labelId: "Eksplorasi Program", href: "/program" },
          ctaSecondaryJson: { labelId: "Planner HRD", href: "/hrd-planner" },
          sortOrder: 0,
          status: "PUBLISHED",
        },
        {
          titleId: "Slide Baru",
          subtitleId: "Program pengembangan SDM bank terkurasi.",
          ctaPrimaryJson: { labelId: "Hubungi Kami", href: "/kontak" },
          sortOrder: 1,
          status: "DRAFT",
        },
      ],
    }));

    expect(res.status).toBe(200);
    expect(fixture.db.page.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { slug: "home" },
      data: expect.objectContaining({
        seoTitle: "Pelatihan Perbankan Enterprise | RTI Institute",
      }),
    }));
    expect(fixture.db.heroSlide.update).toHaveBeenCalledOnce();
    expect(fixture.db.heroSlide.create).toHaveBeenCalledOnce();
    expect(fixture.audit).toHaveBeenCalledOnce();
    expect(fixture.revalidate).toHaveBeenCalledWith("pages", { expire: 0 });
  });

  it("rejects hero slides with unsafe non-public CTA URLs", async () => {
    const res = await saveHome(req("pages/home", "PUT", {
      slides: [
        {
          titleId: "Slide Tidak Valid",
          subtitleId: "Mencoba tautan eksternal",
          ctaPrimaryJson: { labelId: "Klik", href: "https://evil.example/phish" },
          sortOrder: 0,
          status: "PUBLISHED",
        },
      ],
    }));
    expect(res.status).toBe(400);
    expect(fixture.db.heroSlide.create).not.toHaveBeenCalled();
  });

  it("saves segment content, painPoints, and FAQ JSON for SEO", async () => {
    fixture.db.segment.update.mockResolvedValue({ id: testId, slug: "bank-umum", status: "PUBLISHED" });
    const res = await saveSegment(req("segments", "PATCH", {
      id: testId,
      nameId: "Bank Umum Konvensional",
      summaryId: "Program pelatihan terkurasi untuk bank umum KBMI 1-4.",
      examplesText: "Bank BUMN, Bank Swasta Nasional",
      dominantNeeds: "Manajemen Risiko, Kredit Korporasi, APU-PPT",
      copyJson: {
        heroHeadline: "Penguatan Kompetensi SDM Bank Umum",
        recommendedPackage: "Annual Learning Partnership 30 Credits",
        painPoints: ["Kepatuhan POJK terbaru", "Kualitas analisis kredit"],
        faqs: [{ q: "Apakah bisa in-house?", a: "Ya, seluruh program dapat disesuaikan dengan studi kasus internal." }],
      },
    }));

    expect(res.status).toBe(200);
    expect(fixture.db.segment.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: testId, deletedAt: null },
      data: expect.objectContaining({
        nameId: "Bank Umum Konvensional",
        copyJson: expect.objectContaining({
          heroHeadline: "Penguatan Kompetensi SDM Bank Umum",
          faqs: [{ q: "Apakah bisa in-house?", a: "Ya, seluruh program dapat disesuaikan dengan studi kasus internal." }],
        }),
      }),
    }));
    expect(fixture.revalidate).toHaveBeenCalledWith("catalog", { expire: 0 });
  });

  it("updates partnership packages and rejects inverted price ranges", async () => {
    fixture.db.partnershipPackage.update.mockResolvedValue({
      id: testId,
      slug: "growth-20",
      name: "Growth 20 Credits",
      credits: 20,
      price: 320_000_000,
      rangeLow: 300_000_000,
      rangeHigh: 350_000_000,
      status: "PUBLISHED",
    });

    const bad = await savePricingConfig(req("pricing/config", "PUT", {
      type: "PACKAGE",
      id: testId,
      name: "Growth 20 Credits",
      credits: 20,
      price: 320_000_000,
      rangeLow: 400_000_000,
      rangeHigh: 350_000_000,
      inclusions: ["20 Learning Credits"],
      highlight: true,
      isCustom: false,
      status: "PUBLISHED",
    }));
    expect(bad.status).toBe(400);

    const ok = await savePricingConfig(req("pricing/config", "PUT", {
      type: "PACKAGE",
      id: testId,
      name: "Growth 20 Credits",
      credits: 20,
      price: 320_000_000,
      rangeLow: 300_000_000,
      rangeHigh: 350_000_000,
      inclusions: ["20 Learning Credits", "Dedicated Learning Advisor"],
      highlight: true,
      isCustom: false,
      status: "PUBLISHED",
    }));
    expect(ok.status).toBe(200);
    expect(fixture.db.partnershipPackage.update).toHaveBeenCalledOnce();
    expect(fixture.revalidate).toHaveBeenCalledWith("pricing", { expire: 0 });
  });

  it("updates MULTI_BATCH and EXTRA_PARTICIPANT rules and enforces RBAC", async () => {
    fixture.db.pricingRule.findFirst.mockResolvedValue({ id: testId });
    fixture.db.pricingRule.update.mockResolvedValue({ id: testId });

    const multiRes = await savePricingConfig(req("pricing/config", "PUT", {
      type: "MULTI_BATCH",
      tiers: [
        { minBatches: 6, maxBatches: null, discountPercent: 10 },
        { minBatches: 1, maxBatches: 5, discountPercent: 0 },
      ],
      partnershipThresholdClasses: 10,
    }));
    expect(multiRes.status).toBe(200);
    expect(fixture.db.pricingRule.update).toHaveBeenCalledWith({
      where: { id: testId },
      data: {
        active: true,
        paramsJson: {
          tiers: [
            { minBatches: 1, maxBatches: 5, discountPercent: 0 },
            { minBatches: 6, maxBatches: null, discountPercent: 10 },
          ],
          partnershipThresholdClasses: 10,
        },
      },
    });

    fixture.db.pricingRule.findFirst.mockResolvedValue(null);
    fixture.db.pricingRule.create.mockResolvedValue({ id: testId });
    const extraRes = await savePricingConfig(req("pricing/config", "PUT", {
      type: "EXTRA_PARTICIPANT",
      standardCapacity: 25,
      extraPercentOfPublic: 0.55,
    }));
    expect(extraRes.status).toBe(200);
    expect(fixture.db.pricingRule.create).toHaveBeenCalledOnce();

    fixture.requirePermission.mockRejectedValue(new Error("FORBIDDEN"));
    const denied = await savePricingConfig(req("pricing/config", "PUT", {
      type: "TIER_RANGE",
      key: "A2",
      rangeLow: 40_000_000,
      rangeHigh: 50_000_000,
    }));
    expect(denied.status).toBe(403);
  });
});
