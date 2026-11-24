export type TrainingRequirement = "annual" | "supporting" | "certification";

export interface RequirementReferenceLink {
  label: string;
  url: string;
}

export interface RegulatorRequirementNotice {
  regulator: string;
  frequency: string;
  scope: string;
  caveat?: string;
  references: RequirementReferenceLink[];
}

export interface ComplementaryProgramLink {
  code: string;
  title: string;
  slug: string;
  note: string;
}

export interface ProgramTrainingRequirementDetail {
  requirement: TrainingRequirement;
  badgeLabel: string;
  notices: RegulatorRequirementNotice[];
  complementary?: ComplementaryProgramLink;
}

export interface ComplementaryTrainingNote {
  badgeLabel: string;
  regulator: string;
  frequency?: string;
  scope: string;
  caveat?: string;
  references: RequirementReferenceLink[];
  primaryProgram?: {
    code: string;
    title: string;
    slug: string;
  };
}

export interface TrainingObligationCategory {
  code: "A" | "B" | "C";
  title: string;
  subtitle: string;
  description: string;
}

export interface AnnualTrainingMatrixRow {
  category: "annual" | "supporting";
  obligationClass: "A" | "B" | "C";
  regulator: string;
  topic: string;
  scope: string;
  programCodes: string[];
  relatedCodes?: string[];
  complementaryCode?: string;
  complementaryNote?: string;
  tagLabel: string;
  references: RequirementReferenceLink[];
  additionalNote?: {
    text: string;
    references: RequirementReferenceLink[];
  };
}

export interface BiRegulatoryTrainingItem {
  no: number;
  program: string;
  regulation: string;
  provision: string;
  programCodes: string[];
  references: RequirementReferenceLink[];
  note?: string;
}

export interface RegulatorySupportingTheme {
  no: number;
  theme: string;
  regulation: string;
  recommendedFrequency: string;
  programCodes: string[];
}

export interface SectoralTrainingBudgetMandate {
  sectorKey: string;
  sector: string;
  percentage: string;
  rate: number;
  regulation: string;
  basis: string;
  url: string;
  note?: string;
}

export interface AntiFraudPillarItem {
  no: string;
  title: string;
  description: string;
}

export interface CybersecurityFrequencyItem {
  program: string;
  recommendedFrequency: string;
}

export interface CyberScenarioExerciseItem {
  program: string;
  target: string;
}

export interface AnnualRegulatoryCalendarItem {
  month: string;
  program: string;
  target: string;
  obligationClass: "A" | "B" | "C";
  programCodes: string[];
}

export interface PriorityAnnualProgramItem {
  priority: number;
  program: string;
  targetMarket: string;
  regulation: string;
  programCodes: string[];
}

const PROGRAM_CODES = {
  annual: ["GRC-C08", "GRC-C19", "GRC-C20", "GRC-C18", "GRC-C22", "GRC-R24", "GRC-R25", "GRC-C23"],
  supporting: ["GRC-C12", "GRC-C21", "OPX-13", "DTC-17", "DTC-28", "DTC-29", "DTC-30", "OPX-24"],
  certification: ["TFB-05", "OPX-23"],
} satisfies Record<TrainingRequirement, string[]>;

const BI_APU_TOPIC_CODES = ["GRC-C08", "GRC-C19", "GRC-C20"];
const BI_KKS_TOPIC_CODES = ["DTC-17", "DTC-28", "DTC-29", "DTC-30"];
const BI_PAYMENT_SYSTEM_CODES = ["OPX-23", "OPX-05"];
const BI_PAYMENT_INFRA_CODES = ["OPX-24", "OPX-08"];
const RISK_REFRESHMENT_CODES = ["GRC-R24", "GRC-R25", "GRC-R02", "GRC-R08", "TFB-24"];

const URLS = {
  pojk8_2023: "https://ojk.go.id/apu-ppt/id/peraturan/pojk/Documents/POJK%208-2023.pdf",
  pbi10_2024: "https://www.bi.go.id/id/publikasi/peraturan/Documents/PBI_102024.pdf",
  pojk22_2023:
    "https://www.ojk.go.id/id/regulasi/Documents/Pages/Pelindungan-Konsumen-dan-Masyarakat-di-Sektor-Jasa-Keuangan/POJK%2022%20Tahun%202023%20Pelindungan%20Konsumen%20dan%20Masyarakat%20di%20Sektor%20Jasa%20Keuangan.pdf",
  pojk12_2024:
    "https://ojk.go.id/en/regulasi/Documents/Pages/12-Tahun-2024-Penerapan-Strategi-Anti-Fraud-bagi-Lembaga-Jasa-Keuangan/POJK%2012%20Tahun%202024%20Penerapan%20Strategi%20Anti%20Fraud%20bagi%20Lembaga%20Jasa%20Keuangan.pdf",
  padg24_2024: "https://www.bi.go.id/id/publikasi/peraturan/Documents/PADG_242024.pdf",
  padg29_2026: "https://www.bi.go.id/id/publikasi/peraturan/Pages/PADG-292026.aspx",
  seojk29_2022:
    "https://ojk.go.id/id/regulasi/Documents/Pages/Ketahanan-dan-Keamanan-Siber-Bagi-Bank-Umum/SEOJK%2029%20SEOJK.03%202022.pdf",
  padg17_2026: "https://www.bi.go.id/id/publikasi/peraturan/Pages/PADG_172026.aspx",
  pbi5_2024:
    "https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/standardisasi-kompetensi/default.aspx",
  padg17_2024: "https://www.bi.go.id/id/publikasi/peraturan/Pages/PADG_172024.aspx",
  pojk24_2022:
    "https://ojk.go.id/id/regulasi/Pages/Pengembangan-Kualitas-Sumber-Daya-Manusia-Bank-Umum-.aspx",
  pojk19_2023:
    "https://ojk.go.id/id/regulasi/Pages/Pengembangan-Kualitas-Sumber-Daya-Manusia-Bank-Perekonomian-Rakyat-dan-Bank-Perekonomian-Rakyat-Syariah-%28POJK-19-Tahu-2023%29.aspx",
  pojk34_2024:
    "https://ojk.go.id/id/regulasi/Pages/POJK-34-2024-Pengembangan-Kualitas-SDM-Perusahaan-Perasuransian-Lembaga-Penjamin-Dana-Pensiun-serta-Lembaga-Khusus-PPDP.aspx",
  pojk43_2024:
    "https://ojk.go.id/id/regulasi/Pages/POJK-43-Tahun-2024-Pengembangan-Kualitas-Sumber-Daya-Manusia-Lembaga-Pembiayaan-PMV-LKM-LJK-Lainnya.aspx",
} as const;

