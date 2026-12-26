import type { InsightArticle } from "@/data/insights-2027";

/**
 * Draf artikel yang menunggu tinjauan ahli. Tidak pernah tampil di situs publik; staf membacanya di /admin/seo.
 * Setelah disetujui, pindahkan ke INSIGHT_ARTICLES_2027, isi `reviewer` dengan peninjau sebenarnya, perbarui
 * tanggalnya, dan ubah `status` menjadi "PUBLISHED".
 */
const DRAFT = {
  pillar: "risk-compliance" as const,
  pillarLabel: "GRC, Audit & Kepatuhan",
  publishedAt: "2026-12-26",
  updatedAt: "2026-12-26",
  reviewer: "Menunggu peninjau",
  status: "DRAFT" as const,
  relatedAcademyCodes: ["IAC", "GRC", "TFB"],
};

export const INSIGHT_DRAFTS: InsightArticle[] = [
  {
    ...DRAFT,
    slug: "panduan-icofr-bank",
    title: "Panduan ICoFR untuk Bank: dari Scoping sampai Remediasi",
    seoTitle: "Panduan ICoFR Bank: Scoping, RCM, ToD, ToE",
    seoDescription:
      "Panduan ICoFR bank menurut POJK 15/2024: menetapkan lingkup, menyusun Risk Control Matrix, menguji desain dan efektivitas, menilai defisiensi, dan menutup remediasi.",
    searchIntent: "Informasional: memahami ICoFR secara menyeluruh → pelatihan atau pendampingan ICoFR",
    readingMinutes: 7,
    summary:
      "ICoFR adalah pengendalian internal yang memberi keyakinan memadai bahwa laporan keuangan disusun andal. Bagi bank, pekerjaannya mengikuti lima langkah: menetapkan lingkup, mendokumentasikan kontrol, menguji, menilai defisiensi, dan memperbaiki.",
    keyTakeaways: [
      "POJK 15 Tahun 2024 berlaku sejak 9 Oktober 2024 bagi bank umum, bank umum syariah, kantor cabang bank luar negeri, BPR, dan BPR Syariah.",
      "Mulailah dari akun dan asersi yang signifikan, bukan dari daftar seluruh SOP.",
      "Kontrol yang tertulis tetapi tidak meninggalkan bukti akan gagal saat diuji.",
      "Tanggung jawab atas pengendalian tetap di manajemen, meskipun pekerjaannya dibantu pihak lain.",
    ],
    sections: [
      {
        heading: "Apa itu ICoFR dan mengapa bank mengurusnya sekarang",
        paragraphs: [
          "Internal Control over Financial Reporting (ICoFR) adalah bagian dari pengendalian internal yang khusus menjaga keandalan laporan keuangan. Lingkupnya lebih sempit daripada pengendalian internal secara umum: kontrol yang hanya menyangkut efisiensi layanan tidak termasuk, kecuali memengaruhi angka yang dilaporkan.",
          "POJK 15 Tahun 2024 tentang Integritas Pelaporan Keuangan Bank mewajibkan bank menyusun dan menerapkan kebijakan serta prosedur pengendalian internal dalam proses pelaporan keuangan. Kerangka yang lazim dipakai untuk merancang dan menilainya adalah COSO Internal Control: Integrated Framework (2013).",
        ],
      },
      {
        heading: "Langkah 1: menetapkan lingkup",
        paragraphs: [
          "Tentukan materialitas, lalu pilih akun yang besar, rumit, atau memerlukan banyak pertimbangan. Pada bank, kredit beserta cadangan kerugiannya, dana pihak ketiga, surat berharga, dan pendapatan bunga hampir selalu masuk.",
          "Untuk setiap akun, catat asersi yang relevan, proses yang menghasilkannya, dan aplikasi yang dipakai. Hasilnya adalah daftar proses yang benar-benar perlu didokumentasikan.",
        ],
      },
      {
        heading: "Langkah 2: mendokumentasikan kontrol",
        paragraphs: [
          "Telusuri satu transaksi dari awal sampai menjadi angka di laporan. Penelusuran ini menunjukkan titik salah saji yang mungkin terjadi dan kontrol yang mencegah atau mendeteksinya.",
          "Tuangkan hasilnya dalam Risk Control Matrix (RCM) yang memuat risiko, kontrol kunci, pemilik, frekuensi, dan bukti pelaksanaan.",
        ],
        bullets: [
          "Kontrol tingkat entitas: budaya, pengawasan dewan, dan kebijakan akuntansi.",
          "Kontrol tingkat proses: rekonsiliasi, otorisasi, dan pemisahan tugas.",
          "Kontrol umum TI: akses, perubahan program, dan operasi sistem yang menopang aplikasi keuangan.",
        ],
      },
      {
        heading: "Langkah 3: menguji",
        paragraphs: [
          "Test of Design (ToD) menjawab apakah kontrol, bila dijalankan sebagaimana mestinya, mampu mencegah atau mendeteksi salah saji. Test of Effectiveness (ToE) menjawab apakah kontrol itu benar-benar berjalan selama periode yang diuji.",
          "Jangan melanjutkan ke ToE bila desainnya sudah gagal. Perbaiki rancangannya terlebih dahulu, lalu uji ulang.",
        ],
      },
      {
        heading: "Langkah 4 dan 5: menilai defisiensi dan memperbaiki",
        paragraphs: [
          "Setiap pengecualian dinilai menurut kemungkinan terjadinya salah saji dan besarnya dampak. Praktik internasional membedakan defisiensi, defisiensi signifikan, dan kelemahan material. Sepakati definisi operasionalnya sebelum pengujian dimulai agar penilaian tidak berubah mengikuti hasil.",
          "Rencana perbaikan memerlukan pemilik, tenggat, dan uji ulang. Temuan baru dinyatakan selesai setelah kontrol yang diperbaiki berjalan cukup lama untuk diuji.",
        ],
      },
    ],
    references: [
      "POJK 15 Tahun 2024 tentang Integritas Pelaporan Keuangan Bank, https://ojk.go.id/id/regulasi/Pages/POJK-15-Tahun-2024-Integritas-Pelaporan-Keuangan-Bank.aspx",
      "COSO, Internal Control: Integrated Framework (2013)",
    ],
    keywords: ["panduan ICoFR", "ICoFR bank", "implementasi ICoFR", "POJK 15 2024"],
    ctaPath: "/layanan/pendampingan-icofr",
    ctaLabel: "Diskusikan Pendampingan ICoFR",
  },
  {
    ...DRAFT,
    slug: "perbedaan-elc-plc-itgc",
    title: "Perbedaan ELC, PLC, dan ITGC dalam ICoFR",
    seoTitle: "Perbedaan ELC, PLC, dan ITGC dalam ICoFR Bank",
    seoDescription:
      "ELC mengatur lingkungan kontrol seluruh bank, PLC menjaga setiap proses, dan ITGC menopang keandalan sistem. Simak perbedaan, contoh, serta urutan pengujiannya.",
    searchIntent: "Informasional: membedakan istilah kontrol → kelas ICoFR",
    readingMinutes: 5,
    summary:
      "Entity-Level Control (ELC) bekerja di tingkat bank, Process-Level Control (PLC) di tingkat proses, dan IT General Control (ITGC) di tingkat sistem yang menopang keduanya. Kegagalan ITGC dapat membatalkan keandalan kontrol otomatis di PLC.",
    keyTakeaways: [
      "ELC menentukan nada dan struktur; dampaknya luas tetapi jarang cukup untuk menutup risiko salah saji pada satu akun.",
      "PLC berada paling dekat dengan transaksi dan menjadi inti RCM.",
      "ITGC diuji lebih awal karena kontrol otomatis dan laporan sistem bergantung padanya.",
    ],
    sections: [
      {
        heading: "Ringkasan perbedaan",
        paragraphs: ["Ketiganya saling melengkapi. Pertanyaan pembedanya adalah: di tingkat mana kontrol ini bekerja, dan siapa pemiliknya?"],
        bullets: [
          "ELC: tingkat bank. Contoh: kode etik, piagam komite audit, kebijakan akuntansi, dan tinjauan kinerja oleh direksi. Pemilik: direksi dan fungsi kantor pusat.",
          "PLC: tingkat proses. Contoh: rekonsiliasi harian, persetujuan berjenjang pencairan kredit, dan pencocokan data agunan. Pemilik: kepala unit atau pemilik proses.",
          "ITGC: tingkat sistem. Contoh: pemberian dan pencabutan akses, persetujuan perubahan program, serta pencadangan data. Pemilik: divisi TI bersama pemilik aplikasi.",
        ],
      },
      {
        heading: "Mengapa ITGC diuji lebih awal",
        paragraphs: [
          "Banyak kontrol bank bersifat otomatis, misalnya perhitungan bunga atau blokir limit. Auditor dapat menguji satu transaksi untuk mewakili satu periode hanya bila yakin programnya tidak berubah tanpa persetujuan.",
          "Bila kontrol perubahan program gagal, keyakinan itu hilang. Tim perlu menambah sampel, mencari kontrol manual pengganti, atau menilai ulang kesimpulannya.",
        ],
      },
      {
        heading: "Kesalahan yang sering terjadi",
        paragraphs: ["Tiga hal berikut membuat dokumentasi terlihat lengkap, tetapi lemah ketika diuji."],
        bullets: [
          "Mencantumkan SOP sebagai kontrol. SOP adalah aturan; kontrol adalah tindakan yang meninggalkan bukti.",
          "Mengandalkan ELC untuk menutup risiko transaksi, padahal tinjauan bulanan direksi terlalu umum untuk menemukan kesalahan pada satu akun.",
          "Menguji laporan sistem tanpa memeriksa kelengkapan dan ketepatan datanya.",
        ],
      },
    ],
    references: ["COSO, Internal Control: Integrated Framework (2013)", "ISACA, COBIT 2019 Framework"],
    keywords: ["perbedaan ELC PLC ITGC", "entity level control", "IT general control", "kontrol ICoFR"],
    ctaPath: "/pelatihan/icofr",
    ctaLabel: "Lihat Pelatihan ICoFR",
  },
  {
    ...DRAFT,
    slug: "cara-menyusun-risk-control-matrix",
    title: "Cara Menyusun Risk Control Matrix (RCM) ICoFR yang Bisa Diuji",
    seoTitle: "Cara Menyusun Risk Control Matrix (RCM) ICoFR",
    seoDescription:
      "Langkah menyusun Risk Control Matrix ICoFR: menulis risiko, memilih kontrol kunci, menetapkan bukti, dan contoh satu baris RCM untuk proses pencairan kredit bank.",
    searchIntent: "Praktis: membuat RCM → kelas ICoFR atau pendampingan",
    readingMinutes: 5,
    summary:
      "RCM yang baik menjawab satu pertanyaan per baris: salah saji apa yang bisa terjadi, dan tindakan apa yang mencegah atau menemukannya? Setiap kontrol harus menyebut siapa, melakukan apa, kapan, dan meninggalkan bukti apa.",
    keyTakeaways: [
      "Tulis risiko sebagai kejadian salah saji pada akun dan asersi tertentu.",
      "Tandai hanya kontrol yang benar-benar menutup risiko sebagai kontrol kunci.",
      "Uji kalimat kontrol dengan membayangkan auditor meminta buktinya.",
    ],
    sections: [
      {
        heading: "Kolom yang diperlukan",
        paragraphs: ["Mulailah dengan kolom berikut. Tambahan kolom hanya berguna bila dipakai saat pengujian."],
        bullets: [
          "Proses dan subproses, akun, serta asersi yang terkait.",
          "Risiko salah saji.",
          "Deskripsi kontrol: pelaku, tindakan, frekuensi, dan perlakuan atas pengecualian.",
          "Jenis kontrol: preventif atau detektif, manual atau otomatis, kunci atau pendukung.",
          "Bukti pelaksanaan dan tempat penyimpanannya.",
        ],
      },
      {
        heading: "Contoh satu baris",
        paragraphs: [
          "Contoh berikut bersifat ilustratif, bukan data bank tertentu. Proses: pencairan kredit. Akun: kredit yang diberikan. Asersi: keberadaan dan penilaian.",
          "Risiko: kredit dicatat dengan plafon yang berbeda dari persetujuan komite. Kontrol: sebelum pencairan, petugas administrasi kredit mencocokkan plafon, tenor, dan suku bunga di sistem dengan memorandum persetujuan. Perbedaan dikembalikan ke unit bisnis dan pencairan ditahan. Bukti: daftar periksa bertanda tangan dan log persetujuan sistem.",
        ],
      },
      {
        heading: "Memilih kontrol kunci",
        paragraphs: [
          "Tanyakan: bila kontrol ini gagal dan kontrol lain tetap berjalan, apakah salah saji material masih bisa lolos? Bila jawabannya ya, kontrol tersebut layak menjadi kontrol kunci.",
          "Jumlah kontrol kunci yang terlalu banyak menambah pekerjaan pengujian tanpa menambah keyakinan. Gabungkan kontrol yang menutup risiko sama dan pilih yang buktinya paling kuat.",
        ],
      },
      {
        heading: "Memeriksa RCM sebelum diuji",
        paragraphs: ["Lakukan walkthrough bersama pemilik proses. Perbaiki baris yang tidak sesuai dengan kenyataan, bukan memaksa kenyataan mengikuti dokumen."],
        bullets: [
          "Setiap akun signifikan memiliki paling sedikit satu kontrol kunci per asersi yang relevan.",
          "Tidak ada kontrol tanpa pemilik atau tanpa bukti.",
          "Kontrol yang memakai laporan sistem menyebut nama laporan dan cara memastikan kelengkapannya.",
        ],
      },
    ],
    references: [
      "COSO, Internal Control: Integrated Framework (2013)",
      "POJK 15 Tahun 2024 tentang Integritas Pelaporan Keuangan Bank",
    ],
    keywords: ["cara menyusun risk control matrix", "contoh RCM ICoFR", "RCM bank", "kontrol kunci"],
    ctaPath: "/pelatihan/icofr",
    ctaLabel: "Berlatih Menyusun RCM di Kelas",
  },
];
