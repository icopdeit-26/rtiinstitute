import { prisma } from "@/lib/db/prisma";
import { requireAdminPagePermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { getPricingRulesConfig } from "@/lib/cms/settings";
import { PricingManagerClient } from "@/components/admin/PricingManagerClient";

export default async function AdminPricingPage() {
  const session = await requireAdminPagePermission("pricing:read");

  const [tiers, packages, pricingRules] = await Promise.all([
    prisma.priceTier.findMany({
      where: { deletedAt: null },
      orderBy: [{ format: "asc" }, { inhousePrice: "asc" }],
      include: { _count: { select: { programs: { where: { deletedAt: null } } } } },
    }),
    prisma.partnershipPackage.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: "asc" },
    }),
    getPricingRulesConfig(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Manajemen Harga, Paket &amp; Aturan Diskon
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Single Source of Truth Pricing Matrix untuk seluruh katalog, kalkulator estimasi, paket Annual Learning Partnership, dan penawaran PDF.
        </p>
      </div>
      <PricingManagerClient
        initialTiers={tiers.map((t) => ({
          key: t.key,
          tierName: t.tierName,
          format: t.format,
          inhousePrice: Number(t.inhousePrice),
          publicPrice: t.publicPrice ? Number(t.publicPrice) : null,
          rangeLow: t.rangeLow ? Number(t.rangeLow) : null,
          rangeHigh: t.rangeHigh ? Number(t.rangeHigh) : null,
          programCount: t._count.programs,
        }))}
        initialPackages={packages.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          credits: p.credits,
          price: p.price ? Number(p.price) : null,
          rangeLow: p.rangeLow ? Number(p.rangeLow) : null,
          rangeHigh: p.rangeHigh ? Number(p.rangeHigh) : null,
          inclusions: p.inclusions,
          highlight: p.highlight,
          isCustom: p.isCustom,
          status: p.status,
        }))}
        initialMultiBatch={pricingRules.multiBatch}
        initialExtraParticipant={pricingRules.extraParticipant}
        canWrite={hasPermission(session.roleCode, "pricing:write")}
        canPublish={hasPermission(session.roleCode, "pricing:publish")}
      />
    </div>
  );
}
