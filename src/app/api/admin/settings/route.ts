import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { writeAuditEntry } from "@/lib/audit/logger";
import { DEFAULT_SITE_SETTINGS, getHeaderMenu, getSiteSettings, revalidateAllCatalogTags } from "@/lib/cms/settings";
import { isPublicHeaderHref, parseSiteSettingUpdate, readStoredSiteSetting, siteSettingKeySchema } from "@/lib/cms/site-settings-schema";

const UpdateSettingSchema = z.object({
  key: siteSettingKeySchema,
  value: z.record(z.string(), z.unknown()),
  headerMenu: z
    .array(
      z.object({
        labelId: z.string().trim().min(1).max(80),
        labelEn: z.string().trim().min(1).max(80),
        href: z.string().trim().refine(isPublicHeaderHref, "Gunakan jalur lokal yang diawali satu garis miring."),
        badge: z.string().trim().min(1).max(30).optional(),
      })
    )
    .max(24)
    .refine((entries) => new Set(entries.map(({ href }) => href)).size === entries.length, "Setiap tautan harus unik.")
    .optional(),
});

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
    requireSameOrigin(request);
    const session = await requireAdminPermission("settings:write");
    const body = await readJsonBody(request, 64 * 1024);
    const parsed = UpdateSettingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parameter tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { key, value, headerMenu } = parsed.data;
    const validatedValue = parseSiteSettingUpdate(key, value);
    if (!validatedValue.success) {
      return NextResponse.json({ error: validatedValue.error.issues[0]?.message ?? "Parameter tidak valid" }, { status: 400 });
    }

    const changes = validatedValue.data;
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.setting.findUnique({ where: { key } });
      const current: Record<string, unknown> = readStoredSiteSetting(key, existing?.valueJson);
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

      await writeAuditEntry(tx, {
        actorId: session.userId,
        actorEmail: session.email,
        action: "SETTING_UPDATED",
        entityType: "SETTING",
        entityId: updated.id,
        before: existing ? current : null,
        after: { ...merged, ...(headerMenu ? { headerMenu } : {}) },
        userAgent: request.headers.get("user-agent"),
      });
      return updated;
    }, { isolationLevel: "Serializable" });
    if (!result) {
      return NextResponse.json({ error: "Isi teks banner sebelum mengaktifkannya." }, { status: 400 });
    }

    revalidateAllCatalogTags({ expire: 0 });
    return NextResponse.json({ ok: true, setting: result });
  } catch (err) {
    const rejected = requestSecurityResponse(err);
    if (rejected) return rejected;
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2034") {
      return NextResponse.json({ error: "Pengaturan telah berubah. Muat ulang sebelum menyimpan." }, { status: 409 });
    }
    console.error("[API admin/settings PUT]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal menyimpan pengaturan" }, { status: 500 });
  }
}
