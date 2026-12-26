import type { FaqSchemaItem } from "@/lib/seo/structured-data";

export function homeDescription(programs: number): string {
  return `${programs} program pelatihan perbankan, in-house training, dan pendampingan implementasi untuk bank, BPR, multifinance, asuransi, dan BUMN. Konsultasikan kebutuhan tim Anda.`;
}

/** Dipakai halaman beranda dan versi Markdown-nya agar isinya selalu sama. */
export function getHomeFaqs(stats: { academies: number; programs: number; flagships: number; pathways: number }): FaqSchemaItem[] {
  return [
  {
    question: "Program pelatihan perbankan apa saja yang tersedia di RTI Institute?",
    answer:
      `RTI Institute menyediakan ${stats.academies} Academy spesialis, ${stats.programs} program terstruktur, ${stats.flagships} Program Flagship, dan ${stats.pathways} Learning Pathway mencakup GRC, Kepatuhan OJK & BI, Digital Banking & AI, Cybersecurity, Credit, Treasury, Sharia Banking, Operations, CX, hingga Leadership.`,
  },
  {
    question: "Apakah pelatihan bisa diselenggarakan secara In-House dan dikustomisasi sesuai studi kasus bank?",
    answer:
      "Ya. Seluruh program dapat dijalankan secara In-House (kapasitas standar 25–30 peserta per kelas), Online/Live Virtual, Hybrid, maupun Kelas Publik. Materi, studi kasus, dan deliverables disesuaikan dengan profil risiko, segmen institusi (Bank Umum, BPD, Bank Syariah, BPR, Multifinance/LJK), serta target RBB Anda.",
  },
  {
    question: "Berapa lama proses pengajuan proposal, silabus, dan estimasi biaya untuk HRD/Procurement?",
    answer:
      "Setelah Anda mengirimkan kebutuhan melalui halaman TNA/RFQ, Request Tema Kustom, atau WhatsApp resmi, tim konsultan kami menyiapkan draft silabus 25 elemen, opsi trainer praktisi, dan estimasi awal dalam waktu kurang dari 24 jam kerja (target penawaran resmi 3 hari kerja).",
  },
  {
    question: "Bagaimana mekanisme efisiensi anggaran dengan Annual Learning Partnership?",
    answer:
      "Untuk institusi yang merencanakan 12 kelas atau lebih dalam satu tahun anggaran, skema Annual Learning Partnership (12 hingga 60+ Learning Credits) memberikan efisiensi anggaran sekitar 6–21% dibanding tarif per kelas, satu kontrak induk, kalender pembelajaran 12 bulan, serta pelaporan evaluasi terpusat.",
  },
  {
    question: "Apa saja yang termasuk dalam biaya pelatihan in-house dan laporan evaluasi yang diterima HRD?",
    answer:
      "Biaya standar mencakup trainer praktisi perbankan, kustomisasi materi & studi kasus, modul digital & workbook/template kerja, pre-test & post-test (evaluasi Kirkpatrick Level 1–2), sertifikat resmi, serta laporan pelaksanaan dan rekomendasi tindak lanjut untuk pertanggungjawaban HRD.",
  },
  {
    question: "Bagaimana kepatuhan tata kelola data dan privasi klien di RTI Institute?",
    answer:
      "Seluruh pengajuan konsultasi, TNA, dan permintaan penawaran dikelola sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) dengan pencatatan persetujuan eksplisit, kontrol akses berbasis peran, dan jalur kontak Pejabat Pelindungan Data Pribadi (DPO).",
  },
];
}
