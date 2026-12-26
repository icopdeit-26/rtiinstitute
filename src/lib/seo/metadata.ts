import type { Metadata } from "next";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/lib/cms/settings";
import { canIndexPublicSite, getPublicSiteOrigin } from "@/lib/seo/publication";

export const DEFAULT_SEO_KEYWORDS = [
  "pelatihan perbankan",
  "training perbankan indonesia",
  "in-house training bank",
  "pelatihan SDM perbankan",
  "pelatihan GRC perbankan",
  "training manajemen risiko bank",
  "pelatihan POJK 17 2026 RBB",
  "training ICOFR perbankan",
  "pelatihan CRMS OJK",
  "training cybersecurity perbankan",
  "pelatihan UU PDP bank",
  "training AI perbankan",
  "annual learning partnership bank",
  "konsultan pelatihan perbankan Jakarta",
  "RTI Institute",
  "RTIInstitute",
  "RTI Institute Indonesia",
  "training lembaga jasa keuangan",
  "training multifinance",
  "training asuransi",
  "training BPR BPRS",
  "training dana pensiun",
];

export function resolveSiteUrl(settings?: Pick<SiteSettings, "brand">): string {
  const envOrigin = getPublicSiteOrigin();
  if (envOrigin) return envOrigin.origin;
  const domain = settings?.brand.websiteDomain || DEFAULT_SITE_SETTINGS.brand.websiteDomain;
  return `https://${domain}`;
}

export function buildRobotsDirective(indexed: boolean, follow = true): Metadata["robots"] {
  return {
    index: indexed,
    follow: indexed ? true : follow,
    googleBot: {
      index: indexed,
      follow: indexed ? true : follow,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}

export function normalizePageTitle(rawTitle: string, brandName = DEFAULT_SITE_SETTINGS.brand.name): string {
  const escaped = brandName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return rawTitle
    .replace(new RegExp(`\\s*[—–|-]\\s*${escaped}\\s*$`, "i"), "")
    .trim();
}

/** Mesin pencari memotong judul dan deskripsi yang lebih panjang dari kira-kira batas ini. */
export const TITLE_LIMIT = 65;
export const DESCRIPTION_LIMIT = 165;

/** Pilih judul pertama yang muat; kandidat disusun dari yang paling lengkap. */
export function pickTitle(candidates: string[], limit = TITLE_LIMIT): string {
  return candidates.find((candidate) => candidate.length <= limit) ?? candidates[candidates.length - 1];
}

/** Potong deskripsi di akhir kalimat bila memungkinkan, selain itu di batas kata. */
export function fitDescription(text: string, limit = DESCRIPTION_LIMIT): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  // "No. 27" bukan akhir kalimat.
  const sentences = clean.slice(0, limit + 1).match(/^.*(?<!\bNo)[.!?](?=\s)/)?.[0];
  if (sentences && sentences.length >= limit * 0.55) return sentences;
  const cut = clean.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:·(–—-]+$/, "")}…`;
}

export function buildPageMetadata(options: {
  title: string;
  description: string;
  canonicalPath: string;
  keywords?: string[];
  ogImagePath?: string;
  ogImageAlt?: string;
  useRouteOgImage?: boolean;
  noIndex?: boolean;
  type?: "website" | "article";
  brandName?: string;
}): Metadata {
  const brandName = options.brandName ?? DEFAULT_SITE_SETTINGS.brand.name;
  const cleanTitle = normalizePageTitle(options.title, brandName);
  const fullTitle = `${cleanTitle} | ${brandName}`;
  const description = fitDescription(options.description);
  const ogImage = options.ogImagePath ?? "/opengraph-image";
  const ogImageAlt = options.ogImageAlt ?? `${cleanTitle} — ${brandName}`;
  const explicitImages = options.useRouteOgImage
    ? undefined
    : [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogImageAlt,
        },
      ];

  return {
    // Nama situs sudah tampil terpisah di hasil pencarian, jadi dilepas bila judul menjadi terlalu panjang.
    title: fullTitle.length > TITLE_LIMIT ? { absolute: cleanTitle } : cleanTitle,
    description,
    keywords: options.keywords ? [...options.keywords, brandName] : undefined,
    alternates: {
      canonical: options.canonicalPath,
    },
    ...(options.noIndex ? { robots: buildRobotsDirective(false, true) } : {}),
    openGraph: {
      type: options.type ?? "website",
      locale: "id_ID",
      alternateLocale: ["en_US"],
      siteName: brandName,
      url: options.canonicalPath,
      title: fullTitle,
      description,
      ...(explicitImages ? { images: explicitImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(options.useRouteOgImage ? {} : { images: [ogImage] }),
    },
  };
}

export function buildRootMetadata(settings: SiteSettings): Metadata {
  const indexed = canIndexPublicSite(settings);
  const siteUrl = resolveSiteUrl(settings);
  const defaultTitle = `${settings.brand.name} | Training Perbankan & In-House Training`;
  const defaultDescription =
    "Mitra strategis pelatihan in-house, kelas publik, sertifikasi, dan Annual Learning Partnership untuk bank & LJK Indonesia. Academy spesialis, program berbasis regulasi OJK & BI, dan konsultasi kebutuhan pelatihan.";

  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

  return {
    metadataBase: new URL(siteUrl),
    applicationName: settings.brand.name,
    authors: [{ name: settings.brand.legalName, url: siteUrl }],
    creator: settings.brand.name,
    publisher: settings.brand.legalName,
    category: "Business & Financial Services Education",
    keywords: DEFAULT_SEO_KEYWORDS,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    robots: buildRobotsDirective(indexed, indexed),
    ...(googleVerification || bingVerification
      ? {
          verification: {
            ...(googleVerification ? { google: googleVerification } : {}),
            ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
          },
        }
      : {}),
    title: {
      default: defaultTitle,
      template: `%s | ${settings.brand.name}`,
    },
    description: defaultDescription,
    openGraph: {
      type: "website",
      locale: "id_ID",
      alternateLocale: ["en_US"],
      siteName: settings.brand.name,
      url: "/",
      title: defaultTitle,
      description: defaultDescription,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${settings.brand.name} — Katalog Pelatihan Perbankan & Jasa Keuangan 2027`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: defaultDescription,
      images: ["/opengraph-image"],
    },
  };
}
