import type { SiteSettings } from "@/lib/cms/settings";

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

export interface ItemListSchemaEntry {
  name: string;
  url: string;
  description?: string;
}

export function serializeJsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function formatIsoCourseDuration(days: number): string {
  if (!Number.isFinite(days) || days <= 0) return "P1D";
  if (days < 1) {
    const hours = Math.max(1, Math.round(days * 8));
    return `PT${hours}H`;
  }
  const rounded = Math.round(days);
  return `P${rounded}D`;
}

export function buildOrganizationJsonLd(settings: SiteSettings, explicitSiteUrl?: string) {
  const siteUrl = explicitSiteUrl ?? `https://${settings.brand.websiteDomain}`;
  const logoUrl = `${siteUrl}${settings.brand.logoUrl || "/brand/rti-emblem.png"}`;
  const ogImageUrl = `${siteUrl}/opengraph-image`;

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "EducationalOrganization"],
    "@id": `${siteUrl}/#organization`,
    name: settings.brand.name,
    alternateName: ["RTIInstitute", "RTI Institute Indonesia"],
    legalName: settings.brand.legalName,
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: logoUrl,
    },
    image: ogImageUrl,
    slogan: settings.brand.tagline,
    description: `${settings.brand.positioning}. ${settings.brand.brandPromise}`,
    email: settings.contact.email,
    telephone: `+${settings.contact.whatsappNumber}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.contact.address,
      addressLocality: "Jakarta Selatan",
      addressRegion: "DKI Jakarta",
      addressCountry: "ID",
    },
    areaServed: {
      "@type": "Country",
      name: "Indonesia",
    },
    knowsAbout: [
      "Banking & Financial Services Training",
      "Governance, Risk & Compliance (GRC)",
      "OJK & Bank Indonesia Regulatory Alignment",
      "POJK 17/2026 Rencana Bisnis Bank (RBB)",
      "Climate Risk Management & Scenario Analysis (CRMS)",
      "Internal Control Over Financial Reporting (ICOFR)",
      "Digital Banking, AI Governance & Cybersecurity",
      "Personal Data Protection (UU No. 27/2022)",
      "Islamic & Sharia Banking",
      "Banking Sales, Credit & Treasury Management",
      "Leadership & Human Capital Development",
      "Annual Learning Partnership & Training Needs Analysis (TNA)",
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: `+${settings.contact.whatsappNumber}`,
        email: settings.contact.email,
        contactType: "sales",
        areaServed: "ID",
        availableLanguage: ["Indonesian", "English"],
      },
      {
        "@type": "ContactPoint",
        email: settings.contact.dpoEmail,
        contactType: "customer support",
        areaServed: "ID",
        availableLanguage: ["Indonesian", "English"],
      },
    ],
  };
}

export function buildWebSiteJsonLd(settings: SiteSettings, explicitSiteUrl?: string) {
  const siteUrl = explicitSiteUrl ?? `https://${settings.brand.websiteDomain}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: settings.brand.name,
    alternateName: ["RTIInstitute", "RTIInstitute.id"],
    description: `${settings.brand.tagline} — Katalog pelatihan perbankan dan lembaga jasa keuangan Indonesia.`,
    inLanguage: ["id-ID", "en-US"],
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/program?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildCourseJsonLd(params: {
  siteUrl: string;
  code: string;
  slug: string;
  pathPrefix?: "/program" | "/flagship";
  title: string;
  description: string;
  providerName: string;
  level: string;
  days?: number;
  formats?: string[];
  languages?: string[];
  targetAudience?: string;
  teaches?: string[];
  about?: string[];
  imageUrl?: string;
  inhousePrice: number;
  publicPrice: number | null;
  exposePrice?: boolean;
  inhouseRange?: { low: number; high: number } | null;
}) {
  const prefix = params.pathPrefix ?? "/program";
  const courseUrl = `${params.siteUrl}${prefix}/${params.slug}`;
  const offers: Record<string, unknown>[] = [];

  if (params.exposePrice) {
    offers.push({
      "@type": "Offer",
      name: "In-House Training (25–30 peserta)",
      priceCurrency: "IDR",
      price: params.inhousePrice,
      availability: "https://schema.org/InStock",
      url: courseUrl,
    });
    if (params.publicPrice) {
      offers.push({
        "@type": "Offer",
        name: "Kelas Publik (per peserta)",
        priceCurrency: "IDR",
        price: params.publicPrice,
        availability: "https://schema.org/InStock",
        url: courseUrl,
      });
    }
  } else if (params.inhouseRange) {
    offers.push({
      "@type": "AggregateOffer",
      name: "Estimasi In-House Training (25–30 peserta)",
      priceCurrency: "IDR",
      lowPrice: params.inhouseRange.low,
      highPrice: params.inhouseRange.high,
      offerCount: params.publicPrice ? 2 : 1,
      availability: "https://schema.org/InStock",
      url: courseUrl,
    });
  } else {
    offers.push({
      "@type": "Offer",
      name: "Penawaran Institusi & Kelas Publik (Hubungi RTI Institute)",
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url: courseUrl,
    });
  }

  const formats = params.formats?.length ? params.formats : ["INHOUSE"];
  const instances: Record<string, unknown>[] = [];
  if (formats.includes("INHOUSE") || formats.includes("PUBLIC")) {
    instances.push({
      "@type": "CourseInstance",
      courseMode: "Onsite",
      courseWorkload: formatIsoCourseDuration(params.days ?? 2),
      location: {
        "@type": "Place",
        name: "Jakarta & Seluruh Indonesia (In-House / On-Site)",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Jakarta",
          addressCountry: "ID",
        },
      },
    });
  }
  if (formats.includes("ONLINE") || formats.includes("HYBRID")) {
    instances.push({
      "@type": "CourseInstance",
      courseMode: formats.includes("HYBRID") ? "Blended" : "Online",
      courseWorkload: formatIsoCourseDuration(params.days ?? 2),
    });
  }

  const inLanguage = (params.languages?.length ? params.languages : ["ID"]).map((lang) =>
    lang.toUpperCase() === "EN" ? "en" : "id"
  );

  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${courseUrl}#course`,
    url: courseUrl,
    courseCode: params.code,
    name: params.title,
    description: params.description,
    educationalLevel: params.level,
    inLanguage,
    ...(params.days ? { timeRequired: formatIsoCourseDuration(params.days) } : {}),
    ...(params.imageUrl ? { image: params.imageUrl } : {}),
    ...(params.targetAudience
      ? {
          audience: {
            "@type": "EducationalAudience",
            educationalRole: params.targetAudience,
          },
        }
      : {}),
    ...(params.teaches?.length ? { teaches: params.teaches.slice(0, 12) } : {}),
    ...(params.about?.length ? { about: params.about.slice(0, 8) } : {}),
    provider: {
      "@type": "Organization",
      "@id": `${params.siteUrl}/#organization`,
      name: params.providerName,
      sameAs: params.siteUrl,
    },
    hasCourseInstance: instances,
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

