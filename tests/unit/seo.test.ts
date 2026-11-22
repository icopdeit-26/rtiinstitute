import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/settings";
import {
  buildPageMetadata,
  buildRootMetadata,
  normalizePageTitle,
} from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildCourseJsonLd,
  buildFaqJsonLd,
  buildItemListJsonLd,
  buildOrganizationJsonLd,
  buildServiceJsonLd,
  buildWebSiteJsonLd,
  formatIsoCourseDuration,
  serializeJsonLd,
} from "@/lib/seo/structured-data";

describe("SEO Metadata & Structured Data Engine", () => {
  it("strips duplicate brand suffixes so title.template never renders double brand names", () => {
    expect(normalizePageTitle("15 Program Flagship 2027 — RTI Institute")).toBe("15 Program Flagship 2027");
    expect(normalizePageTitle("Kontak & Konsultasi | RTI Institute")).toBe("Kontak & Konsultasi");
    expect(normalizePageTitle("Harga & Paket 2027")).toBe("Harga & Paket 2027");
  });

  it("builds complete page metadata with canonical, OpenGraph, Twitter card, and optional noIndex", () => {
    const meta = buildPageMetadata({
      title: "Katalog Program 2027 — RTI Institute",
      description: "306 program pelatihan perbankan & LJK.",
      canonicalPath: "/program",
      ogImagePath: "/program/grc-01/opengraph-image",
    });

    expect(meta.title).toBe("Katalog Program 2027");
    expect(meta.alternates?.canonical).toBe("/program");
    expect(meta.openGraph?.title).toBe("Katalog Program 2027 | RTI Institute");
    expect(meta.openGraph?.url).toBe("/program");
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Katalog Program 2027 | RTI Institute",
      images: ["/program/grc-01/opengraph-image"],
    });
    expect(meta.robots).toBeUndefined();

    const filtered = buildPageMetadata({
      title: "Katalog Program 2027",
      description: "Filtered view.",
      canonicalPath: "/program",
      noIndex: true,
    });
    expect(filtered.robots).toMatchObject({ index: false, follow: true });

    const routeOg = buildPageMetadata({
      title: "GRC-01 Tata Kelola Bank",
      description: "Detail program.",
      canonicalPath: "/program/grc-01",
      useRouteOgImage: true,
    });
    expect(routeOg.openGraph).not.toHaveProperty("images");
    expect(routeOg.twitter).not.toHaveProperty("images");
  });

  it("respects RTI_PUBLIC_INDEXING gate in buildRootMetadata", () => {
    const prevIndexing = process.env.RTI_PUBLIC_INDEXING;
    const prevOrigin = process.env.NEXT_PUBLIC_SITE_URL;
    try {
      process.env.RTI_PUBLIC_INDEXING = "0";
      process.env.NEXT_PUBLIC_SITE_URL = "https://rtiinstitute.id";
      const staged = buildRootMetadata(DEFAULT_SITE_SETTINGS);
      expect(staged.robots).toMatchObject({ index: false, follow: false });

      process.env.RTI_PUBLIC_INDEXING = "1";
      const live = buildRootMetadata(DEFAULT_SITE_SETTINGS);
      expect(live.robots).toMatchObject({
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      });
      expect(live.openGraph?.images).toBeTruthy();
      expect(live.twitter).toMatchObject({ card: "summary_large_image" });
    } finally {
      if (prevIndexing === undefined) delete process.env.RTI_PUBLIC_INDEXING;
      else process.env.RTI_PUBLIC_INDEXING = prevIndexing;
      if (prevOrigin === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = prevOrigin;
    }
  });

  it("emits rich EducationalOrganization and WebSite SearchAction schemas", () => {
    const org = buildOrganizationJsonLd(DEFAULT_SITE_SETTINGS, "https://rtiinstitute.id");
    expect(org["@type"]).toEqual(["Organization", "EducationalOrganization"]);
    expect(org.address).toMatchObject({
      "@type": "PostalAddress",
      addressCountry: "ID",
    });
    expect(org.email).toBe(DEFAULT_SITE_SETTINGS.contact.email);
    expect(org.knowsAbout.length).toBeGreaterThanOrEqual(8);

    const site = buildWebSiteJsonLd(DEFAULT_SITE_SETTINGS, "https://rtiinstitute.id");
    expect(site["@type"]).toBe("WebSite");
    expect(site.potentialAction).toMatchObject({
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: "https://rtiinstitute.id/program?q={search_term_string}",
      },
    });
  });

  it("builds Google-ready Course JSON-LD without leaking exact prices when gated", () => {
    const gated = buildCourseJsonLd({
      siteUrl: "https://rtiinstitute.id",
      code: "GRC-01",
      slug: "grc-01-tata-kelola-bank",
      title: "Tata Kelola Bank (GCG)",
      description: "Pelatihan GCG perbankan berbasis POJK.",
      providerName: "RTI Institute",
      level: "INTERMEDIATE",
      days: 2,
      formats: ["INHOUSE", "ONLINE"],
      targetAudience: "Divisi Kepatuhan & Direksi",
      teaches: ["GCG", "POJK 17/2026"],
      inhousePrice: 35_000_000,
      publicPrice: 4_250_000,
      exposePrice: false,
      inhouseRange: null,
    });

    expect(gated.timeRequired).toBe("P2D");
    expect(gated.hasCourseInstance).toHaveLength(2);
    expect(gated.offers).toHaveLength(1);
    expect(gated.offers[0]).not.toHaveProperty("price");
    expect(gated.offers[0]).not.toHaveProperty("lowPrice");

    const ranged = buildCourseJsonLd({
      siteUrl: "https://rtiinstitute.id",
      code: "GRC-01",
      slug: "grc-01-tata-kelola-bank",
      title: "Tata Kelola Bank (GCG)",
      description: "Pelatihan GCG perbankan berbasis POJK.",
      providerName: "RTI Institute",
      level: "INTERMEDIATE",
      days: 0.5,
      formats: ["INHOUSE"],
      inhousePrice: 35_000_000,
      publicPrice: 4_250_000,
      exposePrice: false,
      inhouseRange: { low: 31_500_000, high: 40_250_000 },
    });

    expect(ranged.timeRequired).toBe("PT4H");
    expect(ranged.offers[0]).toMatchObject({
      "@type": "AggregateOffer",
      lowPrice: 31_500_000,
      highPrice: 40_250_000,
      priceCurrency: "IDR",
    });
  });

  it("formats durations, breadcrumbs, FAQs, ItemList, Service, and safely escapes JSON-LD", () => {
    expect(formatIsoCourseDuration(0.5)).toBe("PT4H");
    expect(formatIsoCourseDuration(3)).toBe("P3D");

    const bc = buildBreadcrumbJsonLd("https://rtiinstitute.id", [
      { name: "Beranda", path: "/" },
      { name: "Harga", path: "/harga" },
    ]);
    expect(bc.itemListElement).toHaveLength(2);
    expect(bc.itemListElement[1].item).toBe("https://rtiinstitute.id/harga");

    const faq = buildFaqJsonLd([{ question: "Berapa peserta?", answer: "25–30 peserta." }]);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(1);

    const list = buildItemListJsonLd({
      siteUrl: "https://rtiinstitute.id",
      name: "15 Flagship",
      description: "Daftar program flagship",
      path: "/flagship",
      items: [{ name: "FLG-01", url: "/flagship/flg-01" }],
    });
    expect(list.mainEntity.itemListElement[0].url).toBe("https://rtiinstitute.id/flagship/flg-01");

    const svc = buildServiceJsonLd({
      siteUrl: "https://rtiinstitute.id",
      name: "In-House Training",
      description: "Pelatihan kustom perbankan",
      path: "/tna",
      serviceType: "Corporate Training",
      providerName: "RTI Institute",
      catalogItems: ["TNA", "RFQ"],
    });
    expect(svc.hasOfferCatalog?.itemListElement).toHaveLength(2);

    const serialized = serializeJsonLd({ danger: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("<");
    expect(serialized).toContain("\\u003c/script>");
  });
});
