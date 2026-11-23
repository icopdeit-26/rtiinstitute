import {
  Prisma,
  PrismaClient,
  RoleCode,
  type CompetencyLevel,
  type DeliveryFormat,
  type RegulationCategory,
} from "@prisma/client";
import masterData from "./data/master-catalog-2027.json";
import { SEED_SEGMENTS } from "./catalog-data";
import {
  COLLATERAL_VALUATION_CHECKLIST,
  COLLATERAL_VALUATION_SYLLABUS,
} from "../src/data/catalog-reference-2027";
import { DEFAULT_HEADER_MENU, DEFAULT_SITE_SETTINGS } from "../src/lib/cms/settings";
import { DEFAULT_PRICING_RULES } from "../src/lib/pricing/engine";
import { ROLE_PERMISSIONS } from "../src/lib/auth/rbac";
import { slugify } from "../src/lib/utils";
import { getDatabaseUrl, isLocalDatabase } from "../src/lib/config/runtime-environment";

const prisma = new PrismaClient();
type SeedDatabase = Prisma.TransactionClient;
class SeedInputError extends Error {}

const ROLE_DESCRIPTIONS: Record<RoleCode, { name: string; description: string }> = {
  SUPER_ADMIN: {
    name: "Super Admin",
    description: "Akses penuh seluruh modul, pengguna, tema, parameter global, integrasi, dan audit log.",
  },
  CONTENT_EDITOR: {
    name: "Content Editor",
    description: "Kelola halaman, program, academy, flagship, segmen, dan media tanpa izin mengubah harga.",
  },
  PRICING_MANAGER: {
    name: "Pricing Manager",
    description: "Kelola tier harga, aturan potongan, paket kemitraan, promo, dan override harga klien.",
  },
  SALES_AM: {
    name: "Sales / Account Manager",
    description: "Kelola lead, pipeline CRM, penawaran, proposal, inbox chat & WhatsApp, katalog klien.",
  },
  TRAINING_OPS: {
    name: "Training Ops",
    description: "Kelola jadwal kelas publik, kuota peserta, absensi, sertifikat, dan evaluasi kelas.",
  },
  CHATBOT_MANAGER: {
    name: "Chatbot Manager",
    description: "Kelola basis pengetahuan, FAQ, persona chatbot, aturan handoff, dan uji percakapan.",
  },
  VIEWER: {
    name: "Viewer / Management",
    description: "Akses baca dashboard eksekutif, katalog, harga, dan laporan.",
  },
};

const LEGACY_REDIRECTS: Array<{ entityType: string; oldPath: string; newPath: string }> = [
  { entityType: "HOT_TOPIC", oldPath: "/topik/rbb-pojk-17-2026", newPath: "/topik/regulatory-transformation-banking-resilience" },
  { entityType: "HOT_TOPIC", oldPath: "/topik/crms-climate-risk", newPath: "/topik/climate-risk-sustainable-finance" },
  { entityType: "HOT_TOPIC", oldPath: "/topik/icofr-internal-control", newPath: "/topik/regulatory-transformation-banking-resilience" },
  { entityType: "HOT_TOPIC", oldPath: "/topik/ai-governance-banking", newPath: "/topik/artificial-intelligence-digital-transformation" },
  { entityType: "HOT_TOPIC", oldPath: "/topik/cyber-resilience-ptibu", newPath: "/topik/cybersecurity-digital-fraud-consumer-trust" },
  { entityType: "HOT_TOPIC", oldPath: "/topik/apu-ppt-anti-fraud", newPath: "/topik/cybersecurity-digital-fraud-consumer-trust" },
  { entityType: "HOT_TOPIC", oldPath: "/topik/casa-margin-defense", newPath: "/topik/profitable-growth-balance-sheet-optimization" },
  { entityType: "HOT_TOPIC", oldPath: "/topik/future-leadership-culture", newPath: "/topik/future-workforce-human-capital-transformation" },
  { entityType: "PATHWAY", oldPath: "/pathway/relationship-manager-commercial", newPath: "/pathway/funding-professional" },
  { entityType: "PATHWAY", oldPath: "/pathway/branch-manager-leadership", newPath: "/pathway/leadership" },
  { entityType: "PATHWAY", oldPath: "/pathway/credit-analyst-underwriter", newPath: "/pathway/credit-professional" },
  { entityType: "PATHWAY", oldPath: "/pathway/enterprise-risk-officer", newPath: "/pathway/risk-management" },
  { entityType: "PATHWAY", oldPath: "/pathway/compliance-aml-specialist", newPath: "/pathway/compliance-aml" },
  { entityType: "PATHWAY", oldPath: "/pathway/internal-auditor-icofr", newPath: "/pathway/internal-audit" },
  { entityType: "PATHWAY", oldPath: "/pathway/treasury-alco-specialist", newPath: "/pathway/treasury-professional" },
  { entityType: "PATHWAY", oldPath: "/pathway/finance-controller-fpa", newPath: "/pathway/finance-accounting" },
  { entityType: "PATHWAY", oldPath: "/pathway/digital-banking-ai-practitioner", newPath: "/pathway/digital-data-ai" },
  { entityType: "PATHWAY", oldPath: "/pathway/cybersecurity-it-resilience", newPath: "/pathway/cybersecurity" },
  { entityType: "PATHWAY", oldPath: "/pathway/sustainable-finance-crms", newPath: "/pathway/sustainable-finance" },
  { entityType: "PATHWAY", oldPath: "/pathway/customer-experience-service-leader", newPath: "/pathway/customer-experience" },
  { entityType: "PATHWAY", oldPath: "/pathway/operations-process-excellence", newPath: "/pathway/operations-excellence" },
  { entityType: "PATHWAY", oldPath: "/pathway/strategic-planner-corporate-dev", newPath: "/pathway/government-banking" },
  { entityType: "PATHWAY", oldPath: "/pathway/sharia-banking-specialist", newPath: "/pathway/islamic-banking" },
];

