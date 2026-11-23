import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { writeAuditEntry } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";

const OptionalMoney = z.union([z.number(), z.string()]).pipe(
  z.coerce.number<string | number>().finite().positive().max(999_999_999_999.99)
    .refine((value) => Number(value.toFixed(2)) === value),
).nullable();

const UpdatePackageSchema = z.object({
  type: z.literal("PACKAGE"),
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  credits: z.coerce.number().int().min(0).max(1000),
  price: OptionalMoney,
  rangeLow: OptionalMoney,
  rangeHigh: OptionalMoney,
  inclusions: z.array(z.string().trim().min(1).max(300)).max(20),
  highlight: z.boolean(),
  isCustom: z.boolean(),
  status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]),
}).refine(
  (v) => v.rangeLow === null || v.rangeHigh === null || v.rangeLow <= v.rangeHigh,
  { path: ["rangeHigh"], message: "Kisaran atas harus lebih besar atau sama dengan kisaran bawah." },
);

const MultiBatchTierSchema = z.object({
  minBatches: z.coerce.number().int().min(1).max(200),
  maxBatches: z.coerce.number().int().min(1).max(200).nullable(),
  discountPercent: z.coerce.number().min(0).max(50),
}).refine(
  (v) => v.maxBatches === null || v.maxBatches >= v.minBatches,
  { path: ["maxBatches"], message: "Maksimal batch harus lebih besar atau sama dengan minimal batch." },
);

const UpdateMultiBatchSchema = z.object({
  type: z.literal("MULTI_BATCH"),
  tiers: z.array(MultiBatchTierSchema).min(1).max(10),
  partnershipThresholdClasses: z.coerce.number().int().min(2).max(100),
});

const UpdateExtraParticipantSchema = z.object({
  type: z.literal("EXTRA_PARTICIPANT"),
  standardCapacity: z.coerce.number().int().min(5).max(100),
  extraPercentOfPublic: z.coerce.number().min(0).max(1.5),
});

const UpdateTierRangeSchema = z.object({
  type: z.literal("TIER_RANGE"),
  key: z.string().trim().min(1).max(32),
  rangeLow: OptionalMoney,
  rangeHigh: OptionalMoney,
}).refine(
  (v) => v.rangeLow === null || v.rangeHigh === null || v.rangeLow <= v.rangeHigh,
  { path: ["rangeHigh"], message: "Kisaran atas harus lebih besar atau sama dengan kisaran bawah." },
);

const PricingConfigSchema = z.discriminatedUnion("type", [
  UpdatePackageSchema,
  UpdateMultiBatchSchema,
  UpdateExtraParticipantSchema,
  UpdateTierRangeSchema,
]);