export const TRAINING_OBLIGATION_CATEGORIES: TrainingObligationCategory[] = [
  {
    code: "A",
    title: "Mandatory Annual Training",
    subtitle: "Wajib Tahunan & Pemeliharaan Kompetensi Tahunan",
    description:
      "Regulasi secara eksplisit menetapkan frekuensi minimal 1 kali dalam 1 tahun untuk kelompok pegawai, pengurus, atau pemegang sertifikat yang tercakup.",
  },
  {
    code: "B",
    title: "Mandatory Periodic Training",
    subtitle: "Wajib Berkala & Berkelanjutan",
    description:
      "Regulasi mewajibkan pelatihan, edukasi, atau pemenuhan kompetensi secara berkala dan berkelanjutan sesuai peran dan risiko, tanpa selalu menetapkan angka frekuensi tahunan.",
  },
  {
    code: "C",
    title: "Regulatory Supporting Training",
    subtitle: "Pendukung Pemenuhan Regulasi & Pengujian",
    description:
      "Pelatihan yang mendukung pemenuhan kewajiban substantif regulator—termasuk simulasi, pengujian berbasis skenario, sertifikasi, dan pemeliharaan kompetensi.",
  },
];

export const BI_APU_REQUIREMENT = {
  frequency: "Pelatihan berkesinambungan",
  scope:
    "Untuk penyelenggara nonbank dalam cakupan BI, termasuk penyelenggara jasa sistem pembayaran tertentu dan KUPVA bukan bank. Dasar frekuensi tahunan tetap mengacu pada ketentuan OJK; ketentuan BI menggunakan frekuensi berkesinambungan.",
  reference: "PBI 10/2024 Pasal 10 huruf c",
  url: URLS.pbi10_2024,
} as const;

export const TRAINING_REQUIREMENTS = {
  annual: {
    label: "Wajib Tahunan",
    frequency: "Minimal 1 kali per tahun",
    scope:
      "Pelatihan wajib tahunan dan pemeliharaan kompetensi tahunan sesuai ketentuan OJK dengan cakupan lembaga dan peserta yang berbeda menurut topik.",
    reference: "POJK 8/2023 · POJK 22/2023 · POJK 24/2022 · POJK 34/2024",
    url: URLS.pojk8_2023,
  },
  supporting: {
    label: "Mendukung Program Tahunan",
    frequency: "Mendukung program tahunan / berkala OJK & BI",
    scope:
      "Mendukung kewajiban program tahunan atau pelatihan berkala OJK dan Bank Indonesia (anti-fraud, budaya KKS, pengujian skenario siber, serta operasional keamanan BI-FAST/BI-RTGS).",
    reference: "POJK 12/2024 · PADG 24/2024 · POJK 11/2022 · PADG 14/2025",
    url: URLS.pojk12_2024,
  },
  certification: {
    label: "Persiapan Sertifikasi BI",
    frequency: "Sertifikat aktif sesuai peran dan tingkatan",
    scope:
      "Program pengembangan untuk pemenuhan kompetensi dan sertifikasi sesuai ketentuan Bank Indonesia (Sertifikasi Tresuri PUVA maupun Standardisasi Kompetensi Sistem Pembayaran).",
    reference: "PADG 17/2026 · PBI 5/2024 & PADG 17/2024",
    url: URLS.padg17_2026,
  },
} as const;

const APU_PPT_DETAIL: ProgramTrainingRequirementDetail = {
  requirement: "annual",
  badgeLabel: "Wajib Tahunan",
  notices: [
    {
      regulator: "OJK",
      frequency: "Minimal 1 kali per tahun",
      scope:
        "Penyedia Jasa Keuangan (PJK) yang tercakup wajib melatih pejabat dan/atau pegawai sesuai kebutuhan, minimal sekali setahun, dan dapat ditingkatkan sesuai profil risiko serta kompleksitas usaha. Prioritas mencakup pegawai baru, frontliner, unit kerja terkait (APU PPT/kepatuhan), operasional, bisnis, hingga Direksi/manajemen senior.",
      references: [{ label: "POJK 8/2023 Pasal 8 dan 72", url: URLS.pojk8_2023 }],
    },
    {
      regulator: "Bank Indonesia",
      frequency: BI_APU_REQUIREMENT.frequency,
      scope: BI_APU_REQUIREMENT.scope,
      references: [{ label: BI_APU_REQUIREMENT.reference, url: BI_APU_REQUIREMENT.url }],
    },
  ],
};

const CONSUMER_PROTECTION_DETAIL: ProgramTrainingRequirementDetail = {
  requirement: "annual",
  badgeLabel: "Wajib Tahunan — Unit Pelindungan Konsumen",
  notices: [
    {
      regulator: "OJK",
      frequency: "Minimal 1 kali per tahun (Unit Pelindungan Konsumen)",
      scope:
        "Pelaku Usaha Jasa Keuangan (PUJK) wajib melatih pegawai fungsi atau unit Pelindungan Konsumen minimal sekali setahun, dan pegawai di luar fungsi tersebut minimal sekali dalam masa kerja. Materi mencakup prosedur pengaduan, tugas fungsi Pelindungan Konsumen, pengetahuan produk/layanan, dan etika komunikasi; disertai evaluasi pelatihan layanan pengaduan serta penyempurnaan materi/metode berdasarkan hasil evaluasi.",
      references: [{ label: "POJK 22/2023 Pasal 91 ayat 1–7", url: URLS.pojk22_2023 }],
    },
  ],
  complementary: {
    code: "CXS-07",
    title: "Complaint Handling",
    slug: "cxs-07-complaint-handling",
    note: "Dapat melengkapi materi layanan pengaduan.",
  },
};

const SMR_REFRESHMENT_DETAIL: ProgramTrainingRequirementDetail = {
  requirement: "annual",
  badgeLabel: "Wajib Tahunan — Pemeliharaan SMR",
  notices: [
    {
      regulator: "OJK (Bank Umum)",
      frequency: "Pemeliharaan kompetensi minimal 1 kali dalam 1 tahun",
      scope:
        "Pemegang Sertifikat Manajemen Risiko Bank Umum (Direksi, Dewan Komisaris, pejabat, dan pegawai terkait) wajib mengikuti pemeliharaan sertifikasi manajemen risiko paling sedikit 1 kali dalam jangka waktu 1 tahun setelah sertifikat diterbitkan.",
      caveat:
        "Tidak semua seminar manajemen risiko otomatis memenuhi persyaratan pemeliharaan sertifikasi. Penyelenggaraan dan pengakuannya harus memenuhi ketentuan yang berlaku, termasuk koordinasi dengan lembaga sertifikasi (LSP) terkait apabila diperlukan.",
      references: [{ label: "POJK 24/2022 & SEOJK 28/SEOJK.03/2022", url: URLS.pojk24_2022 }],
    },
  ],
};

