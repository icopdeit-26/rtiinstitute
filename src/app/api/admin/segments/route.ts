import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { writeAuditEntry } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";

const SegmentFaqSchema = z.object({
  q: z.string().trim().min(3).max(300),
  a: z.string().trim().min(3).max(2000),
});

const SegmentCopySchema = z.object({
  heroHeadline: z.string().trim().max(240).optional(),
  recommendedPackage: z.string().trim().max(240).optional(),
  painPoints: z.array(z.string().trim().min(1).max(400)).max(15).optional(),
  faqs: z.array(SegmentFaqSchema).max(15).optional(),
});

const PatchSegmentSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]).optional(),
  nameId: z.string().trim().min(2).max(160).optional(),
  examplesText: z.string().trim().min(2).max(600).optional(),
  summaryId: z.string().trim().min(5).max(4000).optional(),
  dominantNeeds: z.string().trim().min(3).max(4000).optional(),
  copyJson: SegmentCopySchema.optional(),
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
    requireSameOrigin(request);
    const session = await requireAdminPermission("segments:write");
    const body = await readJsonBody(request, 64 * 1024);
    const parsed = PatchSegmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload segmen tidak valid", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { id, status, copyJson, ...rest } = parsed.data;
    const data: Prisma.SegmentUpdateInput = {
      ...rest,
      ...(copyJson !== undefined ? { copyJson: copyJson as Prisma.InputJsonValue } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
    };

    const updated = await prisma.$transaction(async (tx) => {
      const segment = await tx.segment.update({
        where: { id, deletedAt: null },
        data,
      });
      await writeAuditEntry(tx, {
        actorId: session.userId,
        actorEmail: session.email,
        action: "SEGMENT_UPDATED",
        entityType: "SEGMENT",
        entityId: segment.id,
        after: { slug: segment.slug, status: segment.status },
        userAgent: request.headers.get("user-agent"),
      });
      return segment;
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true, segment: updated });
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Segmen tidak ditemukan." }, { status: 404 });
    }
    console.error("[API admin/segments PATCH]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal memperbarui segmen" }, { status: 500 });
  }
}
