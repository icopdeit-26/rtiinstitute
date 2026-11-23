import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { writeAuditEntry } from "@/lib/audit/logger";
import { revalidateAllCatalogTags } from "@/lib/cms/settings";
import { isPublicHeaderHref, normalizeThemeColor } from "@/lib/cms/site-settings-schema";

const CtaSchema = z.object({
  labelId: z.string().trim().min(1).max(120),
  href: z.string().trim().refine(isPublicHeaderHref, "Gunakan jalur lokal yang valid."),
});

const SlideInputSchema = z.object({
  id: z.string().uuid().optional(),
  badgeId: z.string().trim().max(120).optional().nullable(),
  titleId: z.string().trim().min(3).max(220),
  subtitleId: z.string().trim().min(3).max(500),
  accentHex: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v ? normalizeThemeColor(v) ?? null : null)),
  ctaPrimaryJson: CtaSchema,
  ctaSecondaryJson: CtaSchema.optional().nullable(),
  sortOrder: z.number().int().min(0).max(100),
  status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]),
});

const UpdateHomeSchema = z
  .object({
    blocks: z
      .array(
        z.object({
          id: z.string().uuid(),
          sortOrder: z.number().int().min(1).max(1000),
          isActive: z.boolean(),
          titleId: z.string().trim().max(200).optional().nullable(),
        })
      )
      .min(1)
      .max(100)
      .refine(
        (blocks) =>
          new Set(blocks.map(({ id }) => id)).size === blocks.length &&
          new Set(blocks.map(({ sortOrder }) => sortOrder)).size === blocks.length
      )
      .optional(),
    seo: z
      .object({
        titleId: z.string().trim().min(2).max(160).optional(),
        seoTitle: z.string().trim().max(160).optional().nullable(),
        seoDescription: z.string().trim().max(320).optional().nullable(),
      })
      .optional(),
    slides: z.array(SlideInputSchema).max(12).optional(),
  })
  .refine((value) => Boolean(value.blocks || value.seo || value.slides), {
    message: "Sertakan minimal satu konfigurasi yang diperbarui.",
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
    requireSameOrigin(request);
    const session = await requireAdminPermission("pages:write");
    const body = await readJsonBody(request, 128 * 1024);
    const parsed = UpdateHomeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Konfigurasi beranda tidak valid" }, { status: 400 });
    }

    const { blocks, seo, slides } = parsed.data;

    await prisma.$transaction(async (tx) => {
      if (blocks) {
        for (const { id, ...data } of blocks) {
          await tx.pageBlock.update({ where: { id, deletedAt: null, page: { slug: "home" } }, data });
        }
      }

      if (seo) {
        await tx.page.update({
          where: { slug: "home" },
          data: {
            ...(seo.titleId !== undefined ? { titleId: seo.titleId } : {}),
            seoTitle: seo.seoTitle || null,
            seoDescription: seo.seoDescription || null,
          },
        });
      }

      if (slides) {
        for (const slide of slides) {
          const slideData = {
            badgeId: slide.badgeId || null,
            titleId: slide.titleId,
            subtitleId: slide.subtitleId,
            accentHex: slide.accentHex || null,
            ctaPrimaryJson: slide.ctaPrimaryJson as Prisma.InputJsonValue,
            ctaSecondaryJson: slide.ctaSecondaryJson
              ? (slide.ctaSecondaryJson as Prisma.InputJsonValue)
              : Prisma.JsonNull,
            sortOrder: slide.sortOrder,
            status: slide.status,
          };
          if (slide.id) {
            await tx.heroSlide.update({ where: { id: slide.id, deletedAt: null }, data: slideData });
          } else {
            await tx.heroSlide.create({ data: slideData });
          }
        }
      }

      await writeAuditEntry(tx, {
        actorId: session.userId,
        actorEmail: session.email,
        action: blocks && !seo && !slides ? "HOME_BLOCKS_UPDATED" : "HOME_PAGE_UPDATED",
        entityType: "PAGE",
        after: {
          ...(blocks ? { blocks: blocks.map(({ id, sortOrder, isActive }) => ({ id, sortOrder, isActive })) } : {}),
          ...(seo ? { seo } : {}),
          ...(slides ? { slideCount: slides.length } : {}),
        },
        userAgent: request.headers.get("user-agent"),
      });
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Data beranda telah berubah. Muat ulang halaman sebelum menyimpan." }, { status: 409 });
    }
    console.error("[API admin/pages/home PUT]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal menyimpan susunan halaman" }, { status: 500 });
  }
}
