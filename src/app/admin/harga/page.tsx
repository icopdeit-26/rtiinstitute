import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { PricingManagerClient } from "@/components/admin/PricingManagerClient";

export default async function AdminPricingPage() {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "pricing:read")) redirect("/admin");

  const tiers = await prisma.priceTier.findMany({
    where: { deletedAt: null },
    orderBy: [{ format: "asc" }, { inhousePrice: "asc" }],
    include: { _count: { select: { programs: { where: { deletedAt: null } } } } },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Manajemen Harga &amp; Simulasi Dampak
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Single Source of Truth Pricing Matrix untuk seluruh katalog, kalkulator, keranjang penawaran, dan PDF.
        </p>
      </div>
      <PricingManagerClient
        initialTiers={tiers.map((t) => ({
          key: t.key,
          tierName: t.tierName,
          format: t.format,
          inhousePrice: Number(t.inhousePrice),
          publicPrice: t.publicPrice ? Number(t.publicPrice) : null,
          programCount: t._count.programs,
        }))}
        canWrite={hasPermission(session.roleCode, "pricing:write")}
        canPublish={hasPermission(session.roleCode, "pricing:publish")}
      />
    </div>
  );
}
