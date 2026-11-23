import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { createContentVersion, recordAuditLog } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";
import {
  buildDefaultSyllabusFromProgram,
  DEFAULT_TRAINING_CHECKLIST,
  type SyllabusSession,
  type TrainingChecklist,
} from "@/lib/catalog/training-kits";

const SessionSchema = z.object({
  day: z.string().min(1).max(60),
  sessionNo: z.number().int().positive(),
  timeRange: z.string().max(60).default("08.30 – 10.15"),
  title: z.string().min(2).max(240),
  subtopics: z.array(z.string().min(1)).default([]),
  method: z.string().max(240).default("Workshop Interaktif"),
  facilitatorNote: z.string().max(500).optional().default(""),
});

const ChecklistSchema = z.object({
  roomSetup: z.array(z.string()).default([]),
  softwareTools: z.array(z.string()).default([]),
  participantPrework: z.array(z.string()).default([]),
  evaluationTools: z.array(z.string()).default([]),
});

const UpdateKitSchema = z.object({
  expectedUpdatedAt: z.iso.datetime().optional(),
  syllabus: z.array(SessionSchema).optional(),
  checklist: ChecklistSchema.optional(),
  deliverables: z.array(z.string()).optional(),
  method: z.string().max(500).optional(),
  activities: z.string().max(1000).optional(),
  evaluation: z.string().max(1000).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ programId: string }> }
) {
  try {
    await requireAdminPermission("catalog:read");
    const { programId } = await context.params;
    if (!z.uuid().safeParse(programId).success) return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });

    const program = await prisma.program.findUnique({
      where: { id: programId, deletedAt: null },
      include: {
        academy: { select: { code: true, shortName: true, colorHex: true } },
        trainingAssets: {
          where: { deletedAt: null },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        },
      },
    });

    if (!program) {
      return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });
    }

    const storedSyllabus = Array.isArray(program.syllabusJson)
      ? (program.syllabusJson as unknown as SyllabusSession[])
      : null;

    const syllabus =
      storedSyllabus && storedSyllabus.length > 0
        ? storedSyllabus
        : buildDefaultSyllabusFromProgram({
            titleId: program.titleId,
            days: Number(program.days),
            topics: program.topics,
            method: program.method,
          });

    const checklist =
      program.trainingChecklistJson && typeof program.trainingChecklistJson === "object"
        ? (program.trainingChecklistJson as unknown as TrainingChecklist)
        : DEFAULT_TRAINING_CHECKLIST;

    return NextResponse.json({
      program: {
        id: program.id,
        code: program.code,
        slug: program.slug,
        status: program.status,
        updatedAt: program.updatedAt.toISOString(),
        titleId: program.titleId,
        level: program.level,
        days: Number(program.days),
        topics: program.topics,
        deliverables: program.deliverables,
        method: program.method,
        activities: program.activities,
        evaluation: program.evaluation,
        academy: program.academy,
        hasCustomSyllabus: Boolean(storedSyllabus && storedSyllabus.length > 0),
      },
      syllabus,
      checklist,
      assets: program.trainingAssets.map((a) => ({
        ...a,
        createdAt: a.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    console.error("[API training-kits GET]", err instanceof Error ? err.name : "UnknownError");
    return NextResponse.json({ error: "Gagal memuat silabus & perangkat" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ programId: string }> }
) {
  try {
    requireSameOrigin(request);
    const session = await requireAdminPermission("catalog:read");
    if (
      !hasPermission(session.roleCode, "catalog:write") &&
      !hasPermission(session.roleCode, "sessions:manage")
    ) {
      return NextResponse.json({ error: "Anda tidak memiliki izin mengubah perangkat training" }, { status: 403 });
    }

    const { programId } = await context.params;
    if (!z.uuid().safeParse(programId).success) return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });
    const body = await readJsonBody(request, 512 * 1024);
    const parsed = UpdateKitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data silabus/perangkat tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await prisma.program.findUnique({
      where: { id: programId, deletedAt: null },
      select: { code: true, updatedAt: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Program tidak ditemukan" }, { status: 404 });
    }
    const { expectedUpdatedAt, syllabus, checklist, ...fields } = parsed.data;
    if (expectedUpdatedAt && Date.parse(expectedUpdatedAt) !== existing.updatedAt.getTime()) {
      return NextResponse.json({ error: "Silabus telah berubah. Muat ulang sebelum menyimpan." }, { status: 409 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const program = await tx.program.update({
        where: { id: programId, deletedAt: null, updatedAt: existing.updatedAt },
        data: {
          ...fields,
          syllabusJson: syllabus,
          trainingChecklistJson: checklist,
        },
      });
      await createContentVersion({
        entityType: "PROGRAM_TRAINING_KIT",
        entityId: programId,
        snapshot: {
          syllabusJson: program.syllabusJson,
          trainingChecklistJson: program.trainingChecklistJson,
        },
        createdById: session.userId,
        note: "Pembaruan silabus & checklist perangkat training",
      }, tx);
      return program;
    });

    await recordAuditLog({
      actorId: session.userId,
      actorEmail: session.email,
      action: "TRAINING_KIT_UPDATED",
      entityType: "PROGRAM",
      entityId: programId,
      after: {
        code: existing.code,
        syllabusSessions: parsed.data.syllabus?.length ?? null,
      },
      userAgent: request.headers.get("user-agent"),
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({
      ok: true,
      updatedAt: updated.updatedAt.toISOString(),
      hasCustomSyllabus: Array.isArray(updated.syllabusJson) && updated.syllabusJson.length > 0,
    });
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Silabus telah berubah. Muat ulang sebelum menyimpan." }, { status: 409 });
    }
    console.error("[API training-kits PUT]", err instanceof Error ? err.name : "UnknownError");
    return NextResponse.json({ error: "Gagal menyimpan silabus & perangkat" }, { status: 500 });
  }
}
