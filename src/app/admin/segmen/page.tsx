import { prisma } from "@/lib/db/prisma";
import { requireAdminPagePermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { SegmentsManagerClient, type SegmentCopyShape } from "@/components/admin/SegmentsManagerClient";

function normalizeCopyJson(raw: unknown): SegmentCopyShape {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { heroHeadline: "", recommendedPackage: "", painPoints: [], faqs: [] };
  }
  const obj = raw as Record<string, unknown>;
  const painPoints = Array.isArray(obj.painPoints)
    ? obj.painPoints.filter((item): item is string => typeof item === "string")
    : [];
  const faqs = Array.isArray(obj.faqs)
    ? obj.faqs
        .filter(
          (item): item is { q: string; a: string } =>
            Boolean(item && typeof item === "object" && typeof (item as { q?: unknown }).q === "string" && typeof (item as { a?: unknown }).a === "string"),
        )
        .map((item) => ({ q: item.q, a: item.a }))
    : [];

  return {
    heroHeadline: typeof obj.heroHeadline === "string" ? obj.heroHeadline : "",
    recommendedPackage: typeof obj.recommendedPackage === "string" ? obj.recommendedPackage : "",
    painPoints,
    faqs,
  };
}

export default async function AdminSegmentsPage() {
  const session = await requireAdminPagePermission("catalog:read");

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
          Kelola konten halaman landing segmen, pain points HRD, paket rekomendasi, FAQ SEO (FAQPage schema), dan status publikasi.
        </p>
      </div>
      <SegmentsManagerClient
        canEdit={hasPermission(session.roleCode, "segments:write")}
        initialSegments={segments.map((s) => ({
          id: s.id,
          slug: s.slug,
          nameId: s.nameId,
          summaryId: s.summaryId,
          examplesText: s.examplesText,
          dominantNeeds: s.dominantNeeds,
          copyJson: normalizeCopyJson(s.copyJson),
          status: s.status,
          programCount: s._count.programs,
        }))}
      />
    </div>
  );
}