function matchRegulationIds(
  text: string,
  regs: Array<{ id: string; code: string; title: string }>
): string[] {
  const lower = text.toLowerCase();
  const matched: string[] = [];
  const patterns: Array<[RegExp, string[]]> = [
    [/pojk\s*17\/2026|\brbb\b/i, ["pojk 17/2026"]],
    [/pojk\s*17\/2023|seojk\s*14\/2025|tata kelola bank/i, ["pojk 17/2023"]],
    [/pojk\s*12\/2024|anti.?fraud/i, ["pojk 12/2024"]],
    [/pojk\s*8\/2023|apu|ppt|pppspm/i, ["pojk 8/2023"]],
    [/pojk\s*22\/2023|pelindungan konsumen|market conduct/i, ["pojk 22/2023"]],
    [/pojk\s*24\/2025|dormant|pengelolaan rekening/i, ["pojk 24/2025"]],
    [/pojk\s*18\/2025|transparansi.*publikasi/i, ["pojk 18/2025"]],
    [/pojk\s*11\/2022|padk.*ti|ptibu/i, ["pojk 11/2022"]],
    [/seojk\s*29\/|ketahanan.*siber|maturitas siber/i, ["seojk 29/"]],
    [/pojk\s*51\/|rakb|keuangan berkelanjutan/i, ["pojk 51/"]],
    [/pojk\s*2\/2024|pojk\s*12\/2023|syariah|dsn/i, ["pojk 2/2024"]],
    [/uu\s*27\/2022|\bpdp\b|data pribadi/i, ["uu 27/2022"]],
    [/uu\s*1\/2022|hkpd|permendagri\s*79|kkpd/i, ["uu 1/2022"]],
    [/uu\s*4\/2023|uu\s*4\/2026|p2sk/i, ["uu 4/2023"]],
    [/rp3i/i, ["rp3i 2026-2030"]],
    [/roadmap.*bpd/i, ["roadmap penguatan bpd"]],
    [/\bcrms\b/i, ["panduan crms"]],
    [/tata kelola.*ai|kecerdasan artifisial/i, ["tata kelola kecerdasan artifisial"]],
    [/\btkbi\b|taksonomi/i, ["tkbi versi 3"]],
    [/\bbspi\b|qris|bi-fast|sistem pembayaran/i, ["blueprint sistem pembayaran"]],
    [/pspk|ifrs\s*s1|ifrs\s*s2/i, ["pspk 1 & pspk 2"]],
    [/psak\s*109|psak\s*71|\bckpn\b|\becl\b/i, ["psak 109"]],
    [/global internal audit|gias|\biia\b/i, ["global internal audit"]],
    [/basel|bcbs|irrbb|\blcr\b|\bnsfr\b/i, ["basel/bcbs"]],
    [/iso\s*31000|iso\s*27001|iso\s*22301|iso\s*42001|nist|coso|icofr/i, ["iso 31000"]],
    [/pcaf|ghg|ifc/i, ["pcaf"]],
  ];

  for (const [regex, titleNeedles] of patterns) {
    if (regex.test(lower)) {
      for (const reg of regs) {
        if (titleNeedles.some((n) => reg.title.toLowerCase().includes(n)) && !matched.includes(reg.id)) {
          matched.push(reg.id);
        }
      }
    }
  }
  return matched;
}

async function seedSettingsAndMenus(prisma: SeedDatabase) {
  const entries: Array<{ key: string; group: string; valueJson: object; description: string }> = [
    { key: "brand", group: "BRAND", valueJson: DEFAULT_SITE_SETTINGS.brand, description: "Identitas brand, tagline, dan bahasa default" },
    { key: "contact", group: "CONTACT", valueJson: DEFAULT_SITE_SETTINGS.contact, description: "Kontak resmi, nomor WhatsApp, jam kerja, dan DPO" },
    { key: "theme", group: "THEME", valueJson: DEFAULT_SITE_SETTINGS.theme, description: "Token warna dan tampilan antarmuka" },
    { key: "pricing", group: "PRICING", valueJson: DEFAULT_SITE_SETTINGS.pricing, description: "PPN, teks disclaimer, masa berlaku penawaran, ambang diskon" },
    { key: "pdp", group: "PDP", valueJson: DEFAULT_SITE_SETTINGS.pdp, description: "Parameter kepatuhan UU 27/2022 Pelindungan Data Pribadi" },
    { key: "promoBanner", group: "SYSTEM", valueJson: DEFAULT_SITE_SETTINGS.promoBanner, description: "Banner pengumuman terjadwal di atas navigasi" },
    { key: "system", group: "SYSTEM", valueJson: DEFAULT_SITE_SETTINGS.system, description: "SLA respons, maintenance mode, ambang handoff chatbot" },
  ];

  for (const entry of entries) {
    await prisma.setting.upsert({
      where: { key: entry.key },
      update: {},
      create: entry,
    });
  }

  await prisma.menu.upsert({
    where: { location: "HEADER" },
    update: {
      itemsJson: DEFAULT_HEADER_MENU as unknown as object,
    },
    create: {
      location: "HEADER",
      itemsJson: DEFAULT_HEADER_MENU as unknown as object,
    },
  });
}

