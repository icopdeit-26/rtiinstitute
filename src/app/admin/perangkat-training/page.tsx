import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { TrainingKitsManagerClient } from "@/components/admin/TrainingKitsManagerClient";

export default async function AdminTrainingKitsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "catalog:read")) redirect("/admin");

  const sp = await searchParams;
  const initialProgramId = typeof sp.program === "string" ? sp.program : undefined;

  const [programs, academies] = await Promise.all([
    prisma.program.findMany({
      where: { deletedAt: null },
      orderBy: { code: "asc" },
      select: {
        id: true,
        code: true,
        slug: true,
        titleId: true,
        level: true,
        days: true,
        syllabusJson: true,
        academy: { select: { code: true, shortName: true, colorHex: true } },
        _count: { select: { trainingAssets: { where: { deletedAt: null } } } },
      },
    }),
    prisma.academy.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: { code: true, shortName: true },
    }),
  ]);

  const canEdit =
    hasPermission(session.roleCode, "catalog:write") ||
    hasPermission(session.roleCode, "sessions:manage");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Silabus, Materi, Tools &amp; Perangkat Training
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Kelola silabus sesi-per-sesi, slide presentasi, workbook, studi kasus, model Excel/tools, pre/post-test, serta checklist kelas untuk seluruh 306 program.
        </p>
      </div>

      <TrainingKitsManagerClient
        initialPrograms={programs.map((p) => ({
          id: p.id,
          code: p.code,
          slug: p.slug,
          titleId: p.titleId,
          level: p.level,
          days: Number(p.days),
          academyCode: p.academy.code,
          academyShort: p.academy.shortName,
          academyColor: p.academy.colorHex,
          hasCustomSyllabus: Array.isArray(p.syllabusJson) && p.syllabusJson.length > 0,
          assetCount: p._count.trainingAssets,
        }))}
        academies={academies}
        initialSelectedId={initialProgramId}
        canEdit={canEdit}
        canPublish={hasPermission(session.roleCode, "catalog:publish")}
      />
    </div>
  );
}
