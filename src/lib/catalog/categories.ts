export interface CatalogCategoryDef {
  key: string;
  label: string;
  shortLabel: string;
  academyCodes: string[];
}

export const CATALOG_CATEGORIES: CatalogCategoryDef[] = [
  {
    key: "bisnis-sales",
    label: "Bisnis & Sales",
    shortLabel: "Bisnis & Sales",
    academyCodes: ["SBG", "CSD", "RDG", "ISB"],
  },
  {
    key: "operasional",
    label: "Operasional",
    shortLabel: "Operasional",
    academyCodes: ["OPX", "TFB"],
  },
  {
    key: "grc-risiko",
    label: "GRC & Manajemen Risiko",
    shortLabel: "GRC & Manajemen Risiko",
    academyCodes: ["GRC", "IAC", "SBC"],
  },
  {
    key: "pengembangan-sdm",
    label: "Pengembangan SDM",
    shortLabel: "Pengembangan SDM",
    academyCodes: ["LHP"],
  },
  {
    key: "customer-experience",
    label: "Customer Experience",
    shortLabel: "Customer Experience",
    academyCodes: ["CXS"],
  },
  {
    key: "digital-teknologi",
    label: "Digital & Teknologi",
    shortLabel: "Digital & Teknologi",
    academyCodes: ["DTC"],
  },
];

export const CATEGORY_BY_KEY = new Map(CATALOG_CATEGORIES.map((c) => [c.key, c]));

export function getAcademyCodesForCategories(categoryParam?: string): string[] {
  if (!categoryParam) return [];
  const keys = categoryParam
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
  const codes = new Set<string>();
  for (const k of keys) {
    const def = CATEGORY_BY_KEY.get(k);
    if (def) {
      for (const code of def.academyCodes) codes.add(code);
    }
  }
  return Array.from(codes);
}

/**
 * Semantic theme-to-illustration rules checked in priority order against the
 * program title. Each theme maps to a curated pool of 1-3 relevant visuals and
 * selects deterministically via program code hash so consecutive cards in the
 * same sub-domain remain varied yet tightly aligned to their subject matter.
 */