async function seedRoles(prisma: SeedDatabase) {
  for (const code of Object.keys(ROLE_DESCRIPTIONS) as RoleCode[]) {
    await prisma.role.upsert({
      where: { code },
      update: {
        name: ROLE_DESCRIPTIONS[code].name,
        description: ROLE_DESCRIPTIONS[code].description,
        permissions: ROLE_PERMISSIONS[code],
      },
      create: {
        code,
        name: ROLE_DESCRIPTIONS[code].name,
        description: ROLE_DESCRIPTIONS[code].description,
        permissions: ROLE_PERMISSIONS[code],
      },
    });
  }
}

async function seedPricing(prisma: SeedDatabase) {
  for (const tier of masterData.priceTiers) {
    await prisma.priceTier.upsert({
      where: { key: tier.key },
      update: {
        level: tier.level as CompetencyLevel | null,
        days: tier.days,
        tierName: tier.tierName,
        format: tier.format as DeliveryFormat,
        inhousePrice: tier.inhousePrice,
        publicPrice: tier.publicPrice,
        rangeLow: tier.rangeLow,
        rangeHigh: tier.rangeHigh,
      },
      create: {
        key: tier.key,
        level: tier.level as CompetencyLevel | null,
        days: tier.days,
        tierName: tier.tierName,
        format: tier.format as DeliveryFormat,
        inhousePrice: tier.inhousePrice,
        publicPrice: tier.publicPrice,
        rangeLow: tier.rangeLow,
        rangeHigh: tier.rangeHigh,
      },
    });
  }

  const rules = [
    { key: "multi-batch-default", type: "MULTI_BATCH" as const, name: "Potongan Multi-Batch Standar", paramsJson: DEFAULT_PRICING_RULES.multiBatch },
    { key: "extra-participant-default", type: "EXTRA_PARTICIPANT" as const, name: "Peserta Tambahan > 30 Orang", paramsJson: DEFAULT_PRICING_RULES.extraParticipant },
    { key: "tax-ppn-default", type: "TAX" as const, name: "PPN & Disclaimer Harga", paramsJson: DEFAULT_PRICING_RULES.tax },
    { key: "credit-conversion-default", type: "CREDIT_CONVERSION" as const, name: "Konversi Learning Credit", paramsJson: DEFAULT_PRICING_RULES.creditConversion },
  ];

  for (const rule of rules) {
    await prisma.pricingRule.upsert({
      where: { key: rule.key },
      update: {
        paramsJson: rule.paramsJson as unknown as object,
      },
      create: {
        key: rule.key,
        type: rule.type,
        name: rule.name,
        paramsJson: rule.paramsJson as unknown as object,
      },
    });
  }

  for (const pkg of masterData.partnershipPackages) {
    await prisma.partnershipPackage.upsert({
      where: { slug: pkg.slug },
      update: {
        name: pkg.name,
        credits: pkg.credits,
        price: pkg.price,
        rangeLow: pkg.rangeLow,
        rangeHigh: pkg.rangeHigh,
        inclusions: pkg.inclusions,
        highlight: pkg.highlight,
        isCustom: pkg.isCustom,
        sortOrder: pkg.sortOrder,
      },
      create: pkg,
    });
  }

  // Replace ConsultBundles with official 9 bundles from Partnership sheet
  const officialBundleSlugs = masterData.consultBundles.map((b) => b.slug);
  await prisma.consultBundle.deleteMany({
    where: { slug: { notIn: officialBundleSlugs } },
  });
  for (const bundle of masterData.consultBundles) {
    await prisma.consultBundle.upsert({
      where: { slug: bundle.slug },
      update: {
        name: bundle.name,
        scope: bundle.scope,
        priceLabel: bundle.priceLabel,
        sortOrder: bundle.sortOrder,
      },
      create: bundle,
    });
  }
}

