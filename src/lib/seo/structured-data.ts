import type { SiteSettings } from "@/lib/cms/settings";

export function serializeJsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function buildOrganizationJsonLd(settings: SiteSettings) {
  const siteUrl = `https://${settings.brand.websiteDomain}`;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brand.name,
    legalName: settings.brand.legalName,
    url: siteUrl,
    slogan: settings.brand.tagline,
    description: settings.brand.brandPromise,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: `+${settings.contact.whatsappNumber}`,
        contactType: "sales",
        areaServed: "ID",
        availableLanguage: ["Indonesian", "English"],
      },
    ],
  };
}

export function buildCourseJsonLd(params: {
  siteUrl: string;
  code: string;
  slug: string;
  title: string;
  description: string;
  providerName: string;
  level: string;
  inhousePrice: number;
  publicPrice: number | null;
  exposePrice?: boolean;
  inhouseRange?: { low: number; high: number } | null;
}) {
  const offers: Record<string, unknown>[] = [];
  if (params.exposePrice) {
    if (params.inhouseRange) {
      offers.push({
        "@type": "AggregateOffer",
        name: "In-House Training (25-30 peserta)",
        priceCurrency: "IDR",
        lowPrice: params.inhouseRange.low,
        highPrice: params.inhouseRange.high,
        availability: "https://schema.org/InStock",
        url: `${params.siteUrl}/program/${params.slug}`,
      });
    } else {
      offers.push({
        "@type": "Offer",
        name: "In-House Training (25-30 peserta)",
        priceCurrency: "IDR",
        price: params.inhousePrice,
        availability: "https://schema.org/InStock",
        url: `${params.siteUrl}/program/${params.slug}`,
      });
    }

    if (params.publicPrice) {
      offers.push({
        "@type": "Offer",
        name: "Kelas Publik (per peserta)",
        priceCurrency: "IDR",
        price: params.publicPrice,
        availability: "https://schema.org/InStock",
        url: `${params.siteUrl}/program/${params.slug}`,
      });
    }
  } else {
    offers.push({
      "@type": "Offer",
      name: "Penawaran Institusi & Kelas Publik (Hubungi RTI Institute)",
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url: `${params.siteUrl}/program/${params.slug}`,
    });
  }

  return {
    "@context": "https://schema.org",
    "@type": "Course",
    courseCode: params.code,
    name: params.title,
    description: params.description,
    educationalLevel: params.level,
    provider: {
      "@type": "Organization",
      name: params.providerName,
      sameAs: params.siteUrl,
    },
    offers,
  };
}

export function buildBreadcrumbJsonLd(
  siteUrl: string,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}
