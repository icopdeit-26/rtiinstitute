import { unstable_cache, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { DEFAULT_PRICING_RULES, type PricingRulesConfig } from "@/lib/pricing/engine";
import { isPublicHeaderHref, readStoredSiteSetting } from "./site-settings-schema";

export type PriceVisibilityMode = "RANGE" | "GATED" | "REQUEST_ONLY" | "PUBLIC";

export { isPublicHeaderHref, normalizeThemeColor } from "./site-settings-schema";

export const PRICE_DISCLAIMER_TEXT =
  "Nilai harga merupakan estimasi awal dan berlaku untuk wilayah Jakarta dan sekitarnya. Pelaksanaan di luar wilayah tersebut dikenakan penyesuaian harga terkait transportasi dan akomodasi. Harga dapat berubah pasca pembahasan detail scope pelatihan, opsi trainer, dan deliverables yang dibutuhkan. Belum termasuk PPN.";

export interface SiteSettings {
  brand: {
    name: string;
    legalName: string;
    tagline: string;
    brandPromise: string;
    positioning: string;
    websiteDomain: string;
    logoUrl: string;
    logoFullUrl: string;
    defaultLocale: "id" | "en";
    timezone: string;
  };
  contact: {
    consultationPhoneDisplay: string;
    whatsappNumber: string;
    whatsappDisplay: string;
    email: string;
    address: string;
    operatingHours: string;
    mapEmbedUrl: string;
    dpoEmail: string;
    dpoName: string;
  };
  theme: {
    navy: string;
    royal: string;
    gold: string;
    teal: string;
    surface: string;
    surfaceMuted: string;
    levelBasic: string;
    levelIntermediate: string;
    levelAdvanced: string;
    levelExecutiveBg: string;
    levelExecutiveText: string;
  };
  pricing: {
    /** RANGE: public price ranges (kisaran) without a form; GATED/REQUEST_ONLY/PUBLIC as before. */
    visibilityMode: PriceVisibilityMode;
    /** Band applied around a point price when no stored range exists (RANGE mode). */
    rangeLowPercent: number;
    rangeHighPercent: number;
    vatPercent: number;
    disclaimerText: string;
    quoteValidDays: number;
    quoteNumberPrefix: string;
    discountApprovalThresholdPercent: number;
    baselineClassPrice: number;
  };
  pdp: {
    policyVersion: string;
    consentBannerTextId: string;
    consentBannerTextEn: string;
    dataRetentionDays: number;
  };
  promoBanner: {
    active: boolean;
    textId: string;
    textEn: string;
    ctaLabelId: string;
    ctaHref: string;
  };
  system: {
    maintenanceMode: boolean;
    leadSlaMinutes: number;
    chatbotHandoffThresholdIdr: number;
  };
}

export function getClientSiteSettings(settings: SiteSettings) {
  return {
    brand: {
      name: settings.brand.name,
      brandPromise: settings.brand.brandPromise,
      logoUrl: settings.brand.logoUrl,
    },
    contact: {
      consultationPhoneDisplay: settings.contact.consultationPhoneDisplay,
      whatsappNumber: settings.contact.whatsappNumber,
    },
    pricing: { visibilityMode: settings.pricing.visibilityMode },
    promoBanner: {
      active: settings.promoBanner.active,
      textId: settings.promoBanner.textId,
      textEn: settings.promoBanner.textEn,
      ctaLabelId: settings.promoBanner.ctaLabelId,
      ctaHref: settings.promoBanner.ctaHref,
    },
  };
}

export type ClientSiteSettings = ReturnType<typeof getClientSiteSettings>;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brand: {
    name: "RTI Institute",
    legalName: "Riset Teknologi Indonesia",
    tagline: "Developing People. Strengthening Institutions. Transforming Banking.",
    brandPromise: "Beyond Training. Building Capabilities. Delivering Business Impact.",
    positioning: "Strategic Learning & Human Capital Development Partner",
    websiteDomain: "rtiinstitute.id",
    logoUrl: "/brand/rti-emblem.png",
    logoFullUrl: "/brand/rti-logo.png",
    defaultLocale: "id",
    timezone: "Asia/Jakarta",
  },
  contact: {
    consultationPhoneDisplay: "0878 8333 6017",
    whatsappNumber: "6287883336017",
    whatsappDisplay: "wa.me/6287883336017",
    email: "learning@rtiinstitute.id",
    address: "Graha Mustika Ratu Lt. 7, Jl. Jend. Gatot Subroto Kav. 74–75, Jakarta Selatan",
    operatingHours: "Senin–Jumat, 08.30–17.30 WIB",
    mapEmbedUrl: "",
    dpoEmail: "privacy@rtiinstitute.id",
    dpoName: "Petugas Pelindungan Data Pribadi (DPO) RTI Institute",
  },
  theme: {
    navy: "#0B1F3A",
    royal: "#1B4B8A",
    gold: "#A8843E",
    teal: "#0F766E",
    surface: "#F7F9FC",
    surfaceMuted: "#EEF2F7",
    levelBasic: "#0F766E",
    levelIntermediate: "#1B4B8A",
    levelAdvanced: "#5B439E",
    levelExecutiveBg: "#0B1F3A",
    levelExecutiveText: "#E2C78E",
  },
  pricing: {
    visibilityMode: "RANGE",
    rangeLowPercent: 10,
    rangeHighPercent: 15,
    vatPercent: 11,
    disclaimerText: PRICE_DISCLAIMER_TEXT,
    quoteValidDays: 60,
    quoteNumberPrefix: "RTI-QT-2027",
    discountApprovalThresholdPercent: 10,
    baselineClassPrice: 18_250_000,
  },
  pdp: {
    policyVersion: "2027.1",
    consentBannerTextId:
      "Kami menghormati privasi data Anda sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Pilih preferensi cookie dan pemrosesan data Anda.",
    consentBannerTextEn:
      "We respect your data privacy in compliance with Indonesia Personal Data Protection Law (UU 27/2022). Manage your cookie and data processing preferences.",
    dataRetentionDays: 730,
  },
  promoBanner: {
    active: true,
    textId:
      "Katalog Pelatihan Jasa Keuangan 2027 kini tersedia — Academy spesialis, program pelatihan, dan flagship siap untuk perencanaan RBB & kompetensi tahunan.",
    textEn:
      "2027 Financial Services Learning Catalog is live — specialist academies, training programs, and flagships ready for your annual competency plan.",
    ctaLabelId: "Lihat Harga & Kemitraan",
    ctaHref: "/harga",
  },
  system: {
    maintenanceMode: false,
    leadSlaMinutes: 15,
    chatbotHandoffThresholdIdr: 100_000_000,
  },
};