const ANTI_FRAUD_DETAIL: ProgramTrainingRequirementDetail = {
  requirement: "supporting",
  badgeLabel: "Mendukung Program Tahunan",
  notices: [
    {
      regulator: "OJK",
      frequency: "Program edukasi & pengembangan kompetensi minimal 1 kali per tahun",
      scope:
        "LJK yang tercakup wajib melakukan edukasi dan pengembangan kompetensi pihak internal serta edukasi dan/atau sosialisasi pihak eksternal atas kebijakan anti-fraud minimal sekali setahun (4 pilar: pencegahan, deteksi, investigasi, pemantauan). Program ini mendukung bagian internal; kegiatannya perlu mencakup kebijakan anti-fraud lembaga.",
      references: [{ label: "POJK 12/2024 Pasal 7 dan Lampiran I", url: URLS.pojk12_2024 }],
    },
  ],
};

const CYBER_AWARENESS_DETAIL: ProgramTrainingRequirementDetail = {
  requirement: "supporting",
  badgeLabel: "Mendukung Program Tahunan",
  notices: [
    {
      regulator: "Bank Indonesia",
      frequency: "Program peningkatan budaya KKS minimal 1 kali per tahun",
      scope:
        "Penyelenggara yang tercakup—termasuk penyelenggara sistem pembayaran dan pelaku pasar uang atau valuta asing sesuai ketentuan BI—wajib menjalankan program minimal sekali setahun dalam bentuk awareness, pelatihan, dan/atau edukasi dengan cakupan pihak internal, pihak ketiga, dan konsumen sesuai ketentuan. Program ini mendukung bagian awareness internal.",
      references: [
        { label: "PADG 24/2024 Pasal 13", url: URLS.padg24_2024 },
        { label: "Perubahan PADG 29/2026", url: URLS.padg29_2026 },
      ],
    },
    {
      regulator: "OJK (Bank Umum)",
      frequency: "Peningkatan kapasitas berkelanjutan · contoh kontrol minimal 1 kali per tahun",
      scope:
        "Untuk Bank Umum, SEOJK 29/SEOJK.03/2022 mencantumkan program cybersecurity awareness minimal setahun sekali sebagai contoh kontrol budaya keamanan siber (Lampiran I butir 1.3.b) serta pengembangan kapasitas berkelanjutan termasuk Direksi, Komisaris, dan manajemen sesuai peran (Lampiran II bagian 3.2.f–3.2.g).",
      caveat:
        "SEOJK final tidak menetapkan angka minimum pelatihan 2 kali setahun; frekuensi lebih sering (mis. simulasi phishing 2–4x/tahun) merupakan rekomendasi praktik pengelolaan risiko.",
      references: [
        {
          label: "SEOJK 29/SEOJK.03/2022, Lampiran I butir 1.3.b & Lampiran II 3.2.f–g",
          url: URLS.seojk29_2022,
        },
      ],
    },
  ],
};

const PROGRAM_REQUIREMENT_DETAILS: Record<string, ProgramTrainingRequirementDetail> = {
  "GRC-C08": APU_PPT_DETAIL,
  "GRC-C19": APU_PPT_DETAIL,
  "GRC-C20": APU_PPT_DETAIL,
  "GRC-C18": CONSUMER_PROTECTION_DETAIL,
  "GRC-C22": CONSUMER_PROTECTION_DETAIL,
  "GRC-R24": SMR_REFRESHMENT_DETAIL,
  "GRC-R25": SMR_REFRESHMENT_DETAIL,
  "GRC-C23": {
    requirement: "annual",
    badgeLabel: "Wajib Tahunan — Pengurus PPDP",
    notices: [
      {
        regulator: "OJK (Industri PPDP)",
        frequency: "Pemeliharaan kompetensi minimal 1 kali per tahun",
        scope:
          "Direksi, Dewan Komisaris, dan Dewan Pengawas Syariah pada Perusahaan Perasuransian, Lembaga Penjamin, Dana Pensiun, serta lembaga khusus PPDP wajib memenuhi keberlanjutan/pemeliharaan kompetensi minimal sekali setahun (dapat menggunakan bukti kegiatan pengembangan kompetensi relevan, sertifikat, maupun publikasi karya tulis sesuai ketentuan).",
        references: [{ label: "POJK 34/2024 & SEOJK 12/SEOJK.05/2025", url: URLS.pojk34_2024 }],
      },
    ],
  },
  "GRC-C12": ANTI_FRAUD_DETAIL,
  "GRC-C21": ANTI_FRAUD_DETAIL,
  "OPX-13": ANTI_FRAUD_DETAIL,
  "DTC-17": CYBER_AWARENESS_DETAIL,
  "DTC-29": CYBER_AWARENESS_DETAIL,
  "DTC-30": CYBER_AWARENESS_DETAIL,
  "DTC-28": {
    requirement: "supporting",
    badgeLabel: "Mendukung Program Tahunan",
    notices: [
      {
        regulator: "OJK & Bank Indonesia",
        frequency: "Pengujian keamanan siber berbasis skenario minimal 1 kali per tahun",
        scope:
          "POJK 11/POJK.03/2022 menetapkan pengujian keamanan siber berdasarkan skenario minimal 1 kali dalam 1 tahun, selaras SEOJK 29/SEOJK.03/2022, PBI 2/2024, dan PADG 24/2024 (meliputi Cyber Crisis Tabletop Exercise, Ransomware Simulation, Data Breach Response, dan Cyber Recovery).",
        caveat:
          "Pelatihan kelas saja belum tentu memenuhi kewajiban pengujian. Program perlu dirancang dan dijalankan sebagai pengujian berbasis skenario lengkap dengan dokumentasi, evaluasi (After-Action Review), dan tindak lanjut.",
        references: [
          { label: "SEOJK 29/SEOJK.03/2022", url: URLS.seojk29_2022 },
          { label: "PADG 24/2024 Pasal 13", url: URLS.padg24_2024 },
          { label: "Perubahan PADG 29/2026", url: URLS.padg29_2026 },
        ],
      },
    ],
  },
  "OPX-24": {
    requirement: "supporting",
    badgeLabel: "Mendukung Program Tahunan",
    notices: [
      {
        regulator: "Bank Indonesia",
        frequency: "Pelatihan berkala operasional, TI & keamanan sistem pembayaran",
        scope:
          "Mendukung kewajiban pelatihan berkala bagi peserta BI-FAST (PADG 14/2025) serta pelatihan operasional, TI, dan keamanan bagi peserta BI-RTGS (PADG 24/2025).",
        references: [{ label: "Ketentuan Sistem Pembayaran BI (PBI 5/2024 & PADG terkait)", url: URLS.pbi5_2024 }],
      },
    ],
  },
  "TFB-05": {
    requirement: "certification",
    badgeLabel: "Persiapan Sertifikasi BI",
    notices: [
      {
        regulator: "Bank Indonesia",
        frequency: "Sertifikat aktif sesuai peran dan tingkatan",
        scope:
          "Program pengembangan untuk dealer dan calon dealer. Peserta yang tercakup wajib memenuhi ketentuan Sertifikasi Tresuri melalui penyelenggara sertifikasi sesuai ketentuan BI.",
        references: [
          {
            label: "PADG 17/2026 tentang Penguatan Kualitas Pelaku PUVA",
            url: URLS.padg17_2026,
          },
        ],
      },
    ],
  },
  "OPX-23": {
    requirement: "certification",
    badgeLabel: "Persiapan Sertifikasi BI",
    notices: [
      {
        regulator: "Bank Indonesia",
        frequency: "Pelatihan berbasis kompetensi & sertifikasi (batas pemenuhan tertentu: 31 Des 2026)",
        scope:
          "Mendukung kesiapan SDM pelaku sistem pembayaran memenuhi kewajiban Standardisasi Kompetensi Bidang Sistem Pembayaran (PBI 5/2024, PADG 17/2024, Pedoman PBK v4/2025). Batas waktu pemenuhan sertifikat PBK dan/atau sertifikat kompetensi bagi kelompok SDM tertentu yang menjabat sebelum PBI berlaku adalah 31 Desember 2026.",
        caveat:
          "Program ini tidak otomatis merupakan pelatihan wajib tahunan untuk setiap pegawai. Pemenuhan sertifikasi resmi PBK dilaksanakan melalui lembaga penyelenggara sesuai persyaratan Bank Indonesia.",
        references: [
          { label: "PBI 5/2024 Standardisasi Kompetensi SP", url: URLS.pbi5_2024 },
          { label: "PADG 17/2024 Pelaksanaan Standardisasi Kompetensi SP", url: URLS.padg17_2024 },
        ],
      },
    ],
  },
};

