import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/logger";
import { DEFAULT_SITE_SETTINGS, getHeaderMenu, getSiteSettings, normalizeThemeColor, revalidateAllCatalogTags } from "@/lib/cms/settings";

const UpdateSettingSchema = z.object({
  key: z.enum(["brand", "contact", "theme", "pricing", "pdp", "promoBanner", "system"]),
  value: z.record(z.string(), z.unknown()),
  headerMenu: z
    .array(
      z.object({
        labelId: z.string().min(1),
        labelEn: z.string().min(1),
        href: z.string().min(1),
      })
    )
    .optional(),
});

const valueSchemas: Partial<Record<z.infer<typeof UpdateSettingSchema>["key"], z.ZodType<Record<string, unknown>>>> = {
  contact: z.object({
    consultationPhoneDisplay: z.string().trim().min(1, "Isi telepon konsultasi."),
    whatsappNumber: z.string().trim().regex(/^\+?[\d ()-]+$/)
      .transform((value) => value.replace(/\D/g, ""))
      .pipe(z.string().regex(/^62[1-9]\d{5,12}$/, "Gunakan nomor WhatsApp yang dimulai dengan 62.")),
    email: z.string().trim().email("Isi alamat email yang valid."),
    operatingHours: z.string().trim().min(1, "Isi jam operasional."),
  }).partial().passthrough(),
  theme: z.record(z.string(), z.string().transform((value, ctx) => {
    const color = normalizeThemeColor(value);
    if (!color) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Gunakan warna heksadesimal, misalnya #1B4B8A." });
      return z.NEVER;
    }
    return color;
  })),
  pricing: z.object({
    visibilityMode: z.enum(["RANGE", "GATED", "REQUEST_ONLY", "PUBLIC"]),
    disclaimerText: z.string().trim().min(1, "Isi teks disclaimer harga."),
    vatPercent: z.number().min(0).max(100, "PPN harus berada antara 0 dan 100 persen."),
    quoteValidDays: z.number().int().positive("Masa berlaku penawaran harus minimal satu hari."),
  }).partial().passthrough(),
  promoBanner: z.object({ active: z.boolean(), textId: z.string().trim() }).partial().passthrough(),
};

function jsonRecord(value: Prisma.JsonValue | undefined): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export async function GET() {
  try {
    await requireAdminPermission("settings:write");
    const [settings, headerMenu] = await Promise.all([getSiteSettings(), getHeaderMenu()]);
    return NextResponse.json({ settings, headerMenu });
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: "Akses ditolak" }, { status: code });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAdminPermission("settings:write");
    const body = await request.json().catch(() => null);
    const parsed = UpdateSettingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parameter tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { key, value, headerMenu } = parsed.data;
    const validatedValue = valueSchemas[key]?.safeParse(value);
    if (validatedValue && !validatedValue.success) {
      return NextResponse.json({ error: validatedValue.error.issues[0]?.message ?? "Parameter tidak valid" }, { status: 400 });
    }

    const changes = validatedValue?.data ?? value;
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.setting.findUnique({ where: { key } });
      const current = jsonRecord(existing?.valueJson);
      const merged = { ...current, ...changes };

      if (key === "contact" && typeof changes.whatsappNumber === "string" &&
        changes.whatsappDisplay === undefined && changes.whatsappNumber !== current.whatsappNumber) {
        merged.whatsappDisplay = `wa.me/${changes.whatsappNumber}`;
      }

      if (key === "promoBanner") {
        const promo = { ...DEFAULT_SITE_SETTINGS.promoBanner, ...merged };
        if (promo.active && (typeof promo.textId !== "string" || !promo.textId.trim())) return null;
      }

      const valueJson = merged as Prisma.InputJsonValue;
      const updated = await tx.setting.upsert({
        where: { key },
        update: { valueJson },
        create: { key, group: key.toUpperCase(), valueJson },
      });

      if (headerMenu) {
        await tx.menu.upsert({
          where: { location: "HEADER" },
          update: { itemsJson: headerMenu },
          create: { location: "HEADER", itemsJson: headerMenu },
        });
      }

      if (key === "pricing") {
        const taxChanges = {
          ...(changes.vatPercent !== undefined ? { vatPercent: changes.vatPercent } : {}),
          ...(changes.disclaimerText !== undefined ? { disclaimerText: changes.disclaimerText } : {}),
        };
        if (Object.keys(taxChanges).length > 0) {
          const taxRules = await tx.pricingRule.findMany({ where: { type: "TAX", active: true, deletedAt: null } });
          for (const rule of taxRules) {
            await tx.pricingRule.update({
              where: { id: rule.id },
              data: { paramsJson: { ...jsonRecord(rule.paramsJson), ...taxChanges } as Prisma.InputJsonValue },
            });
          }
        }
      }

      return { updated, before: existing?.valueJson ?? null, after: merged };
    });
    if (!result) {
      return NextResponse.json({ error: "Isi teks banner sebelum mengaktifkannya." }, { status: 400 });
    }

    await recordAuditLog({
      actorId: session.userId,
      actorEmail: session.email,
      action: "SETTING_UPDATED",
      entityType: "SETTING",
      entityId: result.updated.id,
      before: result.before,
      after: result.after,
      userAgent: request.headers.get("user-agent"),
    });

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true, setting: result.updated });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    console.error("[API admin/settings PUT]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal menyimpan pengaturan" }, { status: 500 });
  }
}