export interface NavMenuItem {
  labelId: string;
  labelEn: string;
  href: string;
  badge?: string;
}

export const DEFAULT_HEADER_MENU: NavMenuItem[] = [
  { labelId: "Program", labelEn: "Programs", href: "/program" },
  { labelId: "Flagship", labelEn: "Flagship", href: "/flagship" },
  { labelId: "Kalender 2027", labelEn: "2027 Calendar", href: "/kalender" },
  { labelId: "Pathway & Matriks", labelEn: "Pathways", href: "/pathway" },
  { labelId: "Harga & Paket", labelEn: "Pricing", href: "/harga" },
  { labelId: "Regulasi & Topik", labelEn: "Regulations", href: "/regulasi" },
  { labelId: "TNA & RFQ", labelEn: "TNA & RFQ", href: "/tna" },
  { labelId: "Dokumen", labelEn: "Downloads", href: "/dokumen" },
];

/**
 * Nomor lama RTI diganti pada 25 Des 2026. Baris CMS yang masih menyimpan nilai bawaan lama
 * dibaca sebagai nomor baru; nomor lain yang diatur admin tidak disentuh.
 */
export function retireLegacyContactNumbers(contact: SiteSettings["contact"]): SiteSettings["contact"] {
  const isLegacy = (value: string) => /^(?:62|0)8111143989$/.test(value.replace(/\D/g, ""));
  const current = DEFAULT_SITE_SETTINGS.contact;
  return {
    ...contact,
    consultationPhoneDisplay: isLegacy(contact.consultationPhoneDisplay) ? current.consultationPhoneDisplay : contact.consultationPhoneDisplay,
    whatsappNumber: isLegacy(contact.whatsappNumber) ? current.whatsappNumber : contact.whatsappNumber,
    whatsappDisplay: contact.whatsappDisplay.includes("628111143989") ? current.whatsappDisplay : contact.whatsappDisplay,
  };
}

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    try {
      const rows = await prisma.setting.findMany();
      const map = new Map(rows.map((row) => [row.key, row.valueJson]));
      const storedPricing = readStoredSiteSetting("pricing", map.get("pricing"));
      const pricing = {
        ...DEFAULT_SITE_SETTINGS.pricing,
        ...(process.env.NODE_ENV === "production" ? { visibilityMode: "REQUEST_ONLY" as const } : {}),
        ...storedPricing,
      };
      const storedBanner = readStoredSiteSetting("promoBanner", map.get("promoBanner"));
      // Retire the legacy hard-coded portfolio count without overwriting other CMS content.
      const promoBanner = { ...DEFAULT_SITE_SETTINGS.promoBanner, ...storedBanner };
      if (promoBanner.textId === "Katalog Pelatihan Jasa Keuangan 2027 kini tersedia — 12 Academy, 306 Program, dan 15 Flagship siap untuk perencanaan RBB & kompetensi tahunan.") {
        promoBanner.textId = DEFAULT_SITE_SETTINGS.promoBanner.textId;
      }
      if (promoBanner.textEn === "2027 Financial Services Learning Catalog is live — 12 Academies, 306 Programs, and 15 Flagships ready for your annual competency plan.") {
        promoBanner.textEn = DEFAULT_SITE_SETTINGS.promoBanner.textEn;
      }
      return {
        brand: { ...DEFAULT_SITE_SETTINGS.brand, ...readStoredSiteSetting("brand", map.get("brand")) },
        contact: retireLegacyContactNumbers({ ...DEFAULT_SITE_SETTINGS.contact, ...readStoredSiteSetting("contact", map.get("contact")) }),
        theme: { ...DEFAULT_SITE_SETTINGS.theme, ...readStoredSiteSetting("theme", map.get("theme")) },
        pricing,
        pdp: { ...DEFAULT_SITE_SETTINGS.pdp, ...readStoredSiteSetting("pdp", map.get("pdp")) },
        promoBanner,
        system: { ...DEFAULT_SITE_SETTINGS.system, ...readStoredSiteSetting("system", map.get("system")) },
      };
    } catch (error) {
      if (process.env.NODE_ENV === "production") throw error;
      return DEFAULT_SITE_SETTINGS;
    }
  },
  ["site-settings-v2"],
  { tags: ["settings"], revalidate: 300 }
);