const COMPLEMENTARY_TRAINING_NOTES: Record<string, ComplementaryTrainingNote> = {
  "CXS-07": {
    badgeLabel: "Pelengkap Pelindungan Konsumen",
    regulator: "OJK",
    scope:
      "Dapat melengkapi materi layanan pengaduan untuk kewajiban pelatihan Pelindungan Konsumen PUJK (minimal sekali setahun bagi pegawai fungsi/unit Pelindungan Konsumen, minimal sekali dalam masa kerja bagi pegawai lainnya, serta evaluasi dan penyempurnaan materi/metode layanan pengaduan).",
    references: [{ label: "POJK 22/2023 Pasal 91 ayat 1–7", url: URLS.pojk22_2023 }],
    primaryProgram: {
      code: "GRC-C18",
      title: "Market Conduct & Consumer Protection",
      slug: "grc-c18-market-conduct-consumer-protection",
    },
  },
  "OPX-05": {
    badgeLabel: "Acuan Kompetensi Sistem Pembayaran BI",
    regulator: "Bank Indonesia",
    frequency: "Pelatihan berbasis kompetensi & sertifikasi (batas pemenuhan tertentu: 31 Des 2026)",
    scope:
      "Relevan dengan kewajiban pemenuhan kompetensi SDM pelaku sistem pembayaran berdasarkan PBI 5/2024 dan PADG 17/2024. Untuk program persiapan terfokus, lihat OPX-23.",
    caveat:
      "Program ini bukan otomatis pelatihan wajib tahunan untuk setiap pegawai. Pemenuhan sertifikasi resmi PBK harus memperhatikan persyaratan lembaga penyelenggara sesuai ketentuan Bank Indonesia.",
    references: [
      { label: "PBI 5/2024 Standardisasi Kompetensi SP", url: URLS.pbi5_2024 },
      { label: "PADG 17/2024 Pelaksanaan Standardisasi Kompetensi SP", url: URLS.padg17_2024 },
    ],
    primaryProgram: {
      code: "OPX-23",
      title: "Payment System Competency & BI PBK Readiness (PBI 5/2024)",
      slug: "opx-23-payment-system-competency-bi-pbk-readiness",
    },
  },
  "OPX-08": {
    badgeLabel: "Acuan Pelatihan Berkala Sistem Pembayaran BI",
    regulator: "Bank Indonesia",
    frequency: "Pelatihan berkala operasional, TI & keamanan",
    scope:
      "Mendukung operasional peserta BI-FAST (PADG 14/2025) dan BI-RTGS (PADG 24/2025). Untuk fokus keamanan operasional & ketahanan layanan, lihat OPX-24.",
    references: [
      { label: "Ketentuan Sistem Pembayaran BI (PADG 14/2025 & PADG 24/2025)", url: URLS.pbi5_2024 },
    ],
    primaryProgram: {
      code: "OPX-24",
      title: "BI-FAST & BI-RTGS Operational Security & Resilience",
      slug: "opx-24-bi-fast-bi-rtgs-operational-security-resilience",
    },
  },
  "DTC-22": {
    badgeLabel: "Pendukung Pengujian Keamanan Siber",
    regulator: "OJK & Bank Indonesia",
    frequency: "Pengujian keamanan siber berbasis skenario minimal 1 kali per tahun (POJK 11/2022)",
    scope:
      "Mendukung kesiapan tim penanganan insiden, IT Security, SOC, dan CSIRT sesuai POJK 11/POJK.03/2022, SEOJK 29/SEOJK.03/2022, PBI 2/2024, dan PADG 24/2024. Untuk latihan simulasi skenario terstruktur, lihat DTC-28.",
    caveat:
      "Pelatihan kelas saja belum tentu memenuhi kewajiban pengujian. Untuk pemenuhan pengujian, kegiatan perlu dirancang sebagai latihan/pengujian berbasis skenario (tabletop/drill) lengkap dengan dokumentasi, evaluasi, dan tindak lanjut.",
    references: [
      { label: "SEOJK 29/SEOJK.03/2022", url: URLS.seojk29_2022 },
      { label: "PADG 24/2024 Pasal 13", url: URLS.padg24_2024 },
    ],
    primaryProgram: {
      code: "DTC-28",
      title: "Cyber Crisis Tabletop Exercise & Incident Simulation",
      slug: "dtc-28-cyber-crisis-tabletop-exercise-incident-simulation",
    },
  },
};

