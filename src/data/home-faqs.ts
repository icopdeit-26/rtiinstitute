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
    question: "Apakah pelatihan bisa disesuaikan dengan kebutuhan bank kami?",
    answer:
      "Bisa. Anda dapat memilih kelas in-house (25–30 peserta per kelas), online, hybrid, atau kelas publik. Materi, studi kasus, dan hasil yang diharapkan kami sesuaikan dengan profil risiko, jenis institusi, dan target Rencana Bisnis Bank (RBB) Anda.",
  },
  {
    question: "Kapan kami bisa menerima usulan pelatihan dan estimasi biaya?",
    answer:
      "Sampaikan kebutuhan melalui formulir TNA/RFQ, permintaan tema khusus, atau WhatsApp resmi. Kami menargetkan rancangan silabus 25 elemen, pilihan trainer praktisi, dan estimasi awal biaya dalam tiga hari kerja.",
  },
  {
    question: "Apakah ada paket pelatihan tahunan?",
    answer:
      "Ada. Jika institusi Anda merencanakan sedikitnya 12 kelas per tahun, Annual Learning Partnership menawarkan 12 hingga 60+ Learning Credits, satu kontrak, jadwal tahunan, dan laporan evaluasi terpusat. Estimasi penghematan dibanding tarif per kelas sekitar 6–21%, sesuai paket.",
  },
  {
    question: "Apa saja yang termasuk dalam biaya pelatihan in-house?",
    answer:
      "Biaya standar mencakup trainer praktisi, penyesuaian materi dan studi kasus, modul digital, workbook, pre-test dan post-test (evaluasi Kirkpatrick Level 1–2), sertifikat, serta laporan dan rekomendasi tindak lanjut bagi HRD.",
  },
  {
    question: "Bagaimana data pribadi kami dilindungi?",
    answer:
      "Kami mengelola data konsultasi, TNA, dan permintaan penawaran sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Persetujuan dicatat, akses dibatasi sesuai peran, dan Anda dapat menghubungi Pejabat Pelindungan Data Pribadi (DPO).",
  },
];
}