export const getHeaderMenu = unstable_cache(
  async (): Promise<NavMenuItem[]> => {
    try {
      const menu = await prisma.menu.findUnique({ where: { location: "HEADER" } });
      if (menu && Array.isArray(menu.itemsJson)) {
        const links = new Map<string, NavMenuItem>();
        for (const entry of menu.itemsJson) {
          if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
          const { href, labelId, labelEn, badge } = entry;
          if (typeof href !== "string" || !isPublicHeaderHref(href) ||
              typeof labelId !== "string" || !labelId.trim() ||
              typeof labelEn !== "string" || !labelEn.trim() || links.has(href)) continue;
          links.set(href, {
            href, labelId: labelId.trim(), labelEn: labelEn.trim(),
            ...(typeof badge === "string" && badge.trim() ? { badge: badge.trim() } : {}),
          });
        }
        return [...links.values()];
      }
      return DEFAULT_HEADER_MENU;
    } catch {
      return DEFAULT_HEADER_MENU;
    }
  },
  ["header-menu"],
  { tags: ["settings", "menus"], revalidate: 300 }
);

export const getPricingRulesConfig = unstable_cache(
  async (): Promise<PricingRulesConfig> => {
    try {
      const [rules, settings] = await Promise.all([
        prisma.pricingRule.findMany({ where: { active: true, deletedAt: null } }),
        getSiteSettings(),
      ]);

      const config: PricingRulesConfig = structuredClone(DEFAULT_PRICING_RULES);
      config.tax.vatPercent = settings.pricing.vatPercent;
      config.tax.disclaimerText = settings.pricing.disclaimerText;
      config.creditConversion.baselineClassPrice = settings.pricing.baselineClassPrice;

      for (const rule of rules) {
        const params = rule.paramsJson as Record<string, unknown>;
        if (rule.type === "MULTI_BATCH" && Array.isArray(params.tiers)) {
          config.multiBatch = {
            tiers: params.tiers as PricingRulesConfig["multiBatch"]["tiers"],
            partnershipThresholdClasses: Number(params.partnershipThresholdClasses ?? 12),
          };
        } else if (rule.type === "EXTRA_PARTICIPANT") {
          config.extraParticipant = {
            standardCapacity: Number(params.standardCapacity ?? 30),
            extraPercentOfPublic: Number(params.extraPercentOfPublic ?? 0.6),
          };
        } else if (rule.type === "TAX") {
          config.tax = {
            vatPercent: Number(params.vatPercent ?? settings.pricing.vatPercent),
            includeVatByDefault: Boolean(params.includeVatByDefault ?? false),
            disclaimerText: String(params.disclaimerText ?? settings.pricing.disclaimerText),
          };
        } else if (rule.type === "CREDIT_CONVERSION" && params.tierCredits) {
          config.creditConversion = {
            baselineClassPrice: Number(
              params.baselineClassPrice ?? settings.pricing.baselineClassPrice
            ),
            tierCredits: params.tierCredits as Record<string, number>,
          };
        }
      }
      return config;
    } catch (error) {
      if (process.env.NODE_ENV === "production") throw error;
      return DEFAULT_PRICING_RULES;
    }
  },
  ["pricing-rules"],
  { tags: ["pricing", "settings"], revalidate: 300 }
);

export function revalidateAllCatalogTags(profile: "max" | { expire: 0 } = "max") {
  for (const tag of ["catalog", "pricing", "settings", "menus", "pages"]) {
    revalidateTag(tag, profile);
  }
}