export const ANNUAL_TRAINING_MATRIX: AnnualTrainingMatrixRow[] = [
  {
    category: "annual",
    obligationClass: "A",
    regulator: "OJK",
    topic: "APU, PPT & PPPSPM",
    scope:
      "Penyedia Jasa Keuangan (PJK) yang tercakup wajib melatih pejabat dan/atau pegawai sesuai kebutuhan, minimal sekali setahun, dan dapat ditingkatkan sesuai profil risiko serta kompleksitas usaha. Pasal 8 juga menyoroti unit kerja terkait dan pegawai baru.",
    programCodes: ["GRC-C19", "GRC-C08", "GRC-C20"],
    relatedCodes: ["GRC-C09", "GRC-C10", "GRC-C11"],
    tagLabel: "Wajib Tahunan",
    references: [{ label: "POJK 8/2023 Pasal 8 dan 72", url: URLS.pojk8_2023 }],
    additionalNote: {
      text: "Dasar frekuensi tahunan tetap OJK. Ketentuan BI untuk penyelenggara nonbank yang tercakup menggunakan frekuensi berkesinambungan.",
      references: [{ label: "PBI 10/2024 Pasal 10 huruf c", url: URLS.pbi10_2024 }],
    },
  },
  {
    category: "annual",
    obligationClass: "A",
    regulator: "OJK",
    topic: "Pelindungan konsumen & penanganan pengaduan",
    scope:
      "Pelaku Usaha Jasa Keuangan (PUJK) wajib melatih pegawai fungsi atau unit Pelindungan Konsumen minimal sekali setahun, serta pegawai di luar fungsi tersebut minimal sekali dalam masa kerja. Termasuk kewajiban evaluasi pelatihan layanan pengaduan dan penyempurnaan materi/metode berdasarkan hasil evaluasi.",
    programCodes: ["GRC-C22", "GRC-C18"],
    complementaryCode: "CXS-07",
    complementaryNote: "Dapat melengkapi materi layanan pengaduan.",
    tagLabel: "Wajib Tahunan — Unit Pelindungan Konsumen",
    references: [{ label: "POJK 22/2023 Pasal 91 ayat 1–7", url: URLS.pojk22_2023 }],
  },
  {
    category: "annual",
    obligationClass: "A",
    regulator: "OJK",
    topic: "Refreshment Sertifikasi Manajemen Risiko Bank Umum",
    scope:
      "Wajib pemeliharaan kompetensi minimal 1 kali dalam 1 tahun setelah sertifikat diterbitkan bagi pemegang Sertifikat Manajemen Risiko (Direksi, Komisaris, pejabat, dan pegawai terkait).",
    programCodes: ["GRC-R24", "GRC-R25"],
    relatedCodes: ["GRC-R02", "GRC-R03", "GRC-R08", "GRC-R16", "TFB-24"],
    tagLabel: "Wajib Tahunan — Pemeliharaan SMR",
    references: [{ label: "POJK 24/2022 & SEOJK 28/SEOJK.03/2022", url: URLS.pojk24_2022 }],
    additionalNote: {
      text: "Catatan penting: tidak semua seminar manajemen risiko otomatis memenuhi persyaratan pemeliharaan sertifikasi. Penyelenggaraan dan pengakuannya harus memenuhi ketentuan yang berlaku, termasuk koordinasi dengan lembaga sertifikasi terkait apabila diperlukan.",
      references: [],
    },
  },
  {
    category: "annual",
    obligationClass: "A",
    regulator: "OJK (PPDP)",
    topic: "Pemeliharaan Kompetensi Direksi, Komisaris & DPS — Industri PPDP",
    scope:
      "Direksi, Dewan Komisaris, dan Dewan Pengawas Syariah pada Perusahaan Perasuransian, Lembaga Penjamin, Dana Pensiun, serta lembaga khusus PPDP wajib memenuhi pemeliharaan kompetensi minimal sekali setahun (dapat berupa kegiatan pengembangan kompetensi relevan, sertifikat, maupun publikasi karya tulis sesuai ketentuan).",
    programCodes: ["GRC-C23"],
    relatedCodes: ["GRC-C02", "GRC-R02", "ISB-07"],
    tagLabel: "Wajib Tahunan — Pengurus PPDP",
    references: [{ label: "POJK 34/2024 & SEOJK 12/SEOJK.05/2025", url: URLS.pojk34_2024 }],
  },
  {
    category: "supporting",
    obligationClass: "A",
    regulator: "OJK",
    topic: "Edukasi dan pengembangan kompetensi anti-fraud",
    scope:
      "LJK yang tercakup wajib melakukan edukasi dan pengembangan kompetensi pihak internal serta edukasi dan/atau sosialisasi pihak eksternal atas kebijakan anti-fraud minimal sekali setahun dengan kerangka 4 pilar (pencegahan, deteksi, investigasi, pemantauan). Kegiatannya perlu mencakup kebijakan anti-fraud lembaga.",
    programCodes: ["GRC-C21", "GRC-C12", "OPX-13"],
    relatedCodes: ["GRC-C13", "GRC-C14", "GRC-C15", "GRC-C16"],
    tagLabel: "Mendukung Program Tahunan",
    references: [{ label: "POJK 12/2024 Pasal 7 dan Lampiran I", url: URLS.pojk12_2024 }],
  },
  {
    category: "supporting",
    obligationClass: "B",
    regulator: "BI & OJK",
    topic: "Peningkatan budaya keamanan sistem informasi, ketahanan siber (KKS) & pengujian skenario",
    scope:
      "Penyelenggara dalam cakupan BI wajib menjalankan program budaya KKS minimal sekali setahun dalam bentuk awareness, pelatihan, dan/atau edukasi (internal, pihak ketiga, konsumen). Untuk Bank Umum, POJK 11/2022 juga menetapkan pengujian keamanan siber berbasis skenario minimal 1 kali setahun, sementara SEOJK 29/2022 mengarahkan peningkatan kapasitas berkelanjutan termasuk Direksi dan Komisaris.",
    programCodes: ["DTC-17", "DTC-28", "DTC-29", "DTC-30"],
    relatedCodes: ["DTC-18", "DTC-22", "DTC-23", "GRC-R22"],
    tagLabel: "Mendukung Program Tahunan",
    references: [
      { label: "PADG 24/2024 Pasal 13", url: URLS.padg24_2024 },
      { label: "Perubahan PADG 29/2026", url: URLS.padg29_2026 },
    ],
    additionalNote: {
      text: "SEOJK final tidak menetapkan angka minimum pelatihan 2 kali setahun (frekuensi 1–4x/tahun merupakan praktik pengelolaan risiko). Untuk POJK 11/2022, pelatihan saja belum tentu memenuhi kewajiban pengujian tanpa skenario, dokumentasi, evaluasi, dan tindak lanjut.",
      references: [
        {
          label: "SEOJK 29/SEOJK.03/2022, Lampiran I 1.3.b & Lampiran II 3.2.f–g",
          url: URLS.seojk29_2022,
        },
      ],
    },
  },
];

