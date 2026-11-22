import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { SegmentsManagerClient } from "@/components/admin/SegmentsManagerClient";

export default async function AdminSegmentsPage() {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "catalog:read")) redirect("/admin");

  const segments = await prisma.segment.findMany({
    where: { deletedAt: null },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { programs: true } } },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Manajemen 10 Segmen Industri
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Segmen non-bank disiapkan dalam status DRAFT agar tim RTI melengkapi konten khas industri sebelum dipublikasikan ke indeks pencarian.
        </p>
      </div>
      <SegmentsManagerClient
        canEdit={hasPermission(session.roleCode, "segments:write")}
        initialSegments={segments.map((s) => ({
          id: s.id,
          slug: s.slug,
          nameId: s.nameId,
          examplesText: s.examplesText,
          status: s.status,
          programCount: s._count.programs,
        }))}
      />
    </div>
  );
}