const THEME_IMAGE_RULES: Array<[RegExp, string[]]> = [
  // Good Corporate Governance vs Board & Committee Governance
  [
    /good corporate governance|gcg\b/i,
    ["/brand/illustrations/governance-pillars.svg"],
  ],
  [
    /board|komite|committee|direksi|komisaris/i,
    ["/brand/executive-boardroom.jpg"],
  ],
  // Customer Due Diligence / Beneficial Ownership vs APU PPT / Anti-Fraud
  [
    /due diligence|cdd|edd|beneficial ownership|kyc/i,
    [
      "/brand/illustrations/cdd-kyc-verification.svg",
      "/brand/theme-customer-service.jpg",
      "/brand/banking-advisory.jpg",
    ],
  ],
  [
    /apu|ppt|pppspm|aml|anti.?fraud|fraud|whistleblow|bribery|suap|transaction monitor|forens/i,
    [
      "/brand/illustrations/antifraud-aml-radar.svg",
      "/brand/cat-cyber-digital.jpg",
      "/brand/illustrations/cdd-kyc-verification.svg",
    ],
  ],
  // Specific Regulatory Reporting & Monitoring vs Regulatory Impact & Legal
  [
    /regulatory reporting|pelaporan|compliance monitoring/i,
    [
      "/brand/illustrations/compliance-reporting.svg",
      "/brand/banking-advisory.jpg",
      "/brand/cat-credit-audit.jpg",
    ],
  ],
  [
    /compliance risk|risk assessment/i,
    [
      "/brand/banking-advisory.jpg",
      "/brand/illustrations/compliance-reporting.svg",
      "/brand/theme-regulation-law.jpg",
    ],
  ],
  [
    /regulat|impact assessment|legal|hukum|kepatuhan|compliance|pojk|pbi/i,
    [
      "/brand/theme-regulation-law.jpg",
      "/brand/illustrations/compliance-reporting.svg",
      "/brand/illustrations/governance-pillars.svg",
    ],
  ],
  // Risk Appetite, Tolerance, KRI, RCSA, Stress Testing, RBBR & Risk Dashboard
  [
    /appetite|tolerance|kri|key risk|stress test|rbbr|risk.?based|rcsa|risk dashboard|risk profile|profil risiko/i,
    [
      "/brand/illustrations/risk-appetite-gauge.svg",
      "/brand/banking-advisory.jpg",
      "/brand/cat-credit-audit.jpg",
    ],
  ],
  // Climate Risk, CRMS, ESG & Sustainable Finance
  [
    /climate|crms|esg|sustainab|berkelanjutan|green|hijau|carbon|tkbi|pcaf|lingkungan/i,
    [
      "/brand/illustrations/esg-climate-finance.svg",
      "/brand/bank-building-modern.jpg",
    ],
  ],
  // Cybersecurity, Data Protection & Privacy
  [
    /cyber|siber|security|keamanan|vapt|soc\b|personal data|data protection|pdp|privasi|incident response|ransomware/i,
    [
      "/brand/cat-cyber-digital.jpg",
      "/brand/illustrations/antifraud-aml-radar.svg",
      "/brand/digital-banking-ai.jpg",
    ],
  ],
  // Generative AI, Data Science & Digital Transformation
  [
    /\bai\b|genai|generative|machine learning|data analytics|big data|digital banking|open banking|\bapi\b|cloud|automation|otomatisasi|prompt/i,
    [
      "/brand/illustrations/ai-digital-banking.svg",
      "/brand/cat-cyber-digital.jpg",
      "/brand/digital-banking-ai.jpg",
    ],
  ],
  // Payment Systems, QRIS, Trade Finance & Fee-Based
  [
    /payment|pembayaran|qris|bi.?fast|fee.?based|transaction banking|cash management|trade finance|remittance|card|kartu/i,
    [
      "/brand/illustrations/payment-fintech.svg",
      "/brand/cat-treasury-finance.jpg",
    ],
  ],
  // Islamic Banking & Sharia Finance
  [
    /sharia|syariah|islamic|akad|murabahah|mudharabah|musyarakah|sukuk|halal|wakaf|zakat/i,
    [
      "/brand/illustrations/sharia-finance.svg",
      "/brand/theme-regulation-law.jpg",
      "/brand/banking-advisory.jpg",
    ],
  ],
  // Customer Experience, Service Excellence, Priority & Consumer Protection
  [
    /customer|nasabah|service excellence|layanan|complaint|keluhan|wealth|priority|prioritas|consumer protection|market conduct|pelindungan konsumen/i,
    [
      "/brand/theme-customer-service.jpg",
      "/brand/hero-banking-team.jpg",
    ],
  ],
  // Liquidity, Treasury, ALCO, Funding, CASA, NIM & Market Risk
  [
    /liquidity|likuiditas|lcr|nsfr|ilaap|alco|treasury|nim\b|casa|funding|dana pihak|liability|market risk|risiko pasar|forex|valas|yield|pricing/i,
    [
      "/brand/cat-treasury-finance.jpg",
      "/brand/cat-credit-audit.jpg",
      "/brand/illustrations/risk-appetite-gauge.svg",
    ],
  ],
  // Credit, Lending, Collateral, Audit, ICOFR, Accounting & Settlement
  [
    /credit|kredit|lending|loan|pembiayaan|collateral|agunan|audit|icofr|internal control|accounting|akuntansi|psak|ckpn|settlement|finance|keuangan|loss event|led\b/i,
    [
      "/brand/cat-credit-audit.jpg",
      "/brand/banking-advisory.jpg",
      "/brand/illustrations/compliance-reporting.svg",
    ],
  ],
  // Business Continuity, Crisis, Operational Resilience & Third-Party Risk
  [
    /bcm|continuity|crisis|krisis|resilience|ketahanan|third.?party|pihak ketiga|vendor|procurement|operasional|operational/i,
    [
      "/brand/digital-banking-ai.jpg",
      "/brand/cat-risk-grc.jpg",
      "/brand/executive-boardroom.jpg",
    ],
  ],
  // Strategic, RBB, Recovery Plan & Governance
  [
    /governance|tata kelola|strategic|strategi|rbb|recovery plan|corporate/i,
    [
      "/brand/executive-boardroom.jpg",
      "/brand/illustrations/governance-pillars.svg",
      "/brand/bank-building-modern.jpg",
    ],
  ],
  // Enterprise Risk Management & Risk Culture
  [
    /enterprise risk|erm\b|fundamental.*risk|risk culture|budaya risiko|manajemen risiko|risk management/i,
    [
      "/brand/cat-risk-grc.jpg",
      "/brand/illustrations/risk-appetite-gauge.svg",
      "/brand/banking-advisory.jpg",
    ],
  ],
  // Risk Register, Framework & Advisory
  [
    /register|framework|evaluasi|review|workbook|kertas kerja/i,
    [
      "/brand/banking-advisory.jpg",
      "/brand/illustrations/compliance-reporting.svg",
    ],
  ],
  // Leadership, Branch Manager, Executive & Coaching
  [
    /leadership|kepemimpinan|executive|branch manager|pemimpin cabang|coaching|mentoring|change management|talent/i,
    [
      "/brand/executive-workshop.jpg",
      "/brand/hero-banking-team.jpg",
      "/brand/executive-boardroom.jpg",
    ],
  ],
  // Sales, Relationship Manager, Collaboration & People
  [
    /sales|selling|penjualan|relationship manager|negotiation|negosiasi|team|kolaborasi|people|hr\b|sdm|culture|budaya/i,
    [
      "/brand/hero-banking-team.jpg",
      "/brand/theme-customer-service.jpg",
      "/brand/executive-workshop.jpg",
    ],
  ],
  // Regional, BPD, Government & Reputational
  [
    /regional|bpd|pemda|daerah|government|pemerintah|reputational|reputasi|institusi/i,
    [
      "/brand/bank-building-modern.jpg",
      "/brand/illustrations/governance-pillars.svg",
    ],
  ],
];

