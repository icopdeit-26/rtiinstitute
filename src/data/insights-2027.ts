export type InsightPillarKey =
  | "hrd-strategy"
  | "risk-compliance"
  | "credit-business"
  | "digital-cyber"
  | "esg-leadership";

export interface InsightSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface InsightArticle {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  pillar: InsightPillarKey;
  pillarLabel: string;
  searchIntent: string;
  readingMinutes: number;
  publishedAt: string;
  updatedAt: string;
  reviewer: string;
  /** Slug di `src/data/experts.ts`. Kosong selama belum ada peninjau bernama yang mengizinkan namanya tampil. */
  reviewedBy?: string;
  status: "PUBLISHED" | "DRAFT";
  summary: string;
  keyTakeaways: string[];
  sections: InsightSection[];
  references: string[];
  keywords: string[];
  relatedAcademyCodes: string[];
  ctaPath: string;
  ctaLabel: string;
}

export const INSIGHT_PILLARS: Array<{ key: InsightPillarKey; label: string }> = [
  { key: "hrd-strategy", label: "Strategi HRD & L&D Bank" },
  { key: "risk-compliance", label: "GRC, Audit & Kepatuhan" },
  { key: "credit-business", label: "Kredit, Bisnis & CX" },
  { key: "digital-cyber", label: "Digital, AI & Cybersecurity" },
  { key: "esg-leadership", label: "ESG, CRMS & Leadership" },
];

