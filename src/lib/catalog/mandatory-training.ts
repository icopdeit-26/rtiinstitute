export type TrainingRequirement = "annual" | "supporting";

const PROGRAM_CODES = {
  annual: ["GRC-C08"],
  supporting: ["GRC-C12", "OPX-13"],
} satisfies Record<TrainingRequirement, string[]>;

export const TRAINING_REQUIREMENTS = {
  annual: {
    label: "Wajib Tahunan",
    frequency: "Minimal 1 kali per tahun",
    scope: "Pelatihan APU, PPT, dan PPPSPM untuk pejabat dan/atau pegawai penyedia jasa keuangan sesuai kebutuhan dan profil risiko. Sesuaikan peserta dan cakupan materi dengan ketentuan yang berlaku.",
    reference: "POJK 8/2023 Pasal 72",
    url: "https://ojk.go.id/apu-ppt/id/peraturan/pojk/Documents/POJK%208-2023.pdf",
  },
  supporting: {
    label: "Pendukung Kepatuhan",
    frequency: "Ikuti kebijakan dan kebutuhan LJK",
    scope: "Mendukung penerapan strategi anti-fraud. Pilih peserta dan jadwal sesuai peran, risiko, dan kebijakan lembaga.",
    reference: "POJK 12/2024 tentang Strategi Anti Fraud",
    url: "https://ojk.go.id/en/regulasi/Pages/12-Tahun-2024-Penerapan-Strategi-Anti-Fraud-bagi-Lembaga-Jasa-Keuangan.aspx",
  },
} as const;

export function getTrainingRequirement(code: string): TrainingRequirement | null {
  if (PROGRAM_CODES.annual.includes(code)) return "annual";
  if (PROGRAM_CODES.supporting.includes(code)) return "supporting";
  return null;
}

export function trainingRequirementCodes(filter?: string): string[] | undefined {
  if (filter === "annual" || filter === "supporting") return PROGRAM_CODES[filter];
  if (filter === "all") return [...PROGRAM_CODES.annual, ...PROGRAM_CODES.supporting];
}

export function trainingRequirementSearchCodes(query: string): string[] | undefined {
  const normalized = query.toLowerCase().replace(/[-\s]+/g, " ").trim();
  if (["mandatory", "mandatory training", "pelatihan wajib", "wajib", "wajib tahunan", "pelatihan wajib tahunan", "mandatory annual training", "annual mandatory training", "setahun sekali"].includes(normalized)) {
    return PROGRAM_CODES.annual;
  }
  if (["kepatuhan", "pelatihan kepatuhan"].includes(normalized)) return trainingRequirementCodes("all");
}
