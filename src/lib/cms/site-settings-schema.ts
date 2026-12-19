import { z } from "zod";
import type { SiteSettings } from "./settings";

export const siteSettingKeySchema = z.enum(["brand", "contact", "theme", "pricing", "pdp", "promoBanner", "system"]);
type SiteSettingKey = z.infer<typeof siteSettingKeySchema>;

export function normalizeThemeColor(value: unknown): string | undefined {
  if (typeof value !== "string") return;
  const color = value.trim();
  if (/^#[\da-f]{6}$/i.test(color)) return color;
  if (/^#[\da-f]{3}$/i.test(color)) return color.replace(/[\da-f]/gi, "$&$&");
}

export function isPublicHeaderHref(href: string): boolean {
  return href.length <= 300 && /^\/(?!\/)[^\\\u0000-\u0020\u007f]*$/.test(href);
}

const shortText = z.string().trim().min(1).max(200);
const longText = z.string().trim().max(1000);
const email = z.string().trim().max(254).email("Isi alamat email yang valid.");
const money = z.number().min(0).max(999_999_999_999.99);
const percentage = z.number().min(0).max(100);
const logo = z.string().trim().max(200).regex(/^\/brand\/[\w/-]+\.(png|webp|jpe?g)$/i);
const color = z.string().transform((value) => normalizeThemeColor(value) ?? "")
  .pipe(z.string().min(1, "Gunakan warna heksadesimal, misalnya #1B4B8A."));

const groupFields = {
  brand: {
    name: shortText, legalName: shortText, tagline: longText, brandPromise: longText, positioning: longText,
    websiteDomain: z.string().trim().max(253).regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9]{2,63}$/i),
    logoUrl: logo, logoFullUrl: logo, defaultLocale: z.enum(["id", "en"]), timezone: shortText,
  },
  contact: {
    consultationPhoneDisplay: shortText,
    whatsappNumber: z.string().trim().max(30).regex(/^\+?[\d ()-]+$/)
      .transform((value) => value.replace(/\D/g, ""))
      .pipe(z.string().regex(/^62[1-9]\d{5,12}$/, "Gunakan nomor WhatsApp yang dimulai dengan 62.")),
    whatsappDisplay: shortText, email: email.transform((value) => value.toLowerCase() === "consultation@rtiinstitute.id" ? "learning@rtiinstitute.id" : value), address: longText, operatingHours: shortText,
    mapEmbedUrl: z.string().trim().max(300).refine((value) => !value || URL.parse(value)?.protocol === "https:"),
    dpoEmail: email, dpoName: shortText,
  },
  theme: {
    navy: color, royal: color, gold: color, teal: color, surface: color, surfaceMuted: color,
    levelBasic: color, levelIntermediate: color, levelAdvanced: color, levelExecutiveBg: color, levelExecutiveText: color,
  },
  pricing: {
    visibilityMode: z.enum(["RANGE", "GATED", "REQUEST_ONLY", "PUBLIC"]),
    rangeLowPercent: percentage, rangeHighPercent: percentage, vatPercent: percentage,
    disclaimerText: longText.min(1, "Isi teks disclaimer harga."), quoteValidDays: z.number().int().min(1).max(3650),
    quoteNumberPrefix: shortText, discountApprovalThresholdPercent: percentage, baselineClassPrice: money,
  },
  pdp: {
    policyVersion: z.string().trim().min(1).max(40), consentBannerTextId: longText, consentBannerTextEn: longText,
    dataRetentionDays: z.number().int().min(1).max(3650),
  },
  promoBanner: {
    active: z.boolean(), textId: longText, textEn: longText, ctaLabelId: shortText,
    ctaHref: z.string().trim().refine(isPublicHeaderHref, "Gunakan jalur lokal untuk tautan banner."),
  },
  system: {
    maintenanceMode: z.boolean(), leadSlaMinutes: z.number().int().min(1).max(1440), chatbotHandoffThresholdIdr: money,
  },
} satisfies { [Group in SiteSettingKey]: { [Field in keyof SiteSettings[Group]]: z.ZodType<SiteSettings[Group][Field]> } };

const updateSchemas = {
  brand: z.strictObject(groupFields.brand).partial(),
  contact: z.strictObject(groupFields.contact).partial(),
  theme: z.strictObject(groupFields.theme).partial(),
  pricing: z.strictObject(groupFields.pricing).partial(),
  pdp: z.strictObject(groupFields.pdp).partial(),
  promoBanner: z.strictObject(groupFields.promoBanner).partial(),
  system: z.strictObject(groupFields.system).partial(),
} satisfies Record<SiteSettingKey, z.ZodType<Record<string, unknown>>>;

export function parseSiteSettingUpdate(group: SiteSettingKey, value: unknown) {
  return (updateSchemas[group] as z.ZodType<Record<string, unknown>>).safeParse(value);
}

export function readStoredSiteSetting<Group extends SiteSettingKey>(group: Group, value: unknown): Partial<SiteSettings[Group]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const record = value as Record<string, unknown>;
  const entries = Object.entries(groupFields[group]).flatMap(([key, schema]) => {
    const result = schema.safeParse(record[key]);
    return result.success ? [[key, result.data]] : [];
  });
  return Object.fromEntries(entries) as Partial<SiteSettings[Group]>;
}