export const BI_REGULATORY_TRAINING_SUMMARY: BiRegulatoryTrainingItem[] = [
  {
    no: 1,
    program: "APU, PPT & PPPSPM",
    regulation: "PBI No. 10 Tahun 2024",
    provision: "Pelatihan berkesinambungan bagi penyelenggara nonbank dalam cakupan PBI.",
    programCodes: ["GRC-C19", "GRC-C08", "GRC-C20"],
    references: [{ label: "PBI 10/2024 Pasal 10 huruf c", url: URLS.pbi10_2024 }],
  },
  {
    no: 2,
    program: "Cybersecurity & Ketahanan Siber (KKS)",
    regulation: "PBI No. 2 Tahun 2024, PADG No. 24 Tahun 2024 & PADG No. 29 Tahun 2026",
    provision:
      "Program peningkatan budaya keamanan sistem informasi dan ketahanan siber minimal 1 kali setahun (awareness, pelatihan, dan/atau edukasi).",
    programCodes: ["DTC-17", "DTC-28", "DTC-29", "DTC-30"],
    references: [
      { label: "PADG 24/2024 Pasal 13", url: URLS.padg24_2024 },
      { label: "Perubahan PADG 29/2026", url: URLS.padg29_2026 },
    ],
  },
  {
    no: 3,
    program: "BI-FAST Operational & Security",
    regulation: "PADG No. 14 Tahun 2025",
    provision: "Pelatihan berkala bagi peserta BI-FAST.",
    programCodes: ["OPX-24", "OPX-08"],
    references: [],
  },
  {
    no: 4,
    program: "BI-RTGS Operational & Security",
    regulation: "PADG No. 24 Tahun 2025",
    provision: "Pelatihan operasional, TI, dan keamanan bagi peserta BI-RTGS.",
    programCodes: ["OPX-24", "OPX-08"],
    references: [],
  },
  {
    no: 5,
    program: "Standardisasi Kompetensi Sistem Pembayaran",
    regulation: "PBI No. 5 Tahun 2024 & PADG No. 17 Tahun 2024 (Pedoman PBK v4/2025)",
    provision:
      "Pelatihan berbasis kompetensi (PBK) dan sertifikasi; batas pemenuhan sertifikat bagi kelompok SDM tertentu yang telah menjabat sebelum PBI berlaku adalah 31 Desember 2026.",
    programCodes: ["OPX-23", "OPX-05"],
    references: [
      { label: "PBI 5/2024", url: URLS.pbi5_2024 },
      { label: "PADG 17/2024", url: URLS.padg17_2024 },
    ],
    note: "Bukan otomatis pelatihan wajib tahunan untuk setiap pegawai; penyelenggaraan sertifikasi PBK mengikuti persyaratan lembaga penyelenggara sesuai ketentuan BI.",
  },
  {
    no: 6,
    program: "Sertifikasi Tresuri Pelaku PUVA",
    regulation: "PADG No. 17 Tahun 2026",
    provision:
      "Sertifikat aktif sesuai peran dan tingkatan bagi dealer dan calon dealer melalui penyelenggara sertifikasi sesuai ketentuan BI.",
    programCodes: ["TFB-05"],
    references: [{ label: "PADG 17/2026", url: URLS.padg17_2026 }],
  },
];

export const REGULATORY_SUPPORTING_THEMES: RegulatorySupportingTheme[] = [
  { no: 1, theme: "Good Corporate Governance", regulation: "POJK 17 Tahun 2023", recommendedFrequency: "Tahunan (usulan)", programCodes: ["GRC-C01", "GRC-C02"] },
  { no: 2, theme: "Compliance & Regulatory Update", regulation: "POJK 46/POJK.03/2017", recommendedFrequency: "Tahunan (usulan)", programCodes: ["GRC-C03", "GRC-C04"] },
  { no: 3, theme: "Enterprise Risk Management", regulation: "POJK 18/POJK.03/2016", recommendedFrequency: "Tahunan (usulan)", programCodes: ["GRC-R02"] },
  { no: 4, theme: "Internal Audit & Risk-Based Audit", regulation: "POJK 1/POJK.03/2019", recommendedFrequency: "Tahunan (usulan)", programCodes: ["IAC-01", "IAC-02"] },
  { no: 5, theme: "Business Continuity Management", regulation: "POJK 11/POJK.03/2022", recommendedFrequency: "Tahunan (usulan)", programCodes: ["GRC-R21"] },
  { no: 6, theme: "Disaster Recovery & Crisis Management", regulation: "POJK 11/POJK.03/2022", recommendedFrequency: "Tahunan (usulan)", programCodes: ["DTC-23", "GRC-R22"] },
  { no: 7, theme: "Personal Data Protection", regulation: "UU 27 Tahun 2022 & regulasi TI sektoral", recommendedFrequency: "Tahunan (usulan)", programCodes: ["GRC-C17"] },
  { no: 8, theme: "Sustainable Finance", regulation: "POJK 51/POJK.03/2017", recommendedFrequency: "Tahunan (usulan)", programCodes: ["SBC-01", "SBC-03"] },
  { no: 9, theme: "Climate Risk Management & CRMS", regulation: "Ketentuan & Panduan CRMS OJK", recommendedFrequency: "Tahunan (usulan)", programCodes: ["SBC-07", "SBC-08"] },
  { no: 10, theme: "Bank Recovery Plan", regulation: "POJK 5 Tahun 2024", recommendedFrequency: "Tahunan (usulan)", programCodes: ["GRC-R20"] },
  { no: 11, theme: "Liquidity Risk, LCR, NSFR & ILAAP", regulation: "Ketentuan prudensial terkait", recommendedFrequency: "Tahunan (usulan)", programCodes: ["GRC-R11"] },
  { no: 12, theme: "ICAAP & Stress Testing", regulation: "Ketentuan manajemen risiko & permodalan", recommendedFrequency: "Tahunan (usulan)", programCodes: ["TFB-24", "GRC-R16"] },
  { no: 13, theme: "Sharia Governance & Compliance", regulation: "POJK 2/2024 & ketentuan syariah", recommendedFrequency: "Tahunan (usulan)", programCodes: ["ISB-07", "ISB-08"] },
  { no: 14, theme: "Credit Risk & Collateral Management", regulation: "Ketentuan manajemen risiko & kualitas aset", recommendedFrequency: "Tahunan (usulan)", programCodes: ["GRC-R09", "SBG-L13"] },
  { no: 15, theme: "Internal Control & ICOFR", regulation: "Ketentuan tata kelola & pengendalian intern", recommendedFrequency: "Tahunan (usulan)", programCodes: ["IAC-14"] },
];