export const INSIGHT_ARTICLES_2027: InsightArticle[] = [
  {
    slug: "panduan-menyusun-training-needs-analysis-bank",
    title: "Panduan Menyusun Training Needs Analysis (TNA) Bank Berbasis RBB 2027",
    seoTitle: "Panduan Menyusun Training Needs Analysis (TNA) Bank 2027",
    seoDescription:
      "Langkah praktis menyusun Training Needs Analysis (TNA) perbankan berbasis sasaran RBB, temuan audit, dan pemetaan kesenjangan kompetensi 4 level untuk HRD & L&D bank.",
    pillar: "hrd-strategy",
    pillarLabel: "Strategi HRD & L&D Bank",
    searchIntent: "HRD & L&D Informational → TNA Tool Conversion",
    readingMinutes: 6,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Training Needs Analysis (TNA) membantu bank memilih pelatihan yang benar-benar dibutuhkan. Artikel ini membahas empat tahap menyusun TNA berdasarkan Rencana Bisnis Bank (RBB), profil risiko, dan matriks kompetensi empat jenjang.",
    keyTakeaways: [
      "Mulai TNA dari sasaran RBB, KPI direktorat, perubahan regulasi OJK/BI, dan temuan audit internal.",
      "Bedakan masalah kompetensi (dapat dijawab training) dengan masalah sistem/SOP atau insentif.",
      "Gunakan skala 4 level kompetensi (Basic–Executive) agar peserta ditempatkan di modul yang tepat.",
      "Kelompokkan prioritas Tinggi (T), Sedang (S), dan Rendah (R) sebelum mengunci anggaran Q1–Q4.",
    ],
    sections: [
      {
        heading: "1. Mengapa TNA perlu dikaitkan dengan sasaran bisnis",
        paragraphs: [
          "Usulan pelatihan dari unit kerja sering muncul di awal tahun. Agar lebih tepat sasaran, kaitkan usulan tersebut dengan pertumbuhan kredit, dana murah (CASA), kualitas aset (NPL), dan agenda kepatuhan OJK.",
          "Gunakan RBB, laporan profil risiko, dan hasil pemeriksaan sebagai titik awal. Dengan data tersebut, HRD dapat menjelaskan kebutuhan anggaran kepada direksi dan Komite SDM secara lebih objektif.",
        ],
      },
      {
        heading: "2. Empat Sumber Data Wajib dalam TNA Perbankan",
        paragraphs: [
          "Untuk memetakan kebutuhan secara menyeluruh, gunakan empat sumber data berikut:",
        ],
        bullets: [
          "Target RBB & KPI Direktorat: pertumbuhan dana murah (CASA), ekspansi kredit produktif, efisiensi BOPO, dan transformasi digital.",
          "Agenda Regulasi & Kepatuhan: pembaruan ketentuan OJK/BI seperti penyusunan RBB, CRMS, ICOFR, ketahanan siber, APU PPT, dan UU PDP.",
          "Temuan Audit Internal & Operasional: pola deviasi prosedur kredit, kelemahan kontrol cabang, atau celah keamanan informasi.",
          "Kesenjangan Kompetensi Jabatan: perbandingan level aktual pegawai terhadap target level (Level 1 Basic hingga Level 4 Executive).",
        ],
      },
      {
        heading: "3. Contoh Pemetaan Gap Kompetensi di Unit Kredit & Risiko",
        paragraphs: [
          "Pada divisi kredit komersial, misalnya, kendala sering muncul bukan pada pemahaman produk, melainkan pada ketajaman analisis arus kas (DSCR) dan penilaian agunan. Maka intervensi yang tepat adalah workshop studi kasus berbasis laporan keuangan aktual, bukan seminar teori umum.",
          "Setelah gap terpetakan, tentukan format paling efisien: In-House Training direkomendasikan bila terdapat 9 peserta atau lebih pada fungsi yang sama, sedangkan kebutuhan spesifik 1–5 orang dapat diarahkan ke kelas publik atau mentoring terarah.",
        ],
      },
    ],
    references: [
      "Banking Learning & Development Catalog 2027 — RTI Institute (TNA Framework & 13 Functions × 4 Levels Matrix)",
      "Kerangka Evaluasi Pelatihan Kirkpatrick Level 1–4",
    ],
    keywords: [
      "training needs analysis bank",
      "cara menyusun TNA bank",
      "template TNA perbankan",
      "perencanaan pelatihan SDM bank",
    ],
    relatedAcademyCodes: ["LHP", "GRC", "SBG"],
    ctaPath: "/tna",
    ctaLabel: "Isi Formulir TNA 2027 Online",
  },
  {
    slug: "cara-membuat-annual-training-plan-perbankan",
    title: "Cara Membuat Annual Training Plan Perbankan yang Selaras Siklus RBB",
    seoTitle: "Cara Membuat Annual Training Plan Bank 12 Bulan (2027)",
    seoDescription:
      "Panduan menyusun rencana pelatihan tahunan (Annual Training Plan) bank dari Q1 hingga Q4 agar selaras dengan siklus pelaporan, audit, dan batas penyampaian RBB.",
    pillar: "hrd-strategy",
    pillarLabel: "Strategi HRD & L&D Bank",
    searchIntent: "HRD Planning → Calendar & Partnership Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Kalender pelatihan perlu mengikuti agenda kerja bank. Pelajari cara menyesuaikan jadwal belajar dengan siklus bisnis, pelaporan semester, audit, dan penyusunan RBB tahun berikutnya.",
    keyTakeaways: [
      "Q1 difokuskan pada kick-off bisnis, penguatan fondasi sales/kredit, dan penyelarasan kepatuhan awal tahun.",
      "Q2–Q3 menjadi jendela utama workshop teknis mendalam (GRC, Audit, IT/Cyber, Treasury, ESG).",
      "Q4 diarahkan pada evaluasi kinerja, persiapan RBB tahun berikutnya, dan penyusunan TNA siklus baru.",
    ],
    sections: [
      {
        heading: "1. Menyelaraskan Kalender Training dengan Ritme Operasional Bank",
        paragraphs: [
          "Kesalahan umum dalam perencanaan tahunan adalah menjadwalkan pelatihan padat pada minggu tutup buku atau periode pelaporan regulator. Akibatnya tingkat kehadiran menurun dan peserta sulit fokus.",
          "Annual Training Plan yang baik membagi agenda menjadi empat kuartal tematik yang menghormati kalender tutup buku cabang, jadwal audit, serta tenggat penyampaian RBB.",
        ],
      },
      {
        heading: "2. Membagi Alokasi Kelas per Jenjang Jabatan",
        paragraphs: [
          "Distribusikan anggaran secara proporsional di empat jenjang agar organisasi tidak timpang:",
        ],
        bullets: [
          "Basic (Staf/Officer): fondasi operasional, service excellence, cyber awareness, dan kepatuhan dasar.",
          "Intermediate (Supervisor): analisis kredit, kontrol operasional, RCSA, dan coaching lini depan.",
          "Advanced (Manager/Pinca): manajemen cabang, ALCO/likuiditas, audit berbasis risiko, dan strategi portofolio.",
          "Executive (Kadiv/Direksi): tata kelola, strategi RBB, climate risk governance, dan transformasi digital/AI.",
        ],
      },
    ],
    references: [
      "Annual Training Calendar 2027 — RTI Institute (12-Month & 7-Segment Roadmap)",
    ],
    keywords: [
      "cara membuat training plan bank",
      "program pelatihan tahunan bank",
      "kalender pelatihan perbankan 2027",
    ],
    relatedAcademyCodes: ["LHP", "SBG", "GRC"],
    ctaPath: "/kalender",
    ctaLabel: "Lihat Kalender Perbankan 12 Bulan 2027",
  },
  {
    slug: "panduan-memilih-vendor-training-perbankan",
    title: "Panduan Memilih Vendor Training Perbankan untuk Tim HRD & Procurement",
    seoTitle: "Memilih Vendor Training Perbankan: Checklist HRD",
    seoDescription:
      "7 kriteria objektif memilih penyedia jasa training perbankan: kedalaman silabus, kualifikasi trainer praktisi, kustomisasi studi kasus bank, evaluasi Kirkpatrick, dan transparansi biaya.",
    pillar: "hrd-strategy",
    pillarLabel: "Strategi HRD & L&D Bank",
    searchIntent: "Procurement Commercial Evaluation → RFQ Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Memilih mitra pelatihan bank perlu mempertimbangkan kualitas materi, tata kelola pengadaan, dan anggaran. Artikel ini membantu HRD serta tim pengadaan menilai pilihan yang tersedia.",
    keyTakeaways: [
      "Evaluasi kedalaman silabus sebelum melihat harga: pastikan mencakup relevansi regulasi, studi kasus, dan deliverables.",
      "Verifikasi pengalaman praktisi trainer di industri jasa keuangan, bukan sekadar motivator umum.",
      "Pastikan transparansi komponen biaya (termasuk/belum termasuk PPN, lokasi luar Jabodetabek, kapasitas peserta).",
      "Pertimbangkan konsolidasi kontrak melalui Annual Learning Partnership untuk efisiensi pengadaan.",
    ],
    sections: [
      {
        heading: "1. Tujuh Kriteria Evaluasi Vendor Pelatihan Perbankan",
        paragraphs: [
          "Tim HRD bersama Procurement dapat menggunakan daftar periksa berikut dalam proses RFP/RFQ:",
        ],
        bullets: [
          "Spesialisasi Industri Keuangan: memahami struktur neraca bank, ketentuan OJK/BI, dan alur kerja cabang/kantor pusat.",
          "Struktur Silabus Terbuka: menampilkan tujuan pembelajaran, pokok bahasan, metode praktik, dan output kerja secara rinci.",
          "Kualifikasi Trainer Terverifikasi: latar belakang praktisi perbankan atau konsultan spesialis dengan CV yang dapat ditinjau.",
          "Kemampuan Kustomisasi: bersedia menyesuaikan studi kasus dengan segmen bank (Bank Umum, BPD, Syariah, BPR, Multifinance).",
          "Sistem Evaluasi Terukur: menyediakan pre-test, post-test, evaluasi reaksi, dan laporan pelaksanaan untuk arsip audit SDM.",
          "Transparansi Skema Harga: kejelasan kapasitas batch (misal 25–30 orang), ketentuan peserta tambahan, dan skema multi-batch.",
          "Kepatuhan Privasi & Kerahasiaan: tata kelola data peserta sesuai UU No. 27/2022 (UU PDP).",
        ],
      },
    ],
    references: [
      "Investment & Pricing Matrix 2027 — RTI Institute",
      "UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi",
    ],
    keywords: [
      "panduan memilih vendor training perbankan",
      "vendor training perbankan",
      "jasa pelatihan karyawan bank",
    ],
    relatedAcademyCodes: ["LHP", "GRC", "OPX"],
    ctaPath: "/hrd-planner",
    ctaLabel: "Bandingkan Program di HRD Training Planner",
  },
  {
    slug: "cara-mengukur-efektivitas-in-house-training-kirkpatrick",
    title: "Cara Mengukur Efektivitas In-House Training Bank dengan Kirkpatrick Level 1–4",
    seoTitle: "Mengukur Efektivitas In-House Training Bank (Kirkpatrick Level 1–4)",
    seoDescription:
      "Panduan menerapkan evaluasi pelatihan Kirkpatrick Level 1 hingga Level 4 untuk HRD & L&D bank agar hasil in-house training dapat dipertanggungjawabkan secara objektif.",
    pillar: "hrd-strategy",
    pillarLabel: "Strategi HRD & L&D Bank",
    searchIntent: "HRD Evaluation & ROI → Solutions Center Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Kepuasan peserta adalah salah satu bagian dari evaluasi pelatihan. Kenali cara menerapkan Kirkpatrick Level 1–4 untuk menilai reaksi, pembelajaran, penerapan, dan hasil secara realistis.",
    keyTakeaways: [
      "Level 1 (Reaction) & Level 2 (Learning) wajib diterapkan di setiap kelas melalui survei & pre/post-test.",
      "Level 3 (Behavior) diukur 30–60 hari pasca kelas melalui review action plan bersama atasan langsung.",
      "Level 4 (Results) dipantau pada program strategis/flagship sambil memisahkan faktor pelatihan dari variabel bisnis lain.",
    ],
    sections: [
      {
        heading: "1. Penerapan Praktis 4 Level Evaluasi di Bank",
        paragraphs: [
          "Tidak semua program harus dievaluasi hingga Level 4 karena biaya pengukuran bisa melebihi biaya kelasnya. Terapkan pendekatan berjenjang berdasarkan tingkat kritikalitas program:",
        ],
        bullets: [
          "Level 1 (Reaksi): relevansi materi, penguasaan trainer, dan kualitas studi kasus (target evaluasi akhir kelas).",
          "Level 2 (Pembelajaran): selisih skor pre-test vs post-test serta penilaian praktik kertas kerja di kelas.",
          "Level 3 (Perilaku Kerja): observasi atasan langsung dan review deliverable 30–60 hari pasca pelatihan.",
          "Level 4 (Indikator Dampak): pemantauan indikator unit (misal kelengkapan dokumen kredit atau kecepatan respons insiden) pada 90 hari untuk program Flagship.",
        ],
      },
    ],
    references: [
      "RTI Capability Development Model & Quality Assurance Framework 2027",
    ],
    keywords: [
      "cara mengukur efektivitas in-house training",
      "evaluasi pelatihan Kirkpatrick bank",
      "evaluasi kompetensi pasca pelatihan",
    ],
    relatedAcademyCodes: ["LHP", "GRC"],
    ctaPath: "/solusi-hrd-bank",
    ctaLabel: "Lihat 10 Solusi HRD & Evaluasi RTI",
  },
  {
    slug: "strategi-optimalisasi-anggaran-training-bank",
    title: "Strategi Optimalisasi Anggaran Training Bank: In-House vs Publik & Partnership",
    seoTitle: "Strategi Optimalisasi Anggaran Training Bank (Efisiensi 6–21%)",
    seoDescription:
      "Cara HRD & Procurement bank menekan biaya per peserta melalui analisis titik impas In-House vs Kelas Publik, diskon multi-batch, dan skema Annual Learning Partnership.",
    pillar: "hrd-strategy",
    pillarLabel: "Strategi HRD & L&D Bank",
    searchIntent: "Commercial Budget Optimization → Pricing Calculator Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Bagaimana merencanakan pelatihan dengan anggaran yang tersedia? Bandingkan biaya kelas publik, in-house, dan paket tahunan dengan menghitung titik impas. Estimasi penghematan paket tahunan berkisar 6–21%, sesuai paket.",
    keyTakeaways: [
      "Bandingkan biaya per peserta: In-House umumnya lebih hemat mulai 9 peserta untuk topik yang sama.",
      "Gabungkan kelas lintas cabang ke skema Multi-Batch (3–5 batch hemat 5%, 6–11 batch hemat 8%).",
      "Gunakan Annual Learning Partnership (12–60+ Learning Credits) untuk efisiensi 6–21% dan 1 kontrak induk.",
    ],
    sections: [
      {
        heading: "1. Kapan Memilih Kelas Publik vs In-House vs Annual Partnership?",
        paragraphs: [
          "Keputusan format pelatihan memiliki dampak finansial langsung terhadap anggaran SDM:",
        ],
        bullets: [
          "1–8 Peserta Spesialis: Kelas Publik atau Live Online per peserta lebih ekonomis.",
          "9–30 Peserta pada 1 Fungsi: In-House Training 1 batch jauh lebih hemat per kepala sekaligus memungkinkan studi kasus internal.",
          "12+ Kelas per Tahun Lintas Divisi: Annual Learning Partnership memberikan potongan terbesar (6–21%), fleksibilitas konversi kredit, serta penyederhanaan proses pengadaan.",
        ],
      },
    ],
    references: [
      "Investment & Pricing Matrix 2027 — RTI Institute",
    ],
    keywords: [
      "strategi optimalisasi anggaran training bank",
      "training budget planning bank",
      "biaya in-house training vs publik",
    ],
    relatedAcademyCodes: ["LHP", "TFB"],
    ctaPath: "/harga",
    ctaLabel: "Gunakan Kalkulator Titik Impas & Paket Kemitraan",
  },
  {
    slug: "kompetensi-penting-credit-analyst-dan-penilaian-agunan-bank",
    title: "Kompetensi Penting bagi Credit Analyst & Tim Penilaian Agunan Bank",
    seoTitle: "Kompetensi Credit Analyst & Pelatihan Penilaian Agunan Bank",
    seoDescription:
      "Peta kompetensi krusial analis kredit perbankan: analisis arus kas & DSCR, struktur fasilitas, penilaian agunan (collateral valuation), early warning signal, dan restrukturisasi.",
    pillar: "credit-business",
    pillarLabel: "Kredit, Bisnis & CX",
    searchIntent: "Specialized Banking Training → Credit Academy Conversion",
    readingMinutes: 6,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Analisis kredit yang baik mencakup penilaian sejak pengajuan, penilaian agunan secara objektif, dan deteksi dini penurunan kinerja debitur. Ketiga kemampuan ini mendukung kualitas portofolio kredit bank.",
    keyTakeaways: [
      "Analis kredit modern wajib menguasai cash-flow based lending (DSCR, sensitivitas arus kas), bukan sekadar rasio historis.",
      "Penilaian agunan memerlukan verifikasi yuridis, kondisi fisik, marketability, dan haircut likuidasi.",
      "Pemantauan pasca pencairan (covenant & early warning signal) mencegah migrasi ke kredit bermasalah.",
    ],
    sections: [
      {
        heading: "1. Empat Pilar Kompetensi Analis Kredit Perbankan",
        paragraphs: [
          "Program pengembangan SDM perkreditan perlu disusun berjenjang mulai dari analis pemula hingga komite kredit:",
        ],
        bullets: [
          "Analisis Keuangan & Arus Kas: normalisasi laporan keuangan UMKM/komersial, proyeksi kas, dan uji sensitivitas suku bunga/biaya.",
          "Penilaian Agunan (Collateral Valuation): metodologi valuasi properti, aset produktif, hingga mitigasi risiko hukum pengikatan jaminan.",
          "Penetapan Struktur & Covenant Kredit: menyelaraskan tenor, plafon, dan persyaratan dengan siklus kas usaha debitur.",
          "Monitoring & Restrukturisasi: deteksi dini penurunan kolektibilitas serta strategi penyelamatan dan penyelesaian kredit bermasalah.",
        ],
      },
    ],
    references: [
      "Banking Sales & Business Growth Academy (SBG) — Katalog 2027 RTI Institute",
    ],
    keywords: [
      "training analisis kredit bank",
      "pelatihan penilaian agunan bank",
      "kompetensi credit analyst bank",
    ],
    relatedAcademyCodes: ["SBG", "GRC"],
    ctaPath: "/academy/banking-sales-business-growth",
    ctaLabel: "Lihat Program Kredit & Bisnis (Academy SBG)",
  },
  {
    slug: "training-manajemen-risiko-rcsa-icaap-perbankan",
    title: "Peta Training Manajemen Risiko, RCSA & ICAAP per Jenjang Jabatan Bank",
    seoTitle: "Training Manajemen Risiko, RCSA & ICAAP Perbankan 2027",
    seoDescription:
      "Panduan penyusunan program pelatihan manajemen risiko bank (ERM, RCSA, KRI, Stress Testing, ICAAP/ILAAP) yang disesuaikan untuk staf, risk officer, manager, hingga eksekutif.",
    pillar: "risk-compliance",
    pillarLabel: "GRC, Audit & Kepatuhan",
    searchIntent: "Specialized Risk Training → GRC Academy Conversion",
    readingMinutes: 6,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Manajemen risiko melibatkan unit risiko, lini pertama (bisnis dan operasional), hingga direksi. Karena tanggung jawabnya berbeda, kebutuhan pelatihan setiap peran dan jenjang juga berbeda.",
    keyTakeaways: [
      "Lini pertama membutuhkan pemahaman praktis identifikasi risiko operasional, RCSA, dan pelaporan LED.",
      "Lini kedua memerlukan penguasaan KRI, stress testing, ICAAP/ILAAP, dan pemantauan Risk Appetite Statement.",
      "Eksekutif & Direksi fokus pada tata kelola risiko terintegrasi dan keterkaitan risiko terhadap permodalan & RBB.",
    ],
    sections: [
      {
        heading: "1. Menyesuaikan Kurikulum Risiko untuk 3 Lini Pertahanan",
        paragraphs: [
          "Pelatihan manajemen risiko sering kurang efektif bila seluruh peserta dari latar belakang berbeda digabung dalam satu materi umum. Pemisahan kurikulum berdasarkan fungsi membuat penerapan lebih konkret:",
        ],
        bullets: [
          "First Line (Cabang, Kredit, Operasional): workshop penyusunan RCSA unit, pencatatan Loss Event Database (LED), dan eskalasi KRI.",
          "Second Line (Manajemen Risiko & Kepatuhan): pemodelan stress testing, profil risiko, ICAAP/ILAAP, dan integrasi dengan RBB.",
          "Komite & Eksekutif: kalibrasi Risk Appetite Framework dan pengambilan keputusan berbasis risk-adjusted performance.",
        ],
      },
    ],
    references: [
      "Governance, Risk & Compliance Academy (GRC) — Katalog 2027 RTI Institute",
    ],
    keywords: [
      "training manajemen risiko perbankan",
      "training RCSA perbankan",
      "training ICAAP perbankan",
      "framework kompetensi risk management",
    ],
    relatedAcademyCodes: ["GRC", "TFB"],
    ctaPath: "/academy/governance-risk-compliance",
    ctaLabel: "Lihat 41 Program GRC & Manajemen Risiko",
  },
  {
    slug: "program-audit-internal-berbasis-risiko-dan-icofr-bank",
    title: "Program Audit Internal Berbasis Risiko (RBIA) & Kesiapan ICOFR Perbankan",
    seoTitle: "Pelatihan Audit Internal Bank (RBIA) & Kesiapan ICOFR 2027",
    seoDescription:
      "Pengembangan kompetensi auditor internal bank: Risk-Based Internal Audit (RBIA), pengujian kontrol ICOFR (COSO), audit TI/siber, dan penyusunan laporan audit bernilai strategis.",
    pillar: "risk-compliance",
    pillarLabel: "GRC, Audit & Kepatuhan",
    searchIntent: "Specialized Audit Training → IAC Academy Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Audit internal tidak hanya menilai kepatuhan prosedur. Pelajari bagaimana SKAI mengembangkan audit berbasis risiko, termasuk pengendalian pelaporan keuangan (ICoFR) dan sistem teknologi.",
    keyTakeaways: [
      "RBIA memprioritaskan sumber daya audit pada area dengan risiko inheren dan residual tertinggi.",
      "Pengujian ICOFR menuntut ketepatan Risk Control Matrix (RCM), Test of Design (ToD), dan Test of Operating Effectiveness (ToE).",
      "Auditor bank perlu melengkapi kemampuan data analytics serta pemahaman risiko TI dan siber.",
    ],
    sections: [
      {
        heading: "1. Fokus Penguatan Kompetensi SKAI 2027",
        paragraphs: [
          "Penguatan tim audit internal bank umumnya mencakup empat area prioritas:",
        ],
        bullets: [
          "Perencanaan Audit Berbasis Risiko (Annual Audit Plan & Risk Universe).",
          "Desain & Pengujian ICOFR berbasis kerangka COSO (RCM, Walkthrough, ToD/ToE).",
          "Audit Operasional, Perkreditan, dan Audit Teknologi Informasi / Keamanan Siber.",
          "Teknik penulisan temuan yang konstruktif, root-cause analysis, dan komunikasi dengan Komite Audit.",
        ],
      },
    ],
    references: [
      "Internal Audit, Assurance & Control Academy (IAC) — Katalog 2027 RTI Institute",
    ],
    keywords: [
      "pelatihan audit internal bank",
      "program audit internal berbasis risiko",
      "training ICOFR perbankan",
    ],
    relatedAcademyCodes: ["IAC", "GRC"],
    ctaPath: "/academy/internal-audit-internal-control",
    ctaLabel: "Lihat Program Audit Internal & ICOFR",
  },
  {
    slug: "pengembangan-kompetensi-apu-ppt-anti-fraud-uu-pdp-bank",
    title: "Pengembangan Kompetensi APU PPT, Anti-Fraud & Kepatuhan UU PDP di Bank",
    seoTitle: "Training APU PPT, Anti-Fraud & Kepatuhan UU PDP Perbankan",
    seoDescription:
      "Strategi pelatihan kepatuhan bank untuk APU PPT/PPPSPM, deteksi transaksi mencurigakan, investigasi anti-fraud, serta implementasi UU No. 27/2022 tentang Pelindungan Data Pribadi.",
    pillar: "risk-compliance",
    pillarLabel: "GRC, Audit & Kepatuhan",
    searchIntent: "Compliance & Fraud Training → GRC/Compliance Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Kejahatan keuangan digital, fraud internal maupun eksternal, serta pelindungan data nasabah perlu dipahami seluruh tim. Artikel ini membahas kebutuhan kompetensi dari petugas cabang hingga fungsi kepatuhan pusat.",
    keyTakeaways: [
      "Program APU PPT perlu menyertakan studi kasus tipologi pencucian uang digital & CDD/EDD praktis.",
      "Pencegahan fraud menggabungkan penguatan kontrol 4 pilar anti-fraud dan simulasi red-flag detection.",
      "Kepatuhan UU PDP (UU No. 27/2022) melibatkan HR, pemasaran, operasional, dan TI dalam tata kelola data nasabah.",
    ],
    sections: [
      {
        heading: "1. Membangun Budaya Kepatuhan yang Praktis di Seluruh Unit",
        paragraphs: [
          "Pelatihan kepatuhan akan lebih melekat bila peserta berlatih langsung menganalisis kasus transaksi mencurigakan, skenario manipulasi dokumen, dan prosedur penanganan insiden data pribadi.",
        ],
        bullets: [
          "Frontline & Cabang: identifikasi CDD/EDD, red flags rekayasa sosial, dan perlindungan data nasabah saat layanan.",
          "Unit Kepatuhan & Anti-Fraud: analisis transaksi mencurigakan, investigasi forensik dasar, dan pelaporan insiden.",
          "Pengelola Data & TI: pemetaan arus data pribadi, klasifikasi akses, dan prosedur respons kebocoran data.",
        ],
      },
    ],
    references: [
      "Referensi Regulasi & Dinamika Bisnis Perbankan 2027 — RTI Institute",
      "UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi",
    ],
    keywords: [
      "training APU PPT perbankan",
      "training anti fraud bank",
      "pelatihan UU PDP perbankan",
      "training regulatory compliance perbankan",
    ],
    relatedAcademyCodes: ["GRC", "OPX", "DTC"],
    ctaPath: "/regulasi",
    ctaLabel: "Lihat Peta 30 Regulasi & Program Terkait",
  },
  {
    slug: "pelatihan-cybersecurity-awareness-dan-bcm-perbankan",
    title: "Pelatihan Cybersecurity Awareness & BCM untuk Ketahanan Operasional Bank",
    seoTitle: "Pelatihan Cybersecurity Awareness & BCM Perbankan 2027",
    seoDescription:
      "Cara membangun ketahanan siber dan Business Continuity Management (BCM) pegawai bank melalui pelatihan awareness, simulasi insiden (tabletop exercise), dan tata kelola risiko TI.",
    pillar: "digital-cyber",
    pillarLabel: "Digital, AI & Cybersecurity",
    searchIntent: "Cyber & BCM Banking Training → DTC/OPX Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Perilaku pegawai berperan penting dalam keamanan siber. Pelatihan kesadaran keamanan dan latihan tabletop BCM dapat membantu bank meningkatkan kesiapan menghadapi gangguan operasional.",
    keyTakeaways: [
      "Seluruh pegawai bank memerlukan pelatihan cyber hygiene, anti-phishing, dan keamanan kerja hibrida.",
      "Tim TI & keamanan memerlukan pendalaman SOC awareness, kerangka VAPT, dan respons insiden.",
      "Simulasi BCM (tabletop exercise) menguji koordinasi lintas unit saat gangguan layanan inti terjadi.",
    ],
    sections: [
      {
        heading: "1. Program Berjenjang Ketahanan Siber & Operasional",
        paragraphs: [
          "Ketahanan operasional digital menuntut keterlibatan seluruh organisasi—bukan hanya divisi TI:",
        ],
        bullets: [
          "Seluruh Pegawai: kesadaran phishing, rekayasa sosial, pengelolaan kata sandi, dan pelaporan insiden cepat.",
          "Unit TI, Risiko & Operasional: tata kelola keamanan informasi, pengujian kerentanan, serta penyusunan & simulasi BCP/DRP.",
          "Manajemen & Eksekutif: pengambilan keputusan krisis siber, komunikasi pemangku kepentingan, dan keselarasan ketentuan TI perbankan.",
        ],
      },
    ],
    references: [
      "Digital Banking, Technology & Cybersecurity Academy (DTC) — Katalog 2027 RTI Institute",
    ],
    keywords: [
      "training cybersecurity awareness bank",
      "pelatihan BCM perbankan",
      "training digital banking",
    ],
    relatedAcademyCodes: ["DTC", "OPX", "GRC"],
    ctaPath: "/academy/digital-banking-technology-cybersecurity",
    ctaLabel: "Lihat 27 Program Digital & Cybersecurity",
  },
  {
    slug: "program-sustainable-finance-esg-dan-crms-perbankan",
    title: "Program Pelatihan Sustainable Finance, ESG & CRMS untuk Industri Perbankan",
    seoTitle: "Pelatihan Sustainable Finance, ESG & CRMS Perbankan 2027",
    seoDescription:
      "Mempersiapkan SDM bank menghadapi agenda keuangan berkelanjutan, Climate Risk Management & Scenario Analysis (CRMS), pembiayaan hijau, dan tata kelola ESG.",
    pillar: "esg-leadership",
    pillarLabel: "ESG, CRMS & Leadership",
    searchIntent: "ESG & CRMS Banking Training → ESG/GRC Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Risiko iklim dan prinsip ESG semakin relevan bagi keputusan kredit, manajemen risiko, dan pelaporan keberlanjutan. Artikel ini membahas kompetensi yang perlu dikembangkan bank menjelang 2027.",
    keyTakeaways: [
      "Risiko fisik dan risiko transisi iklim memengaruhi kualitas portofolio kredit sektor-sektor strategis.",
      "Tim risiko & bisnis perlu memahami kerangka CRMS, klasifikasi aktivitas berkelanjutan, dan pelaporan keberlanjutan.",
      "Pelatihan lintas fungsi (Bisnis, Risiko, Kepatuhan) mempercepat keselarasan implementasi ESG bank.",
    ],
    sections: [
      {
        heading: "1. Menjembatani Konsep ESG ke Praktik Kredit & Risiko Bank",
        paragraphs: [
          "Agar pelatihan ESG tidak berhenti pada tataran wacana, modul pembelajaran perlu menyentuh langsung aktivitas sehari-hari bankir: penilaian risiko lingkungan debitur, struktur pembiayaan transisi, pengumpulan data emisi portofolio, dan tata kelola CRMS.",
        ],
      },
    ],
    references: [
      "Hot Topic: Climate Risk & Sustainable Finance 2027 — RTI Institute",
    ],
    keywords: [
      "pelatihan sustainable finance bank",
      "training CRMS OJK",
      "pelatihan ESG perbankan",
    ],
    relatedAcademyCodes: ["GRC", "SBG", "TFB"],
    ctaPath: "/topik/climate-risk-sustainable-finance",
    ctaLabel: "Lihat Program Prioritas Climate Risk & ESG",
  },
  {
    slug: "pengembangan-kompetensi-branch-manager-cx-dan-treasury-alco",
    title: "Penguatan Kompetensi Branch Manager, Customer Experience & Treasury/ALCO",
    seoTitle: "Pelatihan Branch Manager, Customer Experience & Treasury/ALCO Bank",
    seoDescription:
      "Panduan mengembangkan kapabilitas pemimpin cabang (branch manager), tim layanan & CX, serta fungsi Treasury/ALCO untuk mendorong pertumbuhan CASA dan profitabilitas bank.",
    pillar: "credit-business",
    pillarLabel: "Kredit, Bisnis & CX",
    searchIntent: "Leadership, CX & Treasury Training → Multi-Academy Conversion",
    readingMinutes: 5,
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-22",
    reviewer: "Tim Kurikulum RTI Institute",
    status: "PUBLISHED",
    summary:
      "Pertumbuhan dana murah (CASA), kualitas layanan nasabah, dan pengelolaan likuiditas serta margin (ALCO) saling berkaitan. Kenali kemampuan yang membantu tim cabang, layanan, dan treasury bekerja lebih selaras.",
    keyTakeaways: [
      "Branch Manager berperan ganda sebagai motor bisnis (funding/lending), pengendali kontrol cabang, dan coach tim.",
      "Service excellence dan penanganan keluhan yang sigap membangun customer trust serta loyalitas dana murah.",
      "Fungsi Treasury & ALCO menjaga keseimbangan likuiditas (LCR/NSFR), biaya dana, dan risiko suku bunga.",
    ],
    sections: [
      {
        heading: "1. Integrasi Kompetensi Bisnis, Layanan & Pengelolaan Neraca",
        paragraphs: [
          "Pelatihan terpadu di tiga fungsi ini membantu bank menciptakan pertumbuhan yang sehat sekaligus terjaga profitabilitasnya:",
        ],
        bullets: [
          "Branch Leadership: pengelolaan target cabang, coaching tim sales/layanan, dan pengawasan operasional harian.",
          "Customer Experience (CX): standar layanan omnichannel, empati penanganan komplain, dan peningkatan retensi nasabah.",
          "Treasury & ALCO: manajemen likuiditas, FTP (Funds Transfer Pricing), strategi suku bunga, dan optimalisasi neraca.",
        ],
      },
    ],
    references: [
      "Customer Experience Academy (CXS), Treasury & Finance Academy (TFB), dan Leadership Academy (LHP) — RTI Institute",
    ],
    keywords: [
      "program pengembangan kompetensi branch manager",
      "pelatihan customer experience perbankan",
      "pelatihan treasury dan ALCO bank",
      "training funding dan lending",
    ],
    relatedAcademyCodes: ["CXS", "TFB", "LHP", "SBG"],
    ctaPath: "/pathway",
    ctaLabel: "Lihat 15 Learning Pathway Spesialis",
  },
];

