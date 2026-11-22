import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { CatalogManagerClient } from "@/components/admin/CatalogManagerClient";

export default async function AdminCatalogPage() {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "catalog:read")) redirect("/admin");

  const canReadPricing = hasPermission(session.roleCode, "pricing:read");
  const canEditPricing = hasPermission(session.roleCode, "pricing:write");

  const [programs, tiers] = await Promise.all([
    prisma.program.findMany({
      where: { deletedAt: null },
      orderBy: { code: "asc" },
      include: {
        academy: { select: { code: true, shortName: true } },
        priceTier: { select: { key: true, inhousePrice: true } },
      },
    }),
    canEditPricing ? prisma.priceTier.findMany({
      where: { deletedAt: null },
      orderBy: { inhousePrice: "asc" },
    }) : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Manajemen Katalog &amp; Import Excel
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Kelola program dengan alur Draft → Review → Publish, riwayat versi, rollback, dan redirect permanen.
        </p>
      </div>
      <CatalogManagerClient
        programs={programs.map((p) => ({
          id: p.id,
          code: p.code,
          slug: p.slug,
          titleId: p.titleId,
          taglineId: p.taglineId,
          level: p.level,
          days: Number(p.days),
          status: p.status,
          priceTierKey: p.priceTierKey,
          inhousePrice: canReadPricing ? Number(p.priceOverrideInhouse ?? p.priceTier.inhousePrice) : null,
          academyCode: p.academy.code,
          academyShort: p.academy.shortName,
        }))}
        tiers={tiers.map((t) => ({
          key: t.key,
          tierName: t.tierName,
          inhousePrice: Number(t.inhousePrice),
        }))}
        canEditPricing={canEditPricing}
        canEditCatalog={hasPermission(session.roleCode, "catalog:write")}
        canImportCatalog={hasPermission(session.roleCode, "catalog:publish") && hasPermission(session.roleCode, "pricing:publish")}
      />
    </div>
  );
}