async function seedCatalog(prisma: SeedDatabase) {
  // 1. Regulations (30 official items from References sheet / Doc 11)
  const officialRegCodes = masterData.regulations.map((r) => r.code);
  await prisma.programRegulation.deleteMany({});
  await prisma.hotTopicRegulation.deleteMany({});
  await prisma.regulation.deleteMany({
    where: { code: { notIn: officialRegCodes } },
  });

  const allSavedRegs: Array<{ id: string; code: string; title: string }> = [];
  for (const reg of masterData.regulations) {
    const saved = await prisma.regulation.upsert({
      where: { code: reg.code },
      update: {
        title: reg.title,
        category: reg.category as RegulationCategory,
        regStatus: reg.regStatus,
        notes: reg.notes,
        lastVerifiedAt: new Date("2026-11-21T00:00:00Z"),
      },
      create: {
        code: reg.code,
        title: reg.title,
        category: reg.category as RegulationCategory,
        regStatus: reg.regStatus,
        notes: reg.notes,
        lastVerifiedAt: new Date("2026-11-21T00:00:00Z"),
      },
    });
    allSavedRegs.push({ id: saved.id, code: saved.code, title: saved.title });
  }

  // 2. Segments
  const segMap = new Map<string, string>();
  for (const seg of SEED_SEGMENTS) {
    const saved = await prisma.segment.upsert({
      where: { slug: seg.slug },
      update: {
        nameId: seg.nameId,
        nameEn: seg.nameEn,
        icon: seg.icon,
        summaryId: seg.summaryId,
        examplesText: seg.examplesText,
        dominantNeeds: seg.dominantNeeds,
        sortOrder: seg.sortOrder,
      },
      create: {
        slug: seg.slug,
        nameId: seg.nameId,
        nameEn: seg.nameEn,
        icon: seg.icon,
        summaryId: seg.summaryId,
        examplesText: seg.examplesText,
        dominantNeeds: seg.dominantNeeds,
        copyJson: seg.copyJson,
        featuredProgramIds: [],
        detectionRulesJson: seg.detectionRulesJson,
        sortOrder: seg.sortOrder,
        status: seg.status,
        publishedAt: seg.status === "PUBLISHED" ? new Date() : null,
      },
    });
    segMap.set(seg.slug, saved.id);
  }

  // 3. Clean up obsolete placeholder programs/clusters/pathways/hotTopics before upserting official 306
  const officialProgramCodes = masterData.programs.map((p) => p.code);
  await prisma.flagshipProgram.deleteMany({});
  await prisma.pathwayStep.deleteMany({});
  await prisma.hotTopicProgram.deleteMany({});
  await prisma.programSegment.deleteMany({});
  await prisma.publicSession.deleteMany({
    where: { program: { code: { notIn: officialProgramCodes } } },
  });
  await prisma.program.updateMany({
    data: { nextProgramId: null },
  });
  await prisma.program.deleteMany({
    where: { code: { notIn: officialProgramCodes } },
  });

  // 4. Academies & Official Clusters
  const academyMap = new Map<string, string>();
  const academyDefaultSegments = new Map<string, string[]>();
  const clusterMap = new Map<string, string>();
  const officialClusterKeys: string[] = [];

  for (const ac of masterData.academies) {
    const saved = await prisma.academy.upsert({
      where: { code: ac.code },
      update: {
        no: ac.no,
        slug: ac.slug,
        nameId: ac.nameId,
        nameEn: ac.nameEn,
        shortName: ac.shortName,
        colorHex: ac.colorHex,
        icon: ac.icon,
        focusId: ac.focusId,
        whyId: ac.whyId,
        goals: ac.goals,
        kpi: ac.kpi,
        trainerQual: ac.trainerQual,
        activities: ac.activities,
        evaluation: ac.evaluation,
        sortOrder: ac.no,
        status: "PUBLISHED",
      },
      create: {
        code: ac.code,
        no: ac.no,
        slug: ac.slug,
        nameId: ac.nameId,
        nameEn: ac.nameEn,
        shortName: ac.shortName,
        colorHex: ac.colorHex,
        icon: ac.icon,
        focusId: ac.focusId,
        whyId: ac.whyId,
        goals: ac.goals,
        kpi: ac.kpi,
        trainerQual: ac.trainerQual,
        activities: ac.activities,
        evaluation: ac.evaluation,
        sortOrder: ac.no,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });
    academyMap.set(ac.code, saved.id);
    academyDefaultSegments.set(ac.code, ac.defaultSegments);

    for (let cIdx = 0; cIdx < ac.clusters.length; cIdx++) {
      const c = ac.clusters[cIdx];
      officialClusterKeys.push(c.key);
      const cluster = await prisma.cluster.upsert({
        where: { key: c.key },
        update: {
          academyId: saved.id,
          nameId: c.nameId,
          nameEn: c.nameEn,
          sortOrder: cIdx + 1,
        },
        create: {
          academyId: saved.id,
          key: c.key,
          nameId: c.nameId,
          nameEn: c.nameEn,
          sortOrder: cIdx + 1,
        },
      });
      clusterMap.set(c.key, cluster.id);
    }
  }

  await prisma.cluster.deleteMany({
    where: { key: { notIn: officialClusterKeys } },
  });

  // 5. All 306 Official Programs (with 25 bespoke elements!)
  const programIdByCode = new Map<string, string>();
  for (let i = 0; i < masterData.programs.length; i++) {
    const p = masterData.programs[i];
    const academyId = academyMap.get(p.academyCode);
    if (!academyId) throw new Error(`Missing academy for program ${p.code}: ${p.academyCode}`);
    const clusterId = clusterMap.get(p.clusterKey) ?? null;

    const isCollateralMasterclass = p.code === "SBG-L13";

    const saved = await prisma.program.upsert({
      where: { code: p.code },
      update: {
        slug: p.slug,
        academyId,
        clusterId,
        titleId: p.titleId,
        taglineId: p.taglineId,
        level: p.level as CompetencyLevel,
        days: p.days,
        priceTierKey: p.priceTierKey,
        whyId: p.whyId,
        businessRelevance: p.businessRelevance,
        regulatoryRelevance: p.regulatoryRelevance,
        target: p.target,
        objectives: p.objectives,
        competencies: p.competencies,
        topics: p.topics,
        activities: p.activities,
        caseStudy: p.caseStudy,
        deliverables: p.deliverables,
        outcomes: p.outcomes,
        impact: p.impact,
        method: p.method,
        trainerQual: p.trainerQual,
        prerequisite: p.prerequisite,
        evaluation: p.evaluation,
        packageOptions: p.packageOptions,
        formats: p.formats as DeliveryFormat[],
        tags: [
          p.academyCode.toLowerCase(),
          slugify(p.clusterName),
          p.level.toLowerCase(),
          "katalog-2027",
          ...p.flagshipCodes.map((fc) => fc.toLowerCase()),
        ],
        isFlagship: p.isFlagship,
        popularityScore: p.isFlagship ? 100 - (i % 20) : 60 - (i % 40),
        status: "PUBLISHED",
        deletedAt: null,
        ...(isCollateralMasterclass
          ? {
              syllabusJson: COLLATERAL_VALUATION_SYLLABUS as unknown as object,
              trainingChecklistJson: COLLATERAL_VALUATION_CHECKLIST as unknown as object,
            }
          : {}),
      },
      create: {
        code: p.code,
        slug: p.slug,
        academyId,
        clusterId,
        titleId: p.titleId,
        taglineId: p.taglineId,
        level: p.level as CompetencyLevel,
        days: p.days,
        priceTierKey: p.priceTierKey,
        whyId: p.whyId,
        businessRelevance: p.businessRelevance,
        regulatoryRelevance: p.regulatoryRelevance,
        target: p.target,
        objectives: p.objectives,
        competencies: p.competencies,
        topics: p.topics,
        activities: p.activities,
        caseStudy: p.caseStudy,
        deliverables: p.deliverables,
        outcomes: p.outcomes,
        impact: p.impact,
        method: p.method,
        trainerQual: p.trainerQual,
        prerequisite: p.prerequisite,
        evaluation: p.evaluation,
        packageOptions: p.packageOptions,
        formats: p.formats as DeliveryFormat[],
        languages: ["id"],
        tags: [
          p.academyCode.toLowerCase(),
          slugify(p.clusterName),
          p.level.toLowerCase(),
          "katalog-2027",
          ...p.flagshipCodes.map((fc) => fc.toLowerCase()),
        ],
        isFlagship: p.isFlagship,
        isNew: i % 11 === 0,
        hasEarlyBird: i % 7 === 0,
        popularityScore: p.isFlagship ? 100 - (i % 20) : 60 - (i % 40),
        status: "PUBLISHED",
        publishedAt: new Date(),
        ...(isCollateralMasterclass
          ? {
              syllabusJson: COLLATERAL_VALUATION_SYLLABUS as unknown as object,
              trainingChecklistJson: COLLATERAL_VALUATION_CHECKLIST as unknown as object,
            }
          : {}),
      },
    });
    programIdByCode.set(p.code, saved.id);

    // Link regulations matched from regulatoryRelevance text
    const matchedRegIds = matchRegulationIds(p.regulatoryRelevance, allSavedRegs);
    if (matchedRegIds.length > 0) {
      await prisma.programRegulation.createMany({
        data: matchedRegIds.map((regulationId) => ({ programId: saved.id, regulationId })),
        skipDuplicates: true,
      });
    }

    // Link default segments for the academy
    const segSlugs = academyDefaultSegments.get(p.academyCode) ?? ["bank-umum-bpd"];
    const segRows = segSlugs
      .map((s) => segMap.get(s))
      .filter((id): id is string => Boolean(id))
      .map((segmentId) => ({ programId: saved.id, segmentId }));
    if (segRows.length > 0) {
      await prisma.programSegment.createMany({ data: segRows, skipDuplicates: true });
    }
  }

  // Wire nextProgramId links across 306 programs
  for (const p of masterData.programs) {
    if (p.nextProgramCode && programIdByCode.has(p.nextProgramCode)) {
      const id = programIdByCode.get(p.code)!;
      const nextId = programIdByCode.get(p.nextProgramCode)!;
      if (id !== nextId) {
        await prisma.program.update({
          where: { id },
          data: { nextProgramId: nextId },
        });
      }
    }
  }

  // Register internal Training Kit Asset for SBG-L13 (Collateral Valuation Masterclass 158-slide deck)
  const sbgL13Id = programIdByCode.get("SBG-L13");
  if (sbgL13Id) {
    const existingDeck = await prisma.programTrainingAsset.findFirst({
      where: {
        programId: sbgL13Id,
        fileName: "Bank_Kalteng_Collateral_Valuation_Masterclass.pptx",
        deletedAt: null,
      },
    });
    if (!existingDeck) {
      await prisma.programTrainingAsset.create({
        data: {
          programId: sbgL13Id,
          category: "SLIDE_DECK",
          title: "Collateral Valuation & Risk Management Masterclass (158 Slide Deck — Referensi Internal BPD)",
          description:
            "Slide presentasi lengkap 2 hari (Modul 1–8, Valuation Lab A–E, Run-Sheet Fasilitator & Referensi Hukum). Akses internal terproteksi; nama klien hanya digunakan sebagai rujukan internal.",
          fileUrl: "/api/admin/training-kits/files/Bank_Kalteng_Collateral_Valuation_Masterclass.pptx",
          fileName: "Bank_Kalteng_Collateral_Valuation_Masterclass.pptx",
          mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          fileSizeBytes: 3890115,
          versionLabel: "v2027.1 (158 slides)",
          visibility: "INTERNAL_ONLY",
          sortOrder: 1,
        },
      });
    }
  }

  console.log(`[Seed] Verified total official programs seeded: ${programIdByCode.size}`);

  // 6. All 15 Official Flagships
  for (let idx = 0; idx < masterData.flagships.length; idx++) {
    const f = masterData.flagships[idx];
    const academyId = academyMap.get(f.academyCode) ?? null;

    const flagship = await prisma.flagship.upsert({
      where: { code: f.code },
      update: {
        slug: f.slug,
        academyId,
        titleId: f.titleId,
        taglineId: f.taglineId,
        level: f.level as CompetencyLevel,
        durationLabel: f.durationLabel,
        format: f.format,
        target: f.target,
        overview: f.overview,
        challenges: f.challenges,
        journeyJson: f.journeyJson as unknown as object,
        agendaJson: f.agendaJson as unknown as object,
        competencies: f.competencies,
        deliverables: f.deliverables,
        impact: f.impact,
        trainerQual: f.trainerQual,
        basePrice: f.basePrice,
        addonLabel: f.addonLabel,
        addonPrice: f.addonPrice,
        rolloutBatches: f.rolloutBatches,
        sortOrder: idx + 1,
        status: "PUBLISHED",
      },
      create: {
        code: f.code,
        slug: f.slug,
        academyId,
        titleId: f.titleId,
        taglineId: f.taglineId,
        level: f.level as CompetencyLevel,
        durationLabel: f.durationLabel,
        format: f.format,
        target: f.target,
        overview: f.overview,
        challenges: f.challenges,
        journeyJson: f.journeyJson as unknown as object,
        agendaJson: f.agendaJson as unknown as object,
        competencies: f.competencies,
        deliverables: f.deliverables,
        impact: f.impact,
        trainerQual: f.trainerQual,
        basePrice: f.basePrice,
        addonLabel: f.addonLabel,
        addonPrice: f.addonPrice,
        rolloutBatches: f.rolloutBatches,
        sortOrder: idx + 1,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });

    for (let pIdx = 0; pIdx < f.relatedProgramCodes.length; pIdx++) {
      const progId = programIdByCode.get(f.relatedProgramCodes[pIdx]);
      if (progId) {
        await prisma.flagshipProgram.upsert({
          where: { flagshipId_programId: { flagshipId: flagship.id, programId: progId } },
          update: { sortOrder: pIdx + 1 },
          create: { flagshipId: flagship.id, programId: progId, sortOrder: pIdx + 1 },
        });
      }
    }
  }

  // 7. All 15 Official Learning Pathways
  const officialPathwaySlugs = masterData.pathways.map((pw) => pw.slug);
  await prisma.pathway.deleteMany({
    where: { slug: { notIn: officialPathwaySlugs } },
  });

  const stageNames = ["Fondasi", "Praktisi", "Spesialis", "Pengembangan", "Strategis", "Mastery", "Eksekutif"];
  for (let idx = 0; idx < masterData.pathways.length; idx++) {
    const pw = masterData.pathways[idx];
    const pathway = await prisma.pathway.upsert({
      where: { slug: pw.slug },
      update: {
        nameId: pw.nameId,
        colorHex: pw.colorHex,
        descriptionId: pw.descriptionId,
        certification: pw.certification,
        sortOrder: idx + 1,
        status: "PUBLISHED",
      },
      create: {
        slug: pw.slug,
        nameId: pw.nameId,
        colorHex: pw.colorHex,
        descriptionId: pw.descriptionId,
        certification: pw.certification,
        sortOrder: idx + 1,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });

    for (let sIdx = 0; sIdx < pw.stepCodes.length; sIdx++) {
      const progId = programIdByCode.get(pw.stepCodes[sIdx]);
      if (!progId) continue;
      await prisma.pathwayStep.upsert({
        where: { pathwayId_stepOrder: { pathwayId: pathway.id, stepOrder: sIdx + 1 } },
        update: { programId: progId, stageName: stageNames[sIdx] ?? `Tahap ${sIdx + 1}` },
        create: {
          pathwayId: pathway.id,
          programId: progId,
          stepOrder: sIdx + 1,
          stageName: stageNames[sIdx] ?? `Tahap ${sIdx + 1}`,
        },
      });
    }
  }

  // 8. All 8 Official Hot Topics 2027
  for (const ht of masterData.hotTopics) {
    const topic = await prisma.hotTopic.upsert({
      where: { no: ht.no },
      update: {
        slug: ht.slug,
        titleId: ht.titleId,
        whyNowId: ht.whyNowId,
        whyClientId: ht.whyClientId,
        competencies: ht.competencies,
        deliverables: ht.deliverables,
        impact: ht.impact,
        sortOrder: ht.no,
        status: "PUBLISHED",
      },
      create: {
        no: ht.no,
        slug: ht.slug,
        titleId: ht.titleId,
        whyNowId: ht.whyNowId,
        whyClientId: ht.whyClientId,
        competencies: ht.competencies,
        deliverables: ht.deliverables,
        impact: ht.impact,
        sortOrder: ht.no,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });

    const regIds = matchRegulationIds(ht.regulationsText, allSavedRegs);
    if (regIds.length > 0) {
      await prisma.hotTopicRegulation.createMany({
        data: regIds.map((regulationId) => ({ hotTopicId: topic.id, regulationId })),
        skipDuplicates: true,
      });
    }

    const progIds = ht.coreProgramCodes
      .map((code) => programIdByCode.get(code))
      .filter((id): id is string => Boolean(id));
    if (progIds.length > 0) {
      await prisma.hotTopicProgram.createMany({
        data: progIds.map((programId) => ({ hotTopicId: topic.id, programId })),
        skipDuplicates: true,
      });
    }
  }

  // 9. Preserve 301 Redirects for legacy slugs
  for (const r of LEGACY_REDIRECTS) {
    await prisma.slugRedirect.upsert({
      where: { oldPath: r.oldPath },
      update: { newPath: r.newPath, entityType: r.entityType, statusCode: 301 },
      create: { ...r, statusCode: 301 },
    });
  }
}

async function seedCmsHomeAndSlides(prisma: SeedDatabase) {
  const existingSlides = await prisma.heroSlide.count();
  if (existingSlides === 0) {
    await prisma.heroSlide.createMany({
      data: [
        {
          badgeId: "Banking Learning & Development Catalog 2027",
          titleId: "Developing People. Strengthening Institutions. Transforming Banking.",
          subtitleId:
            "Strategic Learning & Human Capital Development Partner untuk perbankan Indonesia: 12 Academy, 306 program (25 elemen), 15 Flagship, Kalender 2027, dan Annual Learning Partnership.",
          mediaType: "pattern",
          accentHex: "#C4A05C",
          ctaPrimaryJson: { labelId: "Jelajahi 306 Program", labelEn: "Explore 306 Programs", href: "/program" },
          ctaSecondaryJson: { labelId: "Unduh Katalog 2027", labelEn: "Download 2027 Catalog", href: "/dokumen" },
          targetSegments: ["bank-umum-bpd", "bumn-bumd-korporasi"],
          sortOrder: 1,
          status: "PUBLISHED",
        },
        {
          badgeId: "Hot Topic 2027 · POJK 17/2026 & RP3I 2026–2030",
          titleId: "Susun RBB 2028 yang Patuh Regulasi & Terukur Eksekusinya",
          subtitleId:
            "RBB 2028 menjadi RBB pertama berdasarkan POJK 17/2026 (batas 30 Nov 2027), dilengkapi kesiapan CRMS 2026, PSPK 1 & 2, serta ICOFR.",
          mediaType: "pattern",
          accentHex: "#2458A6",
          ctaPrimaryJson: { labelId: "Lihat Flagship RBB", labelEn: "View RBB Flagship", href: "/flagship/flg-14-banking-strategic-planning-rbb-masterclass" },
          ctaSecondaryJson: { labelId: "Radar Regulasi 2027", labelEn: "2027 Regulatory Radar", href: "/regulasi" },
          targetSegments: ["bank-umum-bpd"],
          sortOrder: 2,
          status: "PUBLISHED",
        },
        {
          badgeId: "Annual Learning Partnership · 12–60 Learning Credits",
          titleId: "Efisiensi Biaya 6–21% untuk Kalender Kompetensi Tahunan Bank",
          subtitleId:
            "Konversi kebutuhan 12 hingga 60+ kelas lintas direktorat ke dalam kontrak Learning Credit yang transparan, dilengkapi TNA, dashboard kuartalan, dan evaluasi Level 3–4.",
          mediaType: "pattern",
          accentHex: "#168B83",
          ctaPrimaryJson: { labelId: "Simulasi Paket Tahunan", labelEn: "Explore Annual Packages", href: "/harga#kemitraan" },
          ctaSecondaryJson: { labelId: "Isi TNA Form 2027", labelEn: "Fill 2027 TNA Form", href: "/tna" },
          targetSegments: ["bank-umum-bpd", "bumn-bumd-korporasi", "multifinance-leasing"],
          sortOrder: 3,
          status: "PUBLISHED",
        },
        {
          badgeId: "Digital, AI Governance & Cyber Resilience",
          titleId: "Produktif dengan AI & Tangguh Siber Tanpa Mengorbankan Kepatuhan",
          subtitleId:
            "Selaras Panduan Tata Kelola AI Perbankan OJK, PADK TI Bank Umum 2026, SEOJK 29/2022, dan UU No. 27/2022 Pelindungan Data Pribadi.",
          mediaType: "pattern",
          accentHex: "#6D28D9",
          ctaPrimaryJson: { labelId: "Lihat Flagship AI", labelEn: "AI Flagship", href: "/flagship/flg-10-ai-for-banking-professionals" },
          ctaSecondaryJson: { labelId: "Kalender Pelatihan 2027", labelEn: "2027 Training Calendar", href: "/kalender" },
          targetSegments: ["fintech-p2p-payment", "bank-umum-bpd"],
          sortOrder: 4,
          status: "PUBLISHED",
        },
      ],
    });
  }

  const homePage = await prisma.page.upsert({
    where: { slug: "home" },
    update: {},
    create: {
      slug: "home",
      titleId: "Beranda — RTI Institute",
      titleEn: "Home — RTI Institute",
      seoTitle: "RTI Institute | Strategic Learning & Human Capital Partner Perbankan 2027",
      seoDescription:
        "306 program pelatihan perbankan & jasa keuangan lintas 12 Academy, 15 Flagship, 15 Learning Pathway, Kalender 2027, dan Annual Learning Partnership.",
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });

  const defaultBlocks = [
    { blockKey: "hero", blockType: "HERO_CAROUSEL", titleId: "Hero Carousel", sortOrder: 1, configJson: { autoplayMs: 6000 } },
    { blockKey: "segments", blockType: "SEGMENT_TILES", titleId: "Pilih Jalur Sesuai Institusi Anda", sortOrder: 2, configJson: {} },
    { blockKey: "stats", blockType: "FACTUAL_STATS", titleId: "Arsitektur Katalog 2027", sortOrder: 3, configJson: {} },
    { blockKey: "academies", blockType: "ACADEMY_CAROUSEL", titleId: "12 Academy Spesialis", sortOrder: 4, configJson: {} },
    { blockKey: "flagships", blockType: "FLAGSHIP_CAROUSEL", titleId: "15 Program Flagship", sortOrder: 5, configJson: {} },
    { blockKey: "hot_topics", blockType: "HOT_TOPICS", titleId: "8 Hot Topics Regulasi & Bisnis 2027", sortOrder: 6, configJson: {} },
    { blockKey: "partnership", blockType: "PARTNERSHIP_LADDER", titleId: "Tangga Kemitraan Strategis", sortOrder: 7, configJson: {} },
    { blockKey: "proof", blockType: "VERIFIED_PROOF", titleId: "Contoh Deliverable & Standar Mutu", sortOrder: 8, configJson: {} },
    { blockKey: "final_cta", blockType: "FINAL_CTA", titleId: "Let's Build Your Next Generation of Banking Professionals", sortOrder: 9, configJson: {} },
  ];

  for (const blk of defaultBlocks) {
    await prisma.pageBlock.upsert({
      where: { pageId_blockKey: { pageId: homePage.id, blockKey: blk.blockKey } },
      update: {},
      create: {
        pageId: homePage.id,
        ...blk,
        isActive: true,
      },
    });
  }

  // Verified Deliverable Previews ONLY (zero fictitious testimonials/logos!)
  const proofCount = await prisma.verifiedSocialProof.count();
  if (proofCount === 0) {
    await prisma.verifiedSocialProof.createMany({
      data: [
        {
          type: "DELIVERABLE_PREVIEW",
          title: "Workbook & Risk Control Matrix (RCM) ICOFR",
          contentJson: {
            category: "Template Kertas Kerja",
            summary: "Struktur pemetaan risiko pengendalian pelaporan keuangan (COSO 2013), langkah walkthrough, dan dokumentasi uji efektivitas (ToD/ToE).",
            academyCode: "IAC",
          },
          isVerified: true,
          clientApproved: true,
          approvedAt: new Date(),
          sortOrder: 1,
        },
        {
          type: "DELIVERABLE_PREVIEW",
          title: "Model Proyeksi & Gap Checklist RBB 2028 (POJK 17/2026)",
          contentJson: {
            category: "Framework Strategis",
            summary: "Lembar kerja penyelarasan target kredit, CASA, permodalan, dan skenario sensitivitas yang siap dibahas dalam rapat manajemen.",
            academyCode: "CSD",
          },
          isVerified: true,
          clientApproved: true,
          approvedAt: new Date(),
          sortOrder: 2,
        },
        {
          type: "DELIVERABLE_PREVIEW",
          title: "Collateral Valuation Decision Sheet & Haircut Table",
          contentJson: {
            category: "Toolkit Penilaian Agunan",
            summary: "Kertas kerja penilaian pasar/biaya/pendapatan, checklist inspeksi fisik & legal due diligence, serta matriks keputusan agunan 5 status.",
            academyCode: "SBG",
          },
          isVerified: true,
          clientApproved: true,
          approvedAt: new Date(),
          sortOrder: 3,
        },
      ],
    });
  }
}

async function assertEmptyDatabase(database: SeedDatabase) {
  // A clean release database may contain only Prisma's migration history.
  await database.$executeRaw`
    DO $$
    DECLARE app_table record;
    DECLARE has_rows boolean;
    BEGIN
      FOR app_table IN
        SELECT schemaname, tablename FROM pg_tables
        WHERE schemaname = current_schema() AND tablename <> '_prisma_migrations'
        ORDER BY tablename
      LOOP
        EXECUTE format('LOCK TABLE %I.%I IN SHARE ROW EXCLUSIVE MODE', app_table.schemaname, app_table.tablename);
        EXECUTE format('SELECT EXISTS (SELECT FROM %I.%I)', app_table.schemaname, app_table.tablename) INTO has_rows;
        IF has_rows THEN
          RAISE EXCEPTION 'Inisialisasi memerlukan skema aplikasi kosong';
        END IF;
      END LOOP;
    END $$;
  `;
}

async function main() {
  const initialize = process.argv[2] === "--initialize";
  const dbUrl = getDatabaseUrl();
  if (!initialize && (process.env.NODE_ENV === "production" || !isLocalDatabase(dbUrl))) {
    throw new SeedInputError("Seed pengembangan hanya boleh dijalankan pada database lokal nonproduksi.");
  }
  if (initialize && process.env.RTI_APPROVE_INITIAL_CATALOG !== "1") {
    throw new SeedInputError("Tetapkan RTI_APPROVE_INITIAL_CATALOG=1 setelah menyetujui data katalog awal.");
  }

  await prisma.$transaction(async (database) => {
    // This also serializes concurrent initialization attempts on the same database.
    if (initialize) {
      const [databaseEncoding] = await database.$queryRaw<{ encoding: string }[]>`
        SELECT current_setting('server_encoding') AS encoding
      `;
      if (databaseEncoding?.encoding !== "UTF8") {
        throw new SeedInputError("Gunakan database PostgreSQL dengan encoding UTF8 untuk katalog awal.");
      }
      await assertEmptyDatabase(database);
    }
    await seedSettingsAndMenus(database);
    await seedRoles(database);
    await seedPricing(database);
    await seedCatalog(database);
    await seedCmsHomeAndSlides(database);
  }, { timeout: 120000 });
  console.log("Katalog, pengaturan, dan peran RTI telah disiapkan.");
}

main()
  .catch((err: unknown) => {
    const code = err instanceof Prisma.PrismaClientKnownRequestError ? ` (${err.code})` : "";
    console.error(err instanceof SeedInputError ? err.message : `Gagal menyiapkan katalog${code}. Periksa migrasi, skema, serta izin.`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
