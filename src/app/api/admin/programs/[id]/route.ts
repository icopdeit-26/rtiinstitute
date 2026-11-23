import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { createContentVersion, recordAuditLog } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";
import { recordProgramSlugChange } from "@/lib/seo/program-redirect";
import { slugify } from "@/lib/utils";

const ProgramFieldsSchema = z.object({
  titleId: z.string().min(3).max(200).optional(),
  titleEn: z.string().max(200).optional().nullable(),
  taglineId: z.string().min(3).max(320).optional(),
  level: z.enum(["BASIC", "INTERMEDIATE", "ADVANCED", "EXECUTIVE"]).optional(),
  days: z.coerce.number().positive().optional(),
  priceTierKey: z.string().min(1).optional(),
  priceOverrideInhouse: z.coerce.number().positive().optional().nullable(),
  priceOverridePublic: z.coerce.number().positive().optional().nullable(),
  whyId: z.string().optional(),
  businessRelevance: z.string().optional(),
  regulatoryRelevance: z.string().optional(),
  target: z.string().optional(),
  topics: z.array(z.string()).optional(),
  deliverables: z.array(z.string()).optional(),
  status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]).optional(),
  isFlagship: z.boolean().optional(),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
});

const PatchProgramSchema = ProgramFieldsSchema.extend({
  action: z.enum(["UPDATE", "DUPLICATE", "ROLLBACK"]).default("UPDATE"),
  versionNo: z.number().int().positive().optional(),
  note: z.string().max(240).optional(),
  expectedUpdatedAt: z.iso.datetime().optional(),
}).refine((value) => value.action !== "ROLLBACK" || value.versionNo !== undefined, {
  path: ["versionNo"],
  message: "Pilih versi yang ingin dipulihkan",
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminPermission("catalog:read");
    const canReadPricing = hasPermission(session.roleCode, "pricing:read");
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });
    const [program, versions] = await Promise.all([
      prisma.program.findUnique({
        where: { id, deletedAt: null },
        include: { academy: true, cluster: true, priceTier: true },
      }),
      prisma.contentVersion.findMany({
        where: { entityType: "PROGRAM", entityId: id },
        orderBy: { versionNo: "desc" },
        take: 15,
      }),
    ]);

    if (!program) {
      return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });
    }
    if (canReadPricing) return NextResponse.json({ program, versions });

    return NextResponse.json({
      program: {
        ...program,
        priceOverrideInhouse: null,
        priceOverridePublic: null,
        priceTier: { key: program.priceTier.key, tierName: program.priceTier.tierName },
      },
      versions: versions.map(({ versionNo, note, createdAt }) => ({ versionNo, note, createdAt })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    console.error("[API admin/programs GET]", err instanceof Error ? err.name : "UnknownError");
    return NextResponse.json({ error: "Gagal memuat riwayat program" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("catalog:write");
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });
    const body = await readJsonBody(request, 512 * 1024);
    const parsed = PatchProgramSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload pembaruan tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await prisma.program.findUnique({ where: { id, deletedAt: null } });
    if (!existing) {
      return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });
    }

    const { action, versionNo, note, expectedUpdatedAt, ...requestedFields } = parsed.data;
    if (expectedUpdatedAt && Date.parse(expectedUpdatedAt) !== existing.updatedAt.getTime()) {
      return NextResponse.json({ error: "Program telah berubah. Muat ulang sebelum menyimpan." }, { status: 409 });
    }

    if (action === "DUPLICATE") {
      const copyCode = `${existing.code}-COPY-${randomUUID().slice(0, 8).toUpperCase()}`;
      const copySlug = `${copyCode.toLowerCase()}-${slugify(existing.titleId)}`;
      const copy = await prisma.$transaction(async (tx) => {
        const draft = await tx.program.create({
        data: {
          code: copyCode,
          slug: copySlug,
          academyId: existing.academyId,
          clusterId: existing.clusterId,
          titleId: `${existing.titleId.slice(0, 190)} (Salinan)`,
          taglineId: existing.taglineId,
          level: existing.level,
          days: existing.days,
          priceTierKey: existing.priceTierKey,
          whyId: existing.whyId,
          businessRelevance: existing.businessRelevance,
          regulatoryRelevance: existing.regulatoryRelevance,
          target: existing.target,
          objectives: existing.objectives,
          competencies: existing.competencies,
          topics: existing.topics,
          activities: existing.activities,
          caseStudy: existing.caseStudy,
          deliverables: existing.deliverables,
          outcomes: existing.outcomes,
          impact: existing.impact,
          method: existing.method,
          trainerQual: existing.trainerQual,
          prerequisite: existing.prerequisite,
          evaluation: existing.evaluation,
          packageOptions: existing.packageOptions,
          formats: existing.formats,
          languages: existing.languages,
          tags: existing.tags,
          status: "DRAFT",
          },
        });
        await createContentVersion({
          entityType: "PROGRAM",
          entityId: draft.id,
          snapshot: draft,
          createdById: session.userId,
          note: `Salinan dari ${existing.code}`,
        }, tx);
        return draft;
      });
      await recordAuditLog({
        actorId: session.userId,
        actorEmail: session.email,
        action: "PROGRAM_DUPLICATED",
        entityType: "PROGRAM",
        entityId: copy.id,
        after: { sourceCode: existing.code, newCode: copy.code },
      });
      return NextResponse.json({ ok: true, program: copy });
    }

    let fields = requestedFields;
    let versionSlug: string | undefined;
    let versionPublishedAt: Date | undefined;
    if (action === "ROLLBACK") {
      const targetVersion = await prisma.contentVersion.findFirst({
        where: { entityType: "PROGRAM", entityId: id, versionNo },
        orderBy: { createdAt: "desc" },
      });
      if (!targetVersion) {
        return NextResponse.json({ error: "Versi tidak ditemukan" }, { status: 404 });
      }
      const snapshot = ProgramFieldsSchema.extend({ slug: z.string().optional(), publishedAt: z.unknown().optional() })
        .safeParse(targetVersion.snapshotJson);
      if (!snapshot.success) {
        return NextResponse.json({ error: "Riwayat versi tidak dapat dipulihkan" }, { status: 422 });
      }
      const { slug, publishedAt, ...versionFields } = snapshot.data;
      fields = versionFields;
      versionSlug = slug;
      if (typeof publishedAt === "string" && Number.isFinite(Date.parse(publishedAt))) {
        versionPublishedAt = new Date(publishedAt);
      }
    }

    const touchesPrice =
      (fields.priceOverrideInhouse !== undefined && fields.priceOverrideInhouse !==
        (existing.priceOverrideInhouse === null ? null : Number(existing.priceOverrideInhouse))) ||
      (fields.priceOverridePublic !== undefined && fields.priceOverridePublic !==
        (existing.priceOverridePublic === null ? null : Number(existing.priceOverridePublic))) ||
      (fields.priceTierKey !== undefined && fields.priceTierKey !== existing.priceTierKey);
    if (touchesPrice && !hasPermission(session.roleCode, "pricing:write")) {
      return NextResponse.json(
        { error: "Peran Anda tidak memiliki izin mengubah tier atau override harga" },
        { status: 403 },
      );
    }
    if (touchesPrice && (existing.status === "PUBLISHED" || fields.status === "PUBLISHED")) {
      await requireAdminPermission("pricing:publish");
    }
    if (fields.status === "PUBLISHED" && !hasPermission(session.roleCode, "catalog:publish")) {
      return NextResponse.json({ error: "Peran Anda tidak memiliki izin menerbitkan program" }, { status: 403 });
    }

    const nextSlug = versionSlug ?? (
      fields.titleId && fields.titleId !== existing.titleId
        ? `${existing.code.toLowerCase()}-${slugify(fields.titleId)}`
        : existing.slug
    );

    const updated = await prisma.$transaction(async (tx) => {
      const program = await tx.program.update({
        where: { id, updatedAt: existing.updatedAt, deletedAt: null },
        data: {
          ...fields,
          slug: nextSlug,
          ...(fields.status === "PUBLISHED" ? {
            publishedAt: versionPublishedAt ?? (existing.status === "PUBLISHED" ? existing.publishedAt : null) ?? new Date(),
          } : {}),
        },
      });
      await recordProgramSlugChange(tx, existing.slug, program.slug);

      const history = await tx.contentVersion.findFirst({ where: { entityType: "PROGRAM", entityId: id }, select: { id: true } });
      if (!history) {
        await createContentVersion({
          entityType: "PROGRAM",
          entityId: id,
          snapshot: existing,
          createdById: session.userId,
          note: "Versi sebelum perubahan pertama",
        }, tx);
      }
      await createContentVersion({
        entityType: "PROGRAM",
        entityId: id,
        snapshot: program,
        createdById: session.userId,
        note: action === "ROLLBACK" ? `Rollback ke versi #${versionNo}` : note || "Diperbarui melalui panel admin",
      }, tx);
      return program;
    });

    await recordAuditLog({
      actorId: session.userId,
      actorEmail: session.email,
      action: action === "ROLLBACK" ? "PROGRAM_ROLLBACK" : "PROGRAM_UPDATED",
      entityType: "PROGRAM",
      entityId: id,
      before: { titleId: existing.titleId, slug: existing.slug, status: existing.status, priceTierKey: existing.priceTierKey },
      after: {
        titleId: updated.titleId, slug: updated.slug, status: updated.status, priceTierKey: updated.priceTierKey,
        ...(action === "ROLLBACK" ? { rolledBackToVersion: versionNo } : {}),
      },
      userAgent: request.headers.get("user-agent"),
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({
      ok: true,
      program: hasPermission(session.roleCode, "pricing:read") ? updated : {
        ...updated, priceOverrideInhouse: null, priceOverridePublic: null,
      },
    });
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Program telah berubah. Muat ulang sebelum menyimpan." }, { status: 409 });
    }
    console.error("[API admin/programs PATCH]", err instanceof Error ? err.name : "UnknownError");
    return NextResponse.json({ error: "Gagal memperbarui program" }, { status: 500 });
  }
}
