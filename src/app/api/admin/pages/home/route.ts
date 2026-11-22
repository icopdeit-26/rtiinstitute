import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";

const UpdateHomeBlocksSchema = z.object({
  blocks: z.array(
    z.object({
      id: z.string().uuid(),
      sortOrder: z.number().int().min(1),
      isActive: z.boolean(),
      titleId: z.string().optional().nullable(),
    })
  ).min(1).refine(
    (blocks) => new Set(blocks.map(({ id }) => id)).size === blocks.length &&
      new Set(blocks.map(({ sortOrder }) => sortOrder)).size === blocks.length,
  ),
});

export async function GET() {
  try {
    await requireAdminPermission("pages:read");
    const [page, slides] = await Promise.all([
      prisma.page.findUnique({
        where: { slug: "home" },
        include: { blocks: { where: { deletedAt: null }, orderBy: { sortOrder: "asc" } } },
      }),
      prisma.heroSlide.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" } }),
    ]);
    return NextResponse.json({ page, slides });
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: "Akses ditolak" }, { status: code });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAdminPermission("pages:write");
    const body = await request.json().catch(() => null);
    const parsed = UpdateHomeBlocksSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Konfigurasi blok tidak valid" }, { status: 400 });
    }

    await prisma.$transaction(parsed.data.blocks.map((blk) =>
      prisma.pageBlock.update({
        where: { id: blk.id, deletedAt: null, page: { slug: "home" } },
        data: {
          sortOrder: blk.sortOrder,
          isActive: blk.isActive,
          ...(blk.titleId !== undefined ? { titleId: blk.titleId } : {}),
        },
      }),
    ));

    await recordAuditLog({
      actorId: session.userId,
      actorEmail: session.email,
      action: "HOME_BLOCKS_UPDATED",
      entityType: "PAGE",
      after: { count: parsed.data.blocks.length },
      userAgent: request.headers.get("user-agent"),
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Susunan blok telah berubah. Muat ulang halaman sebelum menyimpan." }, { status: 409 });
    }
    console.error("[API admin/pages/home PUT]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal menyimpan susunan halaman" }, { status: 500 });
  }
}
