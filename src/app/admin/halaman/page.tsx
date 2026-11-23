import { prisma } from "@/lib/db/prisma";
import { requireAdminPagePermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { HomePageBuilderClient, type HomeSlideEditable } from "@/components/admin/HomePageBuilderClient";

function parseCta(raw: unknown): { labelId: string; href: string } | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.labelId === "string" && typeof r.href === "string") {
    return { labelId: r.labelId, href: r.href };
  }
  return null;
}

export default async function AdminPagesPage() {
  const session = await requireAdminPagePermission("pages:read");

  const [homePage, slides] = await Promise.all([
    prisma.page.findUnique({
      where: { slug: "home" },
      select: {
        titleId: true,
        seoTitle: true,
        seoDescription: true,
        blocks: {
          where: { deletedAt: null },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          select: { id: true, blockKey: true, blockType: true, titleId: true, sortOrder: true, isActive: true },
        },
      },
    }),
    prisma.heroSlide.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        badgeId: true,
        titleId: true,
        subtitleId: true,
        accentHex: true,
        ctaPrimaryJson: true,
        ctaSecondaryJson: true,
        sortOrder: true,
        status: true,
      },
    }),
  ]);

  const initialSlides: HomeSlideEditable[] = slides.map((s, idx) => ({
    id: s.id,
    badgeId: s.badgeId ?? "",
    titleId: s.titleId,
    subtitleId: s.subtitleId,
    accentHex: s.accentHex ?? "#1B4B8A",
    ctaPrimaryJson: parseCta(s.ctaPrimaryJson) ?? { labelId: "Jelajahi Program", href: "/program" },
    ctaSecondaryJson: parseCta(s.ctaSecondaryJson),
    sortOrder: s.sortOrder || idx + 1,
    status: s.status,
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Page Builder, Hero Carousel &amp; SEO Beranda
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Atur urutan blok Beranda, kelola konten Hero Slides &amp; tombol CTA, serta optimalkan SEO Title &amp; Meta Description secara real-time.
        </p>
      </div>
      <HomePageBuilderClient
        initialBlocks={homePage?.blocks ?? []}
        initialSeo={{
          titleId: homePage?.titleId ?? "Beranda",
          seoTitle: homePage?.seoTitle ?? "",
          seoDescription: homePage?.seoDescription ?? "",
        }}
        initialSlides={initialSlides}
        canEdit={hasPermission(session.roleCode, "pages:write")}
      />
    </div>
  );
}
