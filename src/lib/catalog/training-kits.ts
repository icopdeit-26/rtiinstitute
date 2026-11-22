import type { AssetVisibility, TrainingAssetCategory } from "@prisma/client";

export interface SyllabusSession {
  day: string;
  sessionNo: number;
  timeRange: string;
  title: string;
  subtopics: string[];
  method: string;
  facilitatorNote?: string;
}

export interface TrainingChecklist {
  roomSetup: string[];
  softwareTools: string[];
  participantPrework: string[];
  evaluationTools: string[];
}

export interface TrainingAssetDTO {
  id: string;
  programId: string;
  category: TrainingAssetCategory;
  title: string;
  description: string | null;
  fileUrl: string | null;
  fileName: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  versionLabel: string;
  visibility: AssetVisibility;
  createdAt: string;
}

export const ASSET_CATEGORY_META: Record<
  TrainingAssetCategory,
  { label: string; group: "materi" | "tools"; badgeColor: string; helper: string }
> = {
  SYLLABUS: {
    label: "Silabus / Outline Resmi",
    group: "materi",
    badgeColor: "#2458A6",
    helper: "Dokumen silabus PDF/DOCX, jadwal sesi, dan ringkasan kompetensi",
  },
  SLIDE_DECK: {
    label: "Materi Presentasi (Slide)",
    group: "materi",
    badgeColor: "#1D4ED8",
    helper: "Deck presentasi trainer (PPTX / PDF)",
  },
  WORKBOOK: {
    label: "Workbook & Handout Peserta",
    group: "materi",
    badgeColor: "#0E7490",
    helper: "Buku kerja latihan peserta dan modul bacaan",
  },
  CASE_STUDY: {
    label: "Studi Kasus & Simulasi",
    group: "materi",
    badgeColor: "#6D28D9",
    helper: "Skenario kasus perbankan/keuangan & roleplay brief",
  },
  TOOL_TEMPLATE: {
    label: "Tools & Template Kertas Kerja",
    group: "tools",
    badgeColor: "#168B83",
    helper: "Model Excel, RCM, kalkulator, checklist kepatuhan siap pakai",
  },
  ASSESSMENT: {
    label: "Pre-Test, Post-Test & Rubrik",
    group: "tools",
    badgeColor: "#B45309",
    helper: "Instrumen evaluasi Level 1–2, kuis, dan rubrik studi kasus",
  },
  FACILITATOR_GUIDE: {
    label: "Panduan Trainer & Setup Kelas",
    group: "tools",
    badgeColor: "#9F1239",
    helper: "Facilitator notes, kebutuhan alat bantu kelas & perangkat lunak",
  },
  OTHER_KIT: {
    label: "Perangkat Training Lainnya",
    group: "tools",
    badgeColor: "#334155",
    helper: "Template Action Plan 30-60-90 hari, e-sertifikat, atau toolkit tambahan",
  },
};

export const VISIBILITY_META: Record<AssetVisibility, { label: string; desc: string }> = {
  INTERNAL_ONLY: {
    label: "Internal Tim RTI",
    desc: "Hanya dapat diakses tim internal & trainer di panel admin",
  },
  CLIENT_PORTAL: {
    label: "Portal Klien",
    desc: "Tersedia untuk klien/peserta kelas yang terdaftar",
  },
  PUBLIC_PREVIEW: {
    label: "Preview Publik",
    desc: "Dapat dilihat/diunduh sebagai pratinjau di halaman detail program",
  },
};

export function buildDefaultSyllabusFromProgram(params: {
  titleId: string;
  days: number;
  topics: string[];
  method: string;
}): SyllabusSession[] {
  const totalDays = Math.max(1, Math.round(params.days || 1));
  const topics =
    params.topics.length > 0
      ? params.topics
      : [
          `Konteks Strategis & Regulasi ${params.titleId}`,
          "Metodologi & Kerangka Kerja Praktis",
          "Bedah Studi Kasus & Simulasi",
          "Penyusunan Deliverable & Action Plan",
        ];

  const timeSlots = ["08.30 – 10.15", "10.30 – 12.15", "13.15 – 15.00", "15.15 – 16.45"];
  const sessions: SyllabusSession[] = [];
  let seq = 1;

  for (let d = 1; d <= totalDays; d++) {
    const startTopicIdx = Math.floor(((d - 1) * topics.length) / totalDays);
    const endTopicIdx = Math.max(
      startTopicIdx + 1,
      Math.floor((d * topics.length) / totalDays)
    );
    const dayTopics = topics.slice(startTopicIdx, endTopicIdx);

    dayTopics.forEach((topic, tIdx) => {
      sessions.push({
        day: `Hari ${d}`,
        sessionNo: seq++,
        timeRange: timeSlots[tIdx % timeSlots.length],
        title: topic,
        subtopics: [
          "Konsep inti & rujukan regulasi terkini",
          "Praktik alat kerja & diskusi kasus terapan",
        ],
        method: params.method || "Workshop Interaktif & Bedah Kasus",
        facilitatorNote: "",
      });
    });
  }

  return sessions;
}

export const DEFAULT_TRAINING_CHECKLIST: TrainingChecklist = {
  roomSetup: [
    "Proyektor / LED Screen Full HD + Audio & 2 Mic Wireless",
    "Layout meja cluster (5–6 peserta/meja) untuk diskusi kasus",
    "Flipchart, spidol warna, & papan tulis per kelompok",
  ],
  softwareTools: [
    "Laptop peserta dengan Microsoft Excel / Spreadsheet",
    "Koneksi Wi-Fi stabil untuk kuis pre/post-test digital",
  ],
  participantPrework: [
    "Membawa contoh kasus atau tantangan aktual unit kerja (non-rahasia)",
    "Mengisi pre-assessment singkat H-2 sebelum pelatihan",
  ],
  evaluationTools: [
    "Kuesioner Evaluasi Reaksi (Kirkpatrick Level 1)",
    "Pre-Test & Post-Test Pemahaman (Kirkpatrick Level 2)",
    "Lembar Action Plan 30-60-90 Hari",
  ],
};