/** Remaining editorial backlog (Draft/Planned) completing the 20-topic content roadmap. */
export const INSIGHT_EDITORIAL_BACKLOG_PLANNED: Array<{
  title: string;
  pillar: string;
  status: "IN_REVIEW" | "DRAFT";
}> = [
  { title: "Strategi Menentukan Prioritas Pelatihan Karyawan Bank Berdasarkan Profil Risiko", pillar: "Strategi HRD & L&D Bank", status: "IN_REVIEW" },
  { title: "Cara Menentukan Learning Outcomes yang Terukur dalam Silabus Pelatihan Bank", pillar: "Strategi HRD & L&D Bank", status: "IN_REVIEW" },
  { title: "Pengembangan Kompetensi Operasional Cabang, Settlement & Rekonsiliasi", pillar: "Operasional Perbankan", status: "DRAFT" },
  { title: "Penerapan AI Governance & Produktivitas AI yang Aman bagi Pegawai Bank", pillar: "Digital, AI & Cybersecurity", status: "IN_REVIEW" },
  { title: "Pelatihan Liquidity Risk Management, LCR & NSFR untuk Tim Treasury", pillar: "Treasury & ALCO", status: "DRAFT" },
  { title: "Membangun Corporate University Perbankan Berbasis Competency Matrix", pillar: "Strategi HRD & L&D Bank", status: "DRAFT" },
  { title: "Penguatan Kompetensi Perbankan Syariah: Akad, Kepatuhan & Pembiayaan", pillar: "Perbankan Syariah", status: "DRAFT" },
  { title: "Strategi Evaluasi Kompetensi Pasca-Pelatihan (30–60–90 Hari) untuk User Division", pillar: "Strategi HRD & L&D Bank", status: "DRAFT" },
];

export function getPublishedInsightBySlug(slug: string): InsightArticle | undefined {
  return INSIGHT_ARTICLES_2027.find((article) => article.status === "PUBLISHED" && article.slug === slug);
}