export const SECTORAL_TRAINING_BUDGET_MANDATES: SectoralTrainingBudgetMandate[] = [
  {
    sectorKey: "bank-umum",
    sector: "Bank Umum",
    percentage: "3,5%",
    rate: 0.035,
    regulation: "POJK 24 Tahun 2022",
    basis: "Total realisasi beban gaji kotor tahun sebelumnya",
    url: URLS.pojk24_2022,
  },
  {
    sectorKey: "ppdp",
    sector: "Industri PPDP (Asuransi, Penjaminan & Dana Pensiun)",
    percentage: "3,5%",
    rate: 0.035,
    regulation: "POJK 34 Tahun 2024",
    basis: "Realisasi beban pegawai dan pengurus tahun sebelumnya",
    url: URLS.pojk34_2024,
  },
  {
    sectorKey: "bpr-bprs",
    sector: "BPR dan BPRS",
    percentage: "3%",
    rate: 0.03,
    regulation: "POJK 19 Tahun 2023",
    basis: "Total beban tenaga kerja tahun sebelumnya",
    url: URLS.pojk19_2023,
  },
  {
    sectorKey: "pvml",
    sector: "PVML Tertentu (Pembiayaan, Modal Ventura, LKM & LJK Lainnya)",
    percentage: "2,5%",
    rate: 0.025,
    regulation: "POJK 43 Tahun 2024",
    basis: "Total beban tenaga kerja tahun berjalan",
    url: URLS.pojk43_2024,
    note: "Angka 2,5% tidak berlaku seragam untuk seluruh kategori LKM.",
  },
];

export const ANTI_FRAUD_FOUR_PILLARS: AntiFraudPillarItem[] = [
  {
    no: "01",
    title: "Pencegahan",
    description: "Awareness, identifikasi kerawanan, dan Know Your Employee (KYE).",
  },
  {
    no: "02",
    title: "Deteksi",
    description: "Red flags transaksi/perilaku, whistleblowing, dan mekanisme deteksi fraud.",
  },
  {
    no: "03",
    title: "Investigasi",
    description: "Investigasi, pelaporan fraud ke regulator, dan pengenaan sanksi.",
  },
  {
    no: "04",
    title: "Pemantauan",
    description: "Evaluasi efektivitas, tindak lanjut, dan perbaikan pengendalian intern.",
  },
];

export const CYBERSECURITY_PRACTICE_FREQUENCIES: CybersecurityFrequencyItem[] = [
  { program: "Cybersecurity Awareness seluruh pegawai", recommendedFrequency: "1–2 kali setahun" },
  { program: "Phishing Awareness & Simulation", recommendedFrequency: "2–4 kali setahun" },
  { program: "Cybersecurity for Board of Directors", recommendedFrequency: "1 kali setahun" },
  { program: "Cyber Incident Response Training", recommendedFrequency: "1–2 kali setahun" },
  { program: "Secure Coding Training", recommendedFrequency: "1–2 kali setahun" },
  { program: "Data Protection & Information Security", recommendedFrequency: "1 kali setahun" },
  { program: "Cyber Crisis Management", recommendedFrequency: "1 kali setahun" },
];

export const CYBER_SCENARIO_EXERCISES: CyberScenarioExerciseItem[] = [
  { program: "Cyber Crisis Tabletop Exercise", target: "Direksi dan manajemen" },
  { program: "Ransomware Incident Simulation", target: "IT Security, SOC, dan CSIRT" },
  { program: "Data Breach Response Exercise", target: "DPO, Legal, Compliance, dan IT" },
  { program: "Cyber Incident Response Drill", target: "Tim penanganan insiden" },
  { program: "Cyber Recovery Simulation", target: "IT, BCM, dan operasional" },
  { program: "Executive Cyber Crisis Management", target: "Direksi dan Komisaris" },
];

export const ANNUAL_REGULATORY_CALENDAR_12M: AnnualRegulatoryCalendarItem[] = [
  { month: "Januari", program: "GCG & Regulatory Update", target: "Direksi dan pejabat", obligationClass: "C", programCodes: ["GRC-C01", "GRC-C03"] },
  { month: "Februari", program: "APU, PPT & PPPSPM", target: "Pegawai terkait, pegawai baru & manajemen", obligationClass: "A", programCodes: ["GRC-C19", "GRC-C08", "GRC-C20"] },
  { month: "Maret", program: "Anti-Fraud Awareness", target: "Pihak internal terkait", obligationClass: "A", programCodes: ["GRC-C21", "GRC-C12", "OPX-13"] },
  { month: "April", program: "Cybersecurity Awareness & Phishing", target: "Seluruh pegawai & Direksi", obligationClass: "B", programCodes: ["DTC-17", "DTC-30", "DTC-29"] },
  { month: "Mei", program: "Pelindungan Konsumen", target: "Unit Pelindungan Konsumen & layanan", obligationClass: "A", programCodes: ["GRC-C22", "GRC-C18", "CXS-07"] },
  { month: "Juni", program: "Risk Management Refreshment", target: "Pemegang Sertifikat Manajemen Risiko", obligationClass: "A", programCodes: ["GRC-R24", "GRC-R25"] },
  { month: "Juli", program: "Personal Data Protection", target: "Pegawai terkait (DPO, IT, Legal, Bisnis)", obligationClass: "C", programCodes: ["GRC-C17"] },
  { month: "Agustus", program: "BCM & Disaster Recovery", target: "Tim BCM dan IT", obligationClass: "C", programCodes: ["GRC-R21", "DTC-23"] },
  { month: "September", program: "Fraud Investigation & AML Advanced", target: "Compliance, Anti-Fraud, dan Audit", obligationClass: "A", programCodes: ["GRC-C14", "GRC-C09", "GRC-C11"] },
  { month: "Oktober", program: "Cyber Crisis Tabletop Exercise", target: "Direksi, IT Security, dan BCM", obligationClass: "C", programCodes: ["DTC-28", "DTC-22", "GRC-R22"] },
  { month: "November", program: "Sustainable Finance & Climate Risk", target: "Manajemen dan Risk Management", obligationClass: "C", programCodes: ["SBC-01", "SBC-07"] },
  { month: "Desember", program: "Annual Competency Assessment & Evaluation", target: "HRD dan Compliance", obligationClass: "C", programCodes: ["LHP-22", "GRC-C07"] },
];