export function buildFaqJsonLd(faqs: FaqSchemaItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildItemListJsonLd(params: {
  siteUrl: string;
  name: string;
  description: string;
  path: string;
  items: ItemListSchemaEntry[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: params.name,
    description: params.description,
    url: `${params.siteUrl}${params.path}`,
    isPartOf: { "@id": `${params.siteUrl}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: params.items.length,
      itemListElement: params.items.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        url: item.url.startsWith("http") ? item.url : `${params.siteUrl}${item.url}`,
        ...(item.description ? { description: item.description } : {}),
      })),
    },
  };
}

export function buildServiceJsonLd(params: {
  siteUrl: string;
  name: string;
  description: string;
  path: string;
  serviceType: string;
  providerName: string;
  catalogItems?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: params.name,
    description: params.description,
    url: `${params.siteUrl}${params.path}`,
    serviceType: params.serviceType,
    areaServed: {
      "@type": "Country",
      name: "Indonesia",
    },
    provider: {
      "@type": "Organization",
      "@id": `${params.siteUrl}/#organization`,
      name: params.providerName,
    },
    ...(params.catalogItems?.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: params.name,
            itemListElement: params.catalogItems.map((name) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name,
              },
            })),
          },
        }
      : {}),
  };
}

export function buildContactPageJsonLd(settings: SiteSettings, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Kontak & Konsultasi — ${settings.brand.name}`,
    url: `${siteUrl}/kontak`,
    description: `Saluran resmi konsultasi pelatihan perbankan, TNA, dan permintaan penawaran ${settings.brand.name}.`,
    mainEntity: {
      "@id": `${siteUrl}/#organization`,
    },
  };
}

export function buildAboutPageJsonLd(settings: SiteSettings, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `Tentang ${settings.brand.name}`,
    url: `${siteUrl}/tentang`,
    description: `${settings.brand.name} (${settings.brand.legalName}) — ${settings.brand.positioning}.`,
    mainEntity: {
      "@id": `${siteUrl}/#organization`,
    },
  };
}

export function buildArticleJsonLd(params: {
  siteUrl: string;
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  section: string;
  authorName: string;
  publisherName: string;
  keywords?: string[];
}) {
  const url = `${params.siteUrl}/insight/${params.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    headline: params.title,
    description: params.description,
    articleSection: params.section,
    inLanguage: "id-ID",
    datePublished: params.publishedAt,
    dateModified: params.updatedAt,
    image: `${params.siteUrl}/opengraph-image`,
    author: {
      "@type": "Organization",
      name: params.authorName,
      url: params.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${params.siteUrl}/#organization`,
      name: params.publisherName,
      logo: {
        "@type": "ImageObject",
        url: `${params.siteUrl}/brand/rti-emblem.png`,
      },
    },
    ...(params.keywords?.length ? { keywords: params.keywords.join(", ") } : {}),
  };
}
