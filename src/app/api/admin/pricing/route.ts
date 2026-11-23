import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { writeAuditEntry } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";

const TierPrice = z.union([z.number(), z.string()]).pipe(
  z.coerce.number<string | number>().finite().positive().max(999_999_999_999.99)
    .refine((value) => Number(value.toFixed(2)) === value),
);

const UpdateTierSchema = z.object({
  key: z.string().trim().min(1).max(32),
  inhousePrice: TierPrice,
  publicPrice: TierPrice.nullable().optional(),
  simulateOnly: z.boolean().default(false),
  expectedUpdatedAt: z.string().datetime().optional(),
});

export async function GET() {
  try {
    await requireAdminPermission("pricing:read");
    const [tiers, rules, packages, bundles] = await Promise.all([
      prisma.priceTier.findMany({
        where: { deletedAt: null },
        orderBy: [{ format: "asc" }, { inhousePrice: "asc" }],
        include: { _count: { select: { programs: { where: { deletedAt: null } } } } },
      }),
      prisma.pricingRule.findMany({ where: { deletedAt: null }, orderBy: { key: "asc" } }),
      prisma.partnershipPackage.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" } }),
      prisma.consultBundle.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" } }),
    ]);

    return NextResponse.json({
      tiers: tiers.map((t) => ({
        ...t,
        days: Number(t.days),
        inhousePrice: Number(t.inhousePrice),
        publicPrice: t.publicPrice ? Number(t.publicPrice) : null,
      })),
      rules,
      packages: packages.map((p) => ({
        ...p,
        price: p.price ? Number(p.price) : null,
      })),
      bundles,
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    console.error("[API admin/pricing GET]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal memuat tier harga" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("pricing:write");
    const body = await readJsonBody(request, 8 * 1024);
    const parsed = UpdateTierSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data tier harga tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { key, inhousePrice, publicPrice, simulateOnly, expectedUpdatedAt } = parsed.data;
    if (!simulateOnly) {
      await requireAdminPermission("pricing:publish");
      if (!expectedUpdatedAt) {
        return NextResponse.json({ error: "Jalankan simulasi sebelum menerbitkan perubahan." }, { status: 409 });
      }
    }

    const existing = await prisma.priceTier.findUnique({
      where: { key, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json({ error: "Tier harga tidak ditemukan" }, { status: 404 });
    }

    if (expectedUpdatedAt && existing.updatedAt.getTime() !== Date.parse(expectedUpdatedAt)) {
      return NextResponse.json({ error: "Tier telah berubah. Jalankan simulasi kembali." }, { status: 409 });
    }

    const oldInhouse = Number(existing.inhousePrice);
    const oldPublic = existing.publicPrice === null ? null : Number(existing.publicPrice);
    const newPublic = publicPrice === undefined ? oldPublic : publicPrice;
    const delta = inhousePrice - oldInhouse;
    const deltaPercent = oldInhouse > 0 ? Number(((delta / oldInhouse) * 100).toFixed(2)) : 0;
    const inheritedChanges: Prisma.ProgramWhereInput[] = [];
    if (inhousePrice !== oldInhouse) inheritedChanges.push({ priceOverrideInhouse: null });
    if (newPublic !== oldPublic) inheritedChanges.push({ priceOverridePublic: null });
    const affectedPrograms = inheritedChanges.length
      ? await prisma.program.findMany({
        where: { priceTierKey: existing.key, deletedAt: null, OR: inheritedChanges },
        select: { id: true, code: true, titleId: true },
        orderBy: { code: "asc" },
      })
      : [];

    // Impact simulation mode before publishing
    if (simulateOnly) {
      return NextResponse.json({
        simulation: {
          tierKey: existing.key,
          tierName: existing.tierName,
          oldInhousePrice: oldInhouse,
          newInhousePrice: inhousePrice,
          oldPublicPrice: oldPublic,
          newPublicPrice: newPublic,
          deltaAmount: delta,
          deltaPercent,
          affectedProgramCount: affectedPrograms.length,
          samplePrograms: affectedPrograms.slice(0, 8),
          updatedAt: existing.updatedAt.toISOString(),
        },
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const tier = await tx.priceTier.update({
        where: { key, deletedAt: null, updatedAt: existing.updatedAt },
        data: { inhousePrice, publicPrice },
      });
      await writeAuditEntry(tx, {
        actorId: session.userId,
        actorEmail: session.email,
        action: "PRICE_TIER_UPDATED",
        entityType: "PRICE_TIER",
        entityId: tier.id,
        before: { key: existing.key, inhousePrice: oldInhouse, publicPrice: oldPublic },
        after: { key: tier.key, inhousePrice, publicPrice: newPublic, affectedPrograms: affectedPrograms.length },
        userAgent: request.headers.get("user-agent"),
      });
      return tier;
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true, tier: updated, affectedPrograms: affectedPrograms.length });
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Tier telah berubah. Jalankan simulasi kembali." }, { status: 409 });
    }
    console.error("[API admin/pricing PUT]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal memperbarui tier harga" }, { status: 500 });
  }
}