const ACADEMY_FALLBACK_POOLS: Record<string, string[]> = {
  GRC: [
    "/brand/cat-risk-grc.jpg",
    "/brand/theme-regulation-law.jpg",
    "/brand/illustrations/risk-appetite-gauge.svg",
    "/brand/illustrations/antifraud-aml-radar.svg",
    "/brand/executive-boardroom.jpg",
    "/brand/banking-advisory.jpg",
  ],
  IAC: [
    "/brand/cat-credit-audit.jpg",
    "/brand/banking-advisory.jpg",
    "/brand/theme-regulation-law.jpg",
    "/brand/illustrations/antifraud-aml-radar.svg",
  ],
  SBC: [
    "/brand/illustrations/esg-climate-finance.svg",
    "/brand/bank-building-modern.jpg",
    "/brand/cat-risk-grc.jpg",
  ],
  TFB: [
    "/brand/cat-treasury-finance.jpg",
    "/brand/cat-credit-audit.jpg",
    "/brand/illustrations/risk-appetite-gauge.svg",
  ],
  OPX: [
    "/brand/digital-banking-ai.jpg",
    "/brand/cat-credit-audit.jpg",
    "/brand/illustrations/payment-fintech.svg",
    "/brand/executive-boardroom.jpg",
  ],
  DTC: [
    "/brand/cat-cyber-digital.jpg",
    "/brand/illustrations/ai-digital-banking.svg",
    "/brand/illustrations/payment-fintech.svg",
    "/brand/digital-banking-ai.jpg",
  ],
  CXS: [
    "/brand/theme-customer-service.jpg",
    "/brand/hero-banking-team.jpg",
    "/brand/executive-workshop.jpg",
  ],
  LHP: [
    "/brand/executive-workshop.jpg",
    "/brand/hero-banking-team.jpg",
    "/brand/executive-boardroom.jpg",
  ],
  SBG: [
    "/brand/cat-treasury-finance.jpg",
    "/brand/cat-credit-audit.jpg",
    "/brand/illustrations/payment-fintech.svg",
    "/brand/theme-customer-service.jpg",
    "/brand/hero-banking-team.jpg",
  ],
  CSD: [
    "/brand/executive-boardroom.jpg",
    "/brand/bank-building-modern.jpg",
    "/brand/banking-advisory.jpg",
  ],
  RDG: [
    "/brand/bank-building-modern.jpg",
    "/brand/executive-boardroom.jpg",
    "/brand/theme-regulation-law.jpg",
  ],
  ISB: [
    "/brand/illustrations/sharia-finance.svg",
    "/brand/banking-advisory.jpg",
    "/brand/theme-regulation-law.jpg",
  ],
};

export function resolveProgramCoverImage(
  academyCode: string,
  programCode: string,
  titleId?: string
): string {
  let hash = 0;
  for (let i = 0; i < programCode.length; i++) {
    hash = (hash * 31 + programCode.charCodeAt(i)) >>> 0;
  }

  if (titleId) {
    for (const [pattern, imagePool] of THEME_IMAGE_RULES) {
      if (pattern.test(titleId)) {
        return imagePool[hash % imagePool.length];
      }
    }
  }

  const pool = ACADEMY_FALLBACK_POOLS[academyCode.toUpperCase()] ?? [
    "/brand/executive-workshop.jpg",
    "/brand/banking-advisory.jpg",
    "/brand/bank-building-modern.jpg",
  ];
  return pool[hash % pool.length];
}