export const FIVE_PRIORITY_ANNUAL_PROGRAMS: PriorityAnnualProgramItem[] = [
  {
    priority: 1,
    program: "APU, PPT & PPPSPM",
    targetMarket: "Bank dan PJK terkait",
    regulation: "POJK 8/2023 Pasal 8 & 72 · PBI 10/2024",
    programCodes: ["GRC-C19", "GRC-C08", "GRC-C20"],
  },
  {
    priority: 2,
    program: "Anti-Fraud Awareness & Strategy",
    targetMarket: "Bank dan LJK terkait",
    regulation: "POJK 12/2024 Pasal 7 & Lampiran I",
    programCodes: ["GRC-C21", "GRC-C12", "OPX-13"],
  },
  {
    priority: 3,
    program: "Pelindungan Konsumen & Pengaduan",
    targetMarket: "PUJK (Unit Pelindungan Konsumen)",
    regulation: "POJK 22/2023 Pasal 91 ayat 1–7",
    programCodes: ["GRC-C22", "GRC-C18", "CXS-07"],
  },
  {
    priority: 4,
    program: "Risk Management Refreshment",
    targetMarket: "Pemegang Sertifikat Manajemen Risiko Bank Umum",
    regulation: "POJK 24/2022 & SEOJK 28/SEOJK.03/2022",
    programCodes: ["GRC-R24", "GRC-R25"],
  },
  {
    priority: 5,
    program: "Executive Competency Refreshment (PPDP)",
    targetMarket: "Direksi, Komisaris & DPS Asuransi, Penjaminan & Dapen",
    regulation: "POJK 34/2024 & SEOJK 12/SEOJK.05/2025",
    programCodes: ["GRC-C23", "GRC-C02"],
  },
];

export function getProgramTrainingRequirement(code: string): ProgramTrainingRequirementDetail | null {
  return PROGRAM_REQUIREMENT_DETAILS[code] ?? null;
}

export function getComplementaryTrainingNote(code: string): ComplementaryTrainingNote | null {
  return COMPLEMENTARY_TRAINING_NOTES[code] ?? null;
}

export function getTrainingRequirement(code: string): TrainingRequirement | null {
  return PROGRAM_REQUIREMENT_DETAILS[code]?.requirement ?? null;
}

export function getTrainingRequirementLabel(
  requirement: TrainingRequirement,
  programCode?: string
): string {
  if (programCode && PROGRAM_REQUIREMENT_DETAILS[programCode]) {
    return PROGRAM_REQUIREMENT_DETAILS[programCode].badgeLabel;
  }
  return TRAINING_REQUIREMENTS[requirement].label;
}

export function hasBiApuRequirement(code: string): boolean {
  return BI_APU_TOPIC_CODES.includes(code);
}

export function trainingRequirementCodes(filter?: string): string[] | undefined {
  if (filter === "annual" || filter === "supporting" || filter === "certification") {
    return PROGRAM_CODES[filter];
  }
  if (filter === "bi") {
    return [
      ...BI_APU_TOPIC_CODES,
      ...BI_KKS_TOPIC_CODES,
      "OPX-24",
      ...PROGRAM_CODES.certification,
    ];
  }
  if (filter === "all") {
    return [...PROGRAM_CODES.annual, ...PROGRAM_CODES.supporting, ...PROGRAM_CODES.certification];
  }
}

export function trainingRequirementSearchCodes(query: string): string[] | undefined {
  const normalized = query.toLowerCase().replace(/[-\s]+/g, " ").trim();
  if (
    [
      "mandatory bi",
      "mandatory training bi",
      "pelatihan wajib bi",
      "wajib bi",
      "ketentuan bi",
      "bank indonesia",
    ].includes(normalized)
  ) {
    return trainingRequirementCodes("bi");
  }
  if (["sertifikasi tresuri", "sertifikasi bi", "padg 17/2026"].includes(normalized)) {
    return ["TFB-05"];
  }
  if (["pbi 10/2024"].includes(normalized)) {
    return BI_APU_TOPIC_CODES;
  }
  if (
    ["padg 24/2024", "padg 29/2026", "pbi 2/2024", "kks", "ketahanan siber bi"].includes(normalized)
  ) {
    return BI_KKS_TOPIC_CODES;
  }
  if (
    [
      "pbi 5/2024",
      "padg 17/2024",
      "standardisasi kompetensi sistem pembayaran",
      "pbk sistem pembayaran",
    ].includes(normalized)
  ) {
    return BI_PAYMENT_SYSTEM_CODES;
  }
  if (["padg 14/2025", "padg 24/2025"].includes(normalized)) {
    return BI_PAYMENT_INFRA_CODES;
  }
  if (
    [
      "pojk 24/2022",
      "seojk 28/2022",
      "refreshment manajemen risiko",
      "refreshment sertifikasi manajemen risiko",
      "smr",
    ].includes(normalized)
  ) {
    return RISK_REFRESHMENT_CODES;
  }
  if (["pojk 34/2024", "seojk 12/2025", "ppdp"].includes(normalized)) {
    return ["GRC-C23"];
  }
  if (["tabletop", "tabletop exercise", "cyber crisis tabletop"].includes(normalized)) {
    return ["DTC-28"];
  }
  if (
    [
      "mandatory",
      "mandatory training",
      "pelatihan wajib",
      "wajib",
      "wajib tahunan",
      "pelatihan wajib tahunan",
      "mandatory annual training",
      "annual mandatory training",
      "setahun sekali",
    ].includes(normalized)
  ) {
    return PROGRAM_CODES.annual;
  }
  if (["mendukung program tahunan", "pendukung program tahunan"].includes(normalized)) {
    return PROGRAM_CODES.supporting;
  }
  if (["program tahunan"].includes(normalized)) {
    return [...PROGRAM_CODES.annual, ...PROGRAM_CODES.supporting];
  }
  if (["kepatuhan", "pelatihan kepatuhan"].includes(normalized)) {
    return trainingRequirementCodes("all");
  }
}
