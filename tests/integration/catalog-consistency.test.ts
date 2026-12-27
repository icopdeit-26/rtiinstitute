import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import * as XLSX from "xlsx";
import { afterAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { calculatePricing, DEFAULT_PRICING_RULES } from "@/lib/pricing/engine";
import { mapProgramToCardDTO, queryPrograms, publishProgramCard } from "@/lib/catalog/queries";
import { CATALOG_DOWNLOADS_2027 } from "@/data/catalog-reference-2027";
import { CATALOG_IMPORT_TEMPLATE, MAIN_CATALOG_DOCUMENT, MAIN_CATALOG_DOWNLOAD_NAME, PRICING_DOCUMENTS, isPricingDocument } from "@/lib/catalog/documents";
import {
  ANNUAL_REGULATORY_CALENDAR_12M,
  ANNUAL_TRAINING_MATRIX,
  BI_REGULATORY_TRAINING_SUMMARY,
  FIVE_PRIORITY_ANNUAL_PROGRAMS,
  REGULATORY_SUPPORTING_THEMES,
} from "@/lib/catalog/mandatory-training";
import { importCatalogWorkbook } from "../../prisma/importers/catalog-excel-importer";

const prisma = new PrismaClient();

it("filters curated training requirements before pagination and exposes the public badge", async () => {
  const [annual, supporting, searched, combined, bi, biSearch, biKksSearch] = await Promise.all([
    queryPrograms({ mandatory: "annual" }),
    queryPrograms({ mandatory: "supporting" }),
    queryPrograms({ q: "mandatory training" }),
    queryPrograms({ mandatory: "annual", q: "anti-fraud" }),
    queryPrograms({ mandatory: "bi" }),
    queryPrograms({ mandatory: "bi", q: "sertifikasi tresuri" }),
    queryPrograms({ mandatory: "bi", q: "PADG 24/2024" }),
  ]);

  expect(annual.total).toBe(8);
  expect(annual.items.map((program) => program.code).sort()).toEqual([
    "GRC-C08",
    "GRC-C18",
    "GRC-C19",
    "GRC-C20",
    "GRC-C22",
    "GRC-C23",
    "GRC-R24",
    "GRC-R25",
  ]);
  expect(supporting.items.map((program) => program.code).sort()).toEqual([
    "DTC-17",
    "DTC-28",
    "DTC-29",
    "DTC-30",
    "GRC-C12",
    "GRC-C21",
    "OPX-13",
    "OPX-24",
  ]);
  expect(searched.items.map((program) => program.code)).toEqual(
    expect.arrayContaining(["GRC-C08", "GRC-C18", "GRC-C19", "GRC-R24"])
  );
  expect(combined.total).toBe(0);
  expect(bi.items.map((program) => program.code).sort()).toEqual([
    "DTC-17",
    "DTC-28",
    "DTC-29",
    "DTC-30",
    "GRC-C08",
    "GRC-C19",
    "GRC-C20",
    "OPX-23",
    "OPX-24",
    "TFB-05",
  ]);
  expect(biSearch.items.map((program) => program.code)).toEqual(["TFB-05"]);
  expect(biKksSearch.items.map((program) => program.code).sort()).toEqual([
    "DTC-17",
    "DTC-28",
    "DTC-29",
    "DTC-30",
  ]);

  const grcC08 = annual.items.find((program) => program.code === "GRC-C08");
  const grcC18 = annual.items.find((program) => program.code === "GRC-C18");
  const dtc17 = supporting.items.find((program) => program.code === "DTC-17");
  expect(grcC08).toBeDefined();
  expect(grcC18).toBeDefined();
  expect(dtc17).toBeDefined();

  const publishedC08 = publishProgramCard(grcC08!, "locked", {
    visibilityMode: "REQUEST_ONLY",
    rangeLowPercent: 10,
    rangeHighPercent: 15,
  });
  const publishedC18 = publishProgramCard(grcC18!, "locked", {
    visibilityMode: "REQUEST_ONLY",
    rangeLowPercent: 10,
    rangeHighPercent: 15,
  });
  const publishedDtc17 = publishProgramCard(dtc17!, "locked", {
    visibilityMode: "REQUEST_ONLY",
    rangeLowPercent: 10,
    rangeHighPercent: 15,
  });

  expect(publishedC08.trainingRequirement).toBe("annual");
  expect(publishedC08.trainingRequirementLabel).toBe("Wajib Tahunan");
  expect(publishedC18.trainingRequirement).toBe("annual");
  expect(publishedC18.trainingRequirementLabel).toBe("Wajib Tahunan — Unit Pelindungan Konsumen");
  expect(publishedDtc17.trainingRequirement).toBe("supporting");
  expect(publishedDtc17.trainingRequirementLabel).toBe("Mendukung Program Tahunan");

  const referencedCodes = Array.from(
    new Set([
      ...ANNUAL_TRAINING_MATRIX.flatMap((row) => [
        ...row.programCodes,
        ...(row.relatedCodes ?? []),
        ...(row.complementaryCode ? [row.complementaryCode] : []),
      ]),
      ...BI_REGULATORY_TRAINING_SUMMARY.flatMap((row) => row.programCodes),
      ...REGULATORY_SUPPORTING_THEMES.flatMap((row) => row.programCodes),
      ...ANNUAL_REGULATORY_CALENDAR_12M.flatMap((row) => row.programCodes),
      ...FIVE_PRIORITY_ANNUAL_PROGRAMS.flatMap((row) => row.programCodes),
    ])
  );
  const matched = await prisma.program.findMany({
    where: { code: { in: referencedCodes }, status: "PUBLISHED", deletedAt: null },
    select: { code: true },
  });
  expect(matched.map((p) => p.code).sort()).toEqual(referencedCodes.sort());
});

const EXPECTED_ACADEMY_COUNTS: Record<string, number> = {
  SBG: 44,
  GRC: 48,
  DTC: 30,
  LHP: 27,
  TFB: 26,
  IAC: 24,
  CXS: 23,
  OPX: 24,
  CSD: 21,
  SBC: 18,
  RDG: 18,
  ISB: 15,
};

const EXPECTED_FLAGSHIP_PRICES: Record<string, number> = {
  "FLG-01": 62_500_000,
  "FLG-02": 62_500_000,
  "FLG-03": 62_500_000,
  "FLG-04": 35_000_000,
  "FLG-05": 110_000_000,
  "FLG-06": 62_500_000,
  "FLG-07": 62_500_000,
  "FLG-08": 62_500_000,
  "FLG-09": 62_500_000,
  "FLG-10": 47_500_000,
  "FLG-11": 46_500_000,
  "FLG-12": 35_000_000,
  "FLG-13": 46_500_000,
  "FLG-14": 62_500_000,
  "FLG-15": 152_000_000,
};

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Catalog 2027 Database Integrity & 318-Program Pricing Consistency", () => {
  it("contains exactly 12 academies summing to 318 programs including mandatory annual & regulatory themes", async () => {
    const academies = await prisma.academy.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      include: { _count: { select: { programs: { where: { status: "PUBLISHED", deletedAt: null } } } } },
    });

    expect(academies.length).toBe(12);
    let total = 0;
    for (const ac of academies) {
      expect(ac._count.programs).toBe(EXPECTED_ACADEMY_COUNTS[ac.code]);
      total += ac._count.programs;
    }
    expect(total).toBe(318);
  });

  it("contains all 15 flagships with exact Option A prices from Section 11", async () => {
    const flagships = await prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { code: "asc" },
    });
    expect(flagships.length).toBe(15);
    for (const flg of flagships) {
      expect(Number(flg.basePrice)).toBe(EXPECTED_FLAGSHIP_PRICES[flg.code]);
    }
  });

  it("verifies price consistency across all 318 programs between Card DTO and pricing.calculate()", async () => {
    const programs = await prisma.program.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      include: {
        academy: { select: { code: true, slug: true, nameId: true, shortName: true, colorHex: true } },
        cluster: { select: { key: true, nameId: true } },
        priceTier: {
          select: { key: true, tierName: true, days: true, inhousePrice: true, publicPrice: true },
        },
        segments: { include: { segment: { select: { slug: true, nameId: true } } } },
        regulations: { include: { regulation: { select: { code: true, title: true } } } },
      },
    });

    expect(programs.length).toBe(318);

    for (const p of programs) {
      const card = mapProgramToCardDTO(p);
      const calc = calculatePricing(
        [
          {
            refType: "program",
            refId: p.id,
            code: p.code,
            title: p.titleId,
            tierKey: p.priceTierKey,
            tier: {
              key: p.priceTier.key,
              tierName: p.priceTier.tierName,
              days: Number(p.priceTier.days),
              inhousePrice: Number(p.priceTier.inhousePrice),
              publicPrice: p.priceTier.publicPrice ? Number(p.priceTier.publicPrice) : null,
            },
            priceOverrideInhouse: p.priceOverrideInhouse ? Number(p.priceOverrideInhouse) : null,
            priceOverridePublic: p.priceOverridePublic ? Number(p.priceOverridePublic) : null,
            format: "INHOUSE",
            participants: 25,
            batches: 1,
          },
        ],
        DEFAULT_PRICING_RULES
      );

      expect(card.inhousePrice).toBe(calc.grandTotal);
      expect(card.inhousePrice).toBeGreaterThan(0);
    }
  });

  it("enforces zero fictitious unverified testimonials or client logos", async () => {
    const unverifiedPublic = await prisma.verifiedSocialProof.findMany({
      where: {
        type: { in: ["TESTIMONIAL", "CLIENT_LOGO"] },
      },
    });
    expect(unverifiedPublic.length).toBe(0);
  });

  it("runs Excel Importer dry-run idempotently and reports malformed rows clearly", async () => {
    const wb = XLSX.utils.book_new();
    const sheetData = [
      {
        Code: "SBG-01",
        "Academy Code": "SBG",
        Title: "Fundamental Banking Sales & Product Knowledge",
        Level: "BASIC",
        Days: 1,
        "Price Tier": "B1",
      },
      {
        Code: "BAD-01",
        "Academy Code": "INVALID_AC",
        Title: "Invalid Program Row",
        Level: "SUPER",
        Days: -1,
        "Price Tier": "UNKNOWN",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(wb, ws, "Master Program");
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    const report1 = await importCatalogWorkbook(prisma, buffer, "test.xlsx", { dryRun: true });
    const report2 = await importCatalogWorkbook(prisma, buffer, "test.xlsx", { dryRun: true });

    expect(report1.counts.programsUpserted).toBe(1);
    expect(report1.errors.length).toBe(1);
    expect(report1.errors[0].row).toBe(3);
    expect(report2.counts).toEqual(report1.counts);
  });

  it("accommodates all official 2027 source documents, regulations, pathways, bundles, and Collateral Valuation kit", async () => {
    const [regCount, pathwayCount, hotTopicCount, bundleCount, sbgL13] = await Promise.all([
      prisma.regulation.count({ where: { deletedAt: null } }),
      prisma.pathway.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.hotTopic.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.consultBundle.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.program.findUnique({
        where: { code: "SBG-L13" },
        include: { trainingAssets: { where: { deletedAt: null } } },
      }),
    ]);

    expect(regCount).toBe(35);
    expect(pathwayCount).toBe(15);
    expect(hotTopicCount).toBe(8);
    expect(bundleCount).toBe(9);
    expect(sbgL13).not.toBeNull();
    expect(Array.isArray(sbgL13?.syllabusJson)).toBe(true);
    expect((sbgL13?.syllabusJson as unknown[]).length).toBe(8);
    expect(sbgL13?.trainingAssets.some((a) => a.fileName === "Bank_Kalteng_Collateral_Valuation_Masterclass.pptx")).toBe(true);

    // The Collateral Valuation kit is asserted above through its registered asset row; its
    // bytes live in TrainingAssetBinary, so no file on disk is asserted here.
  });

  it("serves the supplied December 2026 general catalog on the existing gated link", () => {
    const doc = CATALOG_DOWNLOADS_2027.find((item) => item.id === "doc-01");
    expect(doc?.fileUrl).toBe(`/downloads/${MAIN_CATALOG_DOCUMENT}`);
    expect(doc?.sizeLabel).toBe("3,6 MB");
    expect(doc?.description).toContain("318 program");
    expect(doc?.description).toContain("48 halaman");
    expect(MAIN_CATALOG_DOWNLOAD_NAME).toBe("Katalog_Banking_LD_2027_Edisi_Umum_Desember_2026.pdf");
    expect(isPricingDocument(MAIN_CATALOG_DOCUMENT)).toBe(true);
    const bytes = fs.readFileSync(path.join(process.cwd(), "storage", "catalog-price-documents", MAIN_CATALOG_DOCUMENT));
    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    expect(bytes.length).toBe(3612599);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe("7ba491f800acd9bbb0357ab2c5d5b09fff5677e5b5e9cb558126f3664b51e6b9");
    expect(fs.existsSync(path.join(process.cwd(), "public", "downloads", MAIN_CATALOG_DOCUMENT))).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), "public", "downloads", MAIN_CATALOG_DOWNLOAD_NAME))).toBe(false);
  });

  it("stores every official 2027 document on the disk path its route serves it from", () => {
    const gatedRoot = path.join(process.cwd(), "storage", "catalog-price-documents");
    const publicRoot = path.join(process.cwd(), "public", "downloads");

    for (const doc of CATALOG_DOWNLOADS_2027) {
      // /dokumen always links through /downloads/<filename>: static files resolve from
      // public/downloads, gated ones fall through to the authorized route handler.
      expect(doc.fileUrl, `Unexpected download path: ${doc.fileUrl}`).toMatch(/^\/downloads\/[^/]+$/);
      const filename = doc.fileUrl.slice("/downloads/".length);
      const root = isPricingDocument(filename) ? gatedRoot : publicRoot;
      expect(fs.existsSync(path.join(root, filename)), `Missing download: ${doc.fileUrl} (expected in ${root})`).toBe(true);
    }

    // The gated allowlist must not name a document the route cannot serve, and the admin
    // import template ships beside them.
    for (const filename of [...PRICING_DOCUMENTS, CATALOG_IMPORT_TEMPLATE]) {
      expect(fs.existsSync(path.join(gatedRoot, filename)), `Missing gated document: ${filename}`).toBe(true);
    }
    expect(fs.existsSync(path.join(publicRoot, CATALOG_IMPORT_TEMPLATE)), "Import template must not be publicly served").toBe(false);
  });
});
