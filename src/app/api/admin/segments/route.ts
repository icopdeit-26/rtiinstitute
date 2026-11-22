import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";

const PatchSegmentSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]).optional(),
  summaryId: z.string().min(5).optional(),
  dominantNeeds: z.string().min(3).optional(),
});

export async function GET() {
  try {
    await requireAdminPermission("catalog:read");
    const segments = await prisma.segment.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { programs: true } } },
    });
    return NextResponse.json({ segments });
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: "Akses ditolak" }, { status: code });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireAdminPermission("segments:write");
    const body = await request.json().catch(() => null);
    const parsed = PatchSegmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload segmen tidak valid" }, { status: 400 });
    }

    const updated = await prisma.segment.update({
      where: { id: parsed.data.id, deletedAt: null },
      data: {
        ...(parsed.data.status
          ? {
              status: parsed.data.status,
              publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : undefined,
            }
          : {}),
        ...(parsed.data.summaryId ? { summaryId: parsed.data.summaryId } : {}),
        ...(parsed.data.dominantNeeds ? { dominantNeeds: parsed.data.dominantNeeds } : {}),
      },
    });

    await recordAuditLog({
      actorId: session.userId,
      actorEmail: session.email,
      action: "SEGMENT_UPDATED",
      entityType: "SEGMENT",
      entityId: updated.id,
      after: { slug: updated.slug, status: updated.status },
      userAgent: request.headers.get("user-agent"),
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true, segment: updated });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Segmen tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ error: "Gagal memperbarui segmen" }, { status: 500 });
  }
}