export async function PUT(request: Request) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("pricing:publish");
    const body = await readJsonBody(request, 64 * 1024);
    const parsed = PricingConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parameter konfigurasi harga tidak valid.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const payload = parsed.data;
    const userAgent = request.headers.get("user-agent");

    if (payload.type === "PACKAGE") {
      const updated = await prisma.$transaction(async (tx) => {
        const pkg = await tx.partnershipPackage.update({
          where: { id: payload.id, deletedAt: null },
          data: {
            name: payload.name,
            credits: payload.credits,
            price: payload.isCustom ? null : payload.price,
            rangeLow: payload.rangeLow,
            rangeHigh: payload.rangeHigh,
            inclusions: payload.inclusions,
            highlight: payload.highlight,
            isCustom: payload.isCustom,
            status: payload.status,
          },
        });
        await writeAuditEntry(tx, {
          actorId: session.userId,
          actorEmail: session.email,
          action: "PARTNERSHIP_PACKAGE_UPDATED",
          entityType: "PARTNERSHIP_PACKAGE",
          entityId: pkg.id,
          after: {
            slug: pkg.slug,
            name: pkg.name,
            credits: pkg.credits,
            price: pkg.price ? Number(pkg.price) : null,
            status: pkg.status,
          },
          userAgent,
        });
        return pkg;
      });
      revalidateAllCatalogTags({ expire: 0 });
      return NextResponse.json({
        ok: true,
        package: {
          ...updated,
          price: updated.price ? Number(updated.price) : null,
          rangeLow: updated.rangeLow ? Number(updated.rangeLow) : null,
          rangeHigh: updated.rangeHigh ? Number(updated.rangeHigh) : null,
        },
      });
    }

    if (payload.type === "TIER_RANGE") {
      const updated = await prisma.$transaction(async (tx) => {
        const tier = await tx.priceTier.update({
          where: { key: payload.key, deletedAt: null },
          data: {
            rangeLow: payload.rangeLow,
            rangeHigh: payload.rangeHigh,
          },
        });
        await writeAuditEntry(tx, {
          actorId: session.userId,
          actorEmail: session.email,
          action: "PRICE_TIER_RANGE_UPDATED",
          entityType: "PRICE_TIER",
          entityId: tier.id,
          after: {
            key: tier.key,
            rangeLow: payload.rangeLow,
            rangeHigh: payload.rangeHigh,
          },
          userAgent,
        });
        return tier;
      });
      revalidateAllCatalogTags({ expire: 0 });
      return NextResponse.json({
        ok: true,
        tier: {
          key: updated.key,
          rangeLow: updated.rangeLow ? Number(updated.rangeLow) : null,
          rangeHigh: updated.rangeHigh ? Number(updated.rangeHigh) : null,
        },
      });
    }

    if (payload.type === "MULTI_BATCH") {
      const sortedTiers = [...payload.tiers].sort((a, b) => a.minBatches - b.minBatches);
      const paramsJson = {
        tiers: sortedTiers,
        partnershipThresholdClasses: payload.partnershipThresholdClasses,
      };
      const updated = await prisma.$transaction(async (tx) => {
        const existing = await tx.pricingRule.findFirst({
          where: { type: "MULTI_BATCH", deletedAt: null },
          orderBy: { createdAt: "asc" },
        });
        const rule = existing
          ? await tx.pricingRule.update({
              where: { id: existing.id },
              data: { active: true, paramsJson },
            })
          : await tx.pricingRule.create({
              data: {
                key: "MULTI_BATCH_DISCOUNT",
                type: "MULTI_BATCH",
                name: "Diskon Multi-Batch In-House",
                active: true,
                paramsJson,
              },
            });
        await writeAuditEntry(tx, {
          actorId: session.userId,
          actorEmail: session.email,
          action: "PRICING_RULE_UPDATED",
          entityType: "PRICING_RULE",
          entityId: rule.id,
          after: { type: "MULTI_BATCH", ...paramsJson },
          userAgent,
        });
        return rule;
      });
      revalidateAllCatalogTags({ expire: 0 });
      return NextResponse.json({ ok: true, rule: updated });
    }

    // EXTRA_PARTICIPANT
    const paramsJson = {
      standardCapacity: payload.standardCapacity,
      extraPercentOfPublic: Number(payload.extraPercentOfPublic.toFixed(4)),
    };
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.pricingRule.findFirst({
        where: { type: "EXTRA_PARTICIPANT", deletedAt: null },
        orderBy: { createdAt: "asc" },
      });
      const rule = existing
        ? await tx.pricingRule.update({
            where: { id: existing.id },
            data: { active: true, paramsJson },
          })
        : await tx.pricingRule.create({
            data: {
              key: "EXTRA_PARTICIPANT_FEE",
              type: "EXTRA_PARTICIPANT",
              name: "Biaya Tambahan Peserta Di Atas Kapasitas",
              active: true,
              paramsJson,
            },
          });
      await writeAuditEntry(tx, {
        actorId: session.userId,
        actorEmail: session.email,
        action: "PRICING_RULE_UPDATED",
        entityType: "PRICING_RULE",
        entityId: rule.id,
        after: { type: "EXTRA_PARTICIPANT", ...paramsJson },
        userAgent,
      });
      return rule;
    });
    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true, rule: updated });
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Data harga tidak ditemukan." }, { status: 404 });
    }
    console.error("[API admin/pricing/config PUT]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal menyimpan konfigurasi harga." }, { status: 500 });
  }
}
