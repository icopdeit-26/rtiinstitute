import { NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { boundedInteger } from "@/lib/catalog/queries";
import { createContentVersion, recordAuditLog } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";
import { slugify } from "@/lib/utils";

const CreateProgramSchema = z.object({
  code: z.string().min(3).max(32),
  academyId: z.string().uuid(),
  clusterId: z.string().uuid().optional().nullable(),
  titleId: z.string().min(3).max(200),
  taglineId: z.string().min(3).max(320),
  level: z.enum(["BASIC", "INTERMEDIATE", "ADVANCED", "EXECUTIVE"]),
  days: z.coerce.number().min(0.1).max(999.9),
  priceTierKey: z.string().min(1),
  whyId: z.string().min(5),
  businessRelevance: z.string().min(5),
  regulatoryRelevance: z.string().min(5),
  target: z.string().min(3),
  objectives: z.array(z.string()).default([]),
  competencies: z.array(z.string()).default([]),
  topics: z.array(z.string()).default([]),
  activities: z.string().default("Workshop interaktif & bedah kasus"),
  caseStudy: z.string().default("Studi kasus lembaga jasa keuangan Indonesia"),
  deliverables: z.array(z.string()).default([]),
  outcomes: z.array(z.string()).default([]),
  impact: z.array(z.string()).default([]),
  method: z.string().default("Workshop terapan"),
  trainerQual: z.string().default("Praktisi senior jasa keuangan Indonesia"),
  prerequisite: z.string().default("Sesuai jenjang kompetensi"),
  evaluation: z.string().default("Pre/post test & evaluasi Level 1-2"),
  packageOptions: z.string().default("In-house, Publik, Online/Hybrid, atau Annual Learning Partnership"),
  status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireAdminPermission("catalog:read");
    const canReadPricing = hasPermission(session.roleCode, "pricing:read");
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q")?.trim().slice(0, 120);
    const academyCode = sp.get("academy")?.trim();
    const status = sp.get("status")?.trim();
    const page = boundedInteger(Number(sp.get("page") || 1), 1, 1, 10_000);
    const pageSize = boundedInteger(Number(sp.get("pageSize") || 25), 25, 10, 100);

    const where: Record<string, unknown> = { deletedAt: null };
    if (q) {
      where.OR = [
        { code: { contains: q, mode: "insensitive" } },
        { titleId: { contains: q, mode: "insensitive" } },
      ];
    }
    if (academyCode) {
      where.academy = { code: academyCode };
    }
    if (status && ["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"].includes(status)) {
      where.status = status;
    }

    const [total, items] = await Promise.all([
      prisma.program.count({ where }),
      prisma.program.findMany({
        where,
        orderBy: [{ code: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          academy: { select: { id: true, code: true, shortName: true, colorHex: true } },
          priceTier: { select: { key: true, tierName: true, inhousePrice: true, publicPrice: true } },
        },
      }),
    ]);

    return NextResponse.json({
      total,
      page,
      pageSize,
      items: items.map((p) => ({
        ...p,
        days: Number(p.days),
        priceOverrideInhouse: canReadPricing && p.priceOverrideInhouse !== null ? Number(p.priceOverrideInhouse) : null,
        priceOverridePublic: canReadPricing && p.priceOverridePublic !== null ? Number(p.priceOverridePublic) : null,
        priceTier: {
          ...p.priceTier,
          inhousePrice: canReadPricing ? Number(p.priceTier.inhousePrice) : null,
          publicPrice: canReadPricing && p.priceTier.publicPrice !== null ? Number(p.priceTier.publicPrice) : null,
        },
      })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "FORBIDDEN" || err.message === "UNAUTHORIZED")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    console.error("[API admin/programs GET]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal memuat program" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("catalog:write");
    const body = await readJsonBody(request, 512 * 1024);
    const parsed = CreateProgramSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data program tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    await requireAdminPermission("pricing:write");
    if (data.status === "PUBLISHED") {
      await requireAdminPermission("catalog:publish");
      await requireAdminPermission("pricing:publish");
    }
    const slug = `${data.code.toLowerCase()}-${slugify(data.titleId)}`;

    const created = await prisma.$transaction(async (tx) => {
      const program = await tx.program.create({
        data: {
          ...data,
          slug,
          formats: ["INHOUSE", "PUBLIC", "ONLINE"],
          languages: ["id"],
          tags: [data.level.toLowerCase()],
          publishedAt: data.status === "PUBLISHED" ? new Date() : null,
        },
      });
      await createContentVersion({
        entityType: "PROGRAM",
        entityId: program.id,
        snapshot: program,
        createdById: session.userId,
        note: "Versi awal dibuat via panel admin",
      }, tx);
      return program;
    });

    await recordAuditLog({
      actorId: session.userId,
      actorEmail: session.email,
      action: "PROGRAM_CREATED",
      entityType: "PROGRAM",
      entityId: created.id,
      after: { code: created.code, titleId: created.titleId, status: created.status },
      userAgent: request.headers.get("user-agent"),
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true, program: created }, { status: 201 });
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") return NextResponse.json({ error: "Kode atau slug program sudah digunakan" }, { status: 409 });
      if (err.code === "P2003") return NextResponse.json({ error: "Academy, klaster, atau tier harga tidak ditemukan" }, { status: 400 });
    }
    console.error("[API admin/programs POST]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal membuat program baru" }, { status: 500 });
  }
}
