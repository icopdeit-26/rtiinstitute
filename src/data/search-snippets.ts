/**
 * Judul dan deskripsi hasil pencarian untuk halaman yang nama katalognya berbahasa Inggris.
 * Judul H1 dan isi halaman tetap mengikuti katalog. Entri tanpa padanan memakai nama katalog.
 * Awalan "Program Pelatihan" membedakan halaman academy dari landing page untuk satu topik di /pelatihan.
 */
export const ACADEMY_SEARCH_TITLES: Record<string, string> = {
  SBG: "Program Pelatihan Sales, Kredit & Funding Perbankan",
  OPX: "Program Pelatihan Operasional Perbankan",
  TFB: "Program Pelatihan Treasury & Keuangan Bank",
  CSD: "Program Pelatihan Strategi & Bisnis Perbankan",
  GRC: "Program Pelatihan GRC, Kepatuhan & Risiko Perbankan",
  IAC: "Program Pelatihan Audit & Pengendalian Internal Bank",
  DTC: "Program Pelatihan Digital Banking, Data & Siber",
  CXS: "Program Pelatihan Layanan & Pengalaman Nasabah Bank",
  LHP: "Program Pelatihan Leadership & SDM Perbankan",
  SBC: "Program Pelatihan Keuangan Berkelanjutan Perbankan",
  RDG: "Program Pelatihan BPD & Perbankan Pemerintah Daerah",
  ISB: "Program Pelatihan Perbankan Syariah untuk BUS & UUS",
};

/** Jumlah program hanya disertakan bila deskripsi tetap muat tanpa terpotong. */
export function academySearchDescription(focus: string, programCount: number): string {
  const full = `${focus} ${programCount} program in-house dan publik, Basic–Executive.`;
  return full.length <= 160 ? full : focus;
}

export const TOPIC_SEARCH_SNIPPETS: Record<string, { title: string; description: string }> = {
  "regulatory-transformation-banking-resilience": {
    title: "RP3I, POJK 17/2026 & RBB 2028 untuk Bank",
    description:
      "Arah regulasi bank 2027: RP3I 2026–2030, POJK 17/2026, RBB 2028, dan Roadmap Penguatan BPD. Lihat program prioritas dan deliverable untuk tim Anda.",
  },
  "profitable-growth-balance-sheet-optimization": {
    title: "Menjaga NIM & Pertumbuhan Kredit Bank",
    description:
      "Menjaga margin saat NIM turun: pricing berbasis risiko, biaya dana, keputusan ALCO, dan penurunan NPL. Lihat program pelatihan dan deliverable terkait.",
  },
  "regional-banking-government-ecosystem": {
    title: "Perbankan Daerah, KKI Pemda & QRIS UMKM",
    description:
      "Layanan bank untuk pemda, ASN, dan UMKM: elektronifikasi transaksi (ETPD), KKPD, QRIS, dan rantai pasok daerah. Lihat program prioritas untuk BPD dan bank.",
  },
  "artificial-intelligence-digital-transformation": {
    title: "Tata Kelola AI & Transformasi Digital Bank",
    description:
      "Tata Kelola AI Perbankan OJK, ketentuan TI bank umum, dan ISO/IEC 42001 dalam praktik. Lihat program pelatihan AI, kerangka tata kelola, dan deliverable-nya.",
  },
  "cybersecurity-digital-fraud-consumer-trust": {
    title: "Fraud Digital, Siber & POJK 24/2025",
    description:
      "Respons fraud digital, ketahanan siber, dan pengelolaan rekening sesuai POJK 24/2025 serta UU PDP. Lihat program prioritas dan SOP yang dihasilkan peserta.",
  },
  "climate-risk-sustainable-finance": {
    title: "Risiko Iklim, PSPK 1 & 2, dan TKBI untuk Bank",
    description:
      "Persiapan bank untuk CRMS 2026, PSPK 1 dan 2 yang berlaku 1 Januari 2027, serta TKBI versi 3. Lihat program stress test iklim dan financed emissions.",
  },
  "payment-system-modernization": {
    title: "Sistem Pembayaran: BSPI 2030, BI-FAST & KKI",
    description:
      "Kesiapan bank menghadapi BSPI 2030, BI-FAST, SNAP, QRIS, dan KKI ritel: bisnis pembayaran, tata kelola data, dan kontrol fraud. Lihat program terkait.",
  },
  "future-workforce-human-capital-transformation": {
    title: "Reskilling & Transformasi SDM Perbankan",
    description:
      "Menyiapkan SDM bank menghadapi AI dan digitalisasi: peta keterampilan per jabatan, roadmap reskilling, dan talent review. Lihat program prioritasnya.",
  },
};
