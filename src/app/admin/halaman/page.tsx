import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { HomePageBuilderClient } from "@/components/admin/HomePageBuilderClient";

export default async function AdminPagesPage() {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "pages:read")) redirect("/admin");

  const homePage = await prisma.page.findUnique({
    where: { slug: "home" },
    select: {
      blocks: {
        where: { deletedAt: null },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: { id: true, blockKey: true, blockType: true, titleId: true, sortOrder: true, isActive: true },
      },
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Page Builder Beranda
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Aktifkan, nonaktifkan, atau ubah urutan blok Beranda secara real-time tanpa deploy ulang.
        </p>
      </div>
      <HomePageBuilderClient initialBlocks={homePage?.blocks ?? []} canEdit={hasPermission(session.roleCode, "pages:write")} />
    </div>
  );
}
