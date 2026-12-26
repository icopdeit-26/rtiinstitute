import rawRef from "./catalog-reference-2027.json";
import type { SyllabusSession, TrainingChecklist } from "@/lib/catalog/training-kits";

export interface CalendarProgramRef {
  code: string | null;
  label: string;
  raw: string;
}

export interface MonthlyCalendarRow {
  month: string;
  theme: string;
  momentum: string;
  basic: CalendarProgramRef[];
  intermediate: CalendarProgramRef[];
  advanced: CalendarProgramRef[];
  executive: CalendarProgramRef[];
}

export interface SegmentCalendarRow {
  segment: string;
  q1: CalendarProgramRef[];
  q2: CalendarProgramRef[];
  q3: CalendarProgramRef[];
  q4: CalendarProgramRef[];
}

export interface CompetencyFunctionRow {
  functionName: string;
  staff: CalendarProgramRef[];
  supervisor: CalendarProgramRef[];
  manager: CalendarProgramRef[];
  executive: CalendarProgramRef[];
}

export interface CoreCompetencyRow {
  competency: string;
  code: string | null;
  label: string;
  raw: string;
}

export interface StrategicGoalMatrixRow {
  goal: string;
  scores: Record<string, number>;
}

export interface RadarRegulationItem {
  title: string;
  date: string;
  implication: string;
  programTitle: string;
  programCode: string | null;
}

export interface HotTopicPriorityProgram {
  code: string;
  title: string;
  level: string;
  days: number;
  coreProgramCode: string;
  tierKey: string;
  inhousePriceJt: number;
}

export interface HotTopicPriorityGroup {
  no: number;
  slug: string;
  titleId: string;
  regulationsText: string;
  priorityPrograms: HotTopicPriorityProgram[];
}

export interface CooperationSchemeItem {
  name: string;
  mechanism: string;
  bestFor: string;
}

export interface ProposalAllocationRow {
  quarter: string;
  code: string;
  program: string;
  credits: number;
  payPerClassJt: number;
}

export interface MarketSurveyRow {
  benchmark: string;
  marketPrice: string;
  source: string;
}

export interface FlagshipExtraMeta {
  code: string;
  regulatoryRelevance: string;
  learningCredit: number;
  relatedProgramCodes: string[];
}

export const ANNUAL_CALENDAR_MONTHLY = rawRef.calendarMonthly as MonthlyCalendarRow[];
export const ANNUAL_CALENDAR_BY_SEGMENT = rawRef.calendarBySegment as SegmentCalendarRow[];
export const COMPETENCY_MATRIX_FUNCTIONS = rawRef.competencyFunctions as CompetencyFunctionRow[];
export const CORE_COMPETENCIES_ALL_STAFF = rawRef.coreCompetencies as CoreCompetencyRow[];
export const STRATEGIC_GOALS_ACADEMY_MATRIX = rawRef.strategicGoalsMatrix as StrategicGoalMatrixRow[];
export const REGULATORY_RADAR_2027 = rawRef.radarItems as RadarRegulationItem[];
export const RESEARCH_SOURCES_2027 = rawRef.researchSources as string[];
export const HOT_TOPICS_PRIORITY_2027 = rawRef.hotTopicsPriority as HotTopicPriorityGroup[];
export const COOPERATION_SCHEMES_2027 = rawRef.cooperationSchemes as CooperationSchemeItem[];
export const PROPOSAL_ALLOCATION_36_CREDITS = rawRef.proposalAllocation36 as ProposalAllocationRow[];
export const MARKET_SURVEY_BENCHMARKS_2027 = rawRef.marketSurveyBenchmarks as MarketSurveyRow[];
export const FLAGSHIP_EXTRA_META = rawRef.flagshipExtra as FlagshipExtraMeta[];

export const STRATEGIC_GOALS_ACADEMY_CODES = [
  "SBG",
  "OPX",
  "TFB",
  "CSD",
  "GRC",
  "IAC",
  "DTC",
  "CXS",
  "LHP",
  "SBC",
  "RDG",
  "ISB",
] as const;

// ============================================================================
// INDUSTRY INDICATORS & BUSINESS DYNAMICS 2027 (Status per 21 Nov 2026)
// ============================================================================

export const INDUSTRY_INDICATORS_NATIONAL = [
  { indicator: "Pertumbuhan kredit perbankan", value: "13,21%", period: "Okt 2026, yoy (BI)" },
  { indicator: "Pertumbuhan DPK perbankan", value: "8,22%", period: "Sep 2026, yoy (OJK)" },
  { indicator: "NPL gross perbankan", value: "2,07%", period: "Sep 2026 (OJK); net 0,82%" },
  { indicator: "BI-Rate", value: "6,00%", period: "RDG 17–18 Nov 2026, naik 25 bps" },
  { indicator: "Rasio AL/DPK", value: "23,22%", period: "Okt 2026 (BI)" },
  { indicator: "Kisaran target kredit 2027", value: "9–13%", period: "Bank Indonesia, Jan 2026" },
] as const;

export const INDUSTRY_INDICATORS_DETAILED = [
  { indicator: "Kredit perbankan (+13,26% yoy)", value: "Rp9.245 T", period: "Sep 2026" },
  { indicator: "Dana pihak ketiga (+8,22% yoy)", value: "Rp10.492 T", period: "Sep 2026" },
  { indicator: "Capital Adequacy Ratio (CAR) industri", value: "24,3%", period: "Sep 2026" },
  { indicator: "Net Interest Margin (NIM)", value: "4,29%", period: "Sep 2025: 4,58%" },
  { indicator: "Loan at Risk (LaR)", value: "8,5%", period: "Sep 2026 (OJK)" },
  { indicator: "Pertumbuhan kredit UMKM", value: "2,68%", period: "Sep 2026, yoy" },
  { indicator: "Pertumbuhan ekonomi Tw III-2026", value: "5,47%", period: "yoy (BPS)" },
  { indicator: "Pertumbuhan ekonomi Tw II-2026", value: "5,29%", period: "yoy (BPS)" },
  { indicator: "Pertumbuhan kredit investasi", value: "23,20%", period: "Sep 2026, yoy" },
  { indicator: "Pertumbuhan kredit konsumsi", value: "4,86%", period: "Sep 2026, yoy" },
  { indicator: "Pengguna QRIS", value: "65,77 jt", period: "Juni 2026" },
  { indicator: "Merchant QRIS (96,68% UMKM)", value: "44,86 jt", period: "Juni 2026" },
  { indicator: "Laporan scam ke IASC", value: "741.545", period: "Nov 2024 – Okt 2026" },
  { indicator: "Pemda pengguna KKI segmen pemerintah", value: "267", period: "s.d. akhir 2025" },
] as const;

export const BUSINESS_DYNAMICS_2027 = [
  {
    no: "01",
    title: "Pertumbuhan kredit lebih cepat dari dana",
    summary:
      "Kredit tumbuh ~13% sementara DPK 8,22%. Persaingan dana murah akan berlanjut pada 2027 sehingga kompetensi CASA, pricing, dan ALM menjadi kritikal.",
    implicationTitle: "Funding & ALM",
    implicationScope: "CASA, pricing, FTP, ALCO",
    academies: ["SBG", "TFB", "RDG"],
    flagshipCode: "FLG-02",
  },
  {
    no: "02",
    title: "Biaya dana dan NIM tertekan",
    summary:
      "BI-Rate naik ke 6,00% untuk menjaga stabilitas rupiah dan NIM industri turun ke 4,29% dari 4,58%. Bank perlu mengelola repricing, FTP, dan efisiensi biaya.",
    implicationTitle: "Profitability & Balance Sheet",
    implicationScope: "NIM, risk-based pricing, BOPO",
    academies: ["TFB", "SBG", "CSD"],
    flagshipCode: "FLG-06",
  },
  {
    no: "03",
    title: "Kualitas aset tetap dijaga",
    summary:
      "NPL industri 2,07% dan LAR 8,5% (Sep 2026) di tengah pertumbuhan kredit dua digit. Analisis arus kas, EWS, agunan, dan restrukturisasi tetap menjadi prioritas.",
    implicationTitle: "Credit Quality",
    implicationScope: "Cash-flow lending, EWS, restrukturisasi",
    academies: ["SBG", "GRC", "IAC"],
    flagshipCode: "FLG-03",
  },
  {
    no: "04",
    title: "Permintaan bergantung daya beli & ekspansi UMKM",
    summary:
      "Kredit UMKM baru tumbuh 2,68% sementara kredit investasi 23,20%. Diperlukan kompetensi analisis UMKM, rantai pasok, dan ekosistem keuangan daerah.",
    implicationTitle: "Regional & UMKM Ecosystem",
    implicationScope: "Pemda, ETPD, rantai pasok, UMKM produktif",
    academies: ["RDG", "SBG", "SBC"],
    flagshipCode: "FLG-13",
  },
  {
    no: "05",
    title: "Regulasi baru mulai berlaku 2027–2028",
    summary:
      "RBB 2028 menjadi RBB pertama berdasarkan POJK 17/2026 (batas 30 Nov 2027), PSPK 1 & 2 efektif 1 Jan 2027, Panduan CRMS 2026 (7 buku), dan PADK TI 2026.",
    implicationTitle: "Regulatory Readiness",
    implicationScope: "RBB, CRMS/PSPK, GRC, ICOFR",
    academies: ["CSD", "SBC", "GRC"],
    flagshipCode: "FLG-14",
  },
  {
    no: "06",
    title: "Risiko digital, penipuan & adopsi AI",
    summary:
      "Laporan penipuan ke IASC melampaui 741 ribu, ancaman ransomware meningkat, dan adopsi AI menuntut literasi keamanan siber serta tata kelola AI di seluruh lini.",
    implicationTitle: "Digital Trust & AI Governance",
    implicationScope: "AI, siber, anti-fraud, layanan",
    academies: ["DTC", "GRC", "CXS"],
    flagshipCode: "FLG-11",
  },
] as const;

// ============================================================================
// ABOUT RTI INSTITUTE, METHODOLOGY, QA & PARTNERSHIP DATA (Doc 02 & 03)
// ============================================================================

export const RTI_FOUR_ROLES = [
  {
    no: "01",
    title: "Learning Architect",
    description:
      "Menyusun kurikulum, jalur belajar, dan kalender pelatihan berdasarkan RBB, KPI, dan hasil TNA.",
  },
  {
    no: "02",
    title: "Capability Builder",
    description:
      "Menyelenggarakan pelatihan dengan latihan praktik, studi kasus bank, dan hasil belajar yang bisa diterapkan di unit kerja.",
  },
  {
    no: "03",
    title: "Implementation Partner",
    description:
      "Mendampingi tim menerapkan hasil belajar ke dalam SOP, dashboard, kebijakan, dan proses kerja.",
  },
  {
    no: "04",
    title: "Strategic Advisor",
    description:
      "Memberikan masukan terkait regulasi, risiko, dan kebutuhan bisnis yang memengaruhi kompetensi tim.",
  },
] as const;

export const PARTNERSHIP_STAGES = [
  {
    stage: "01",
    title: "Pelatihan Individual",
    scope: "Kelas sesuai kebutuhan unit kerja, dengan biaya per kelas atau per peserta.",
    result: "Kompetensi individu",
  },
  {
    stage: "02",
    title: "Kontrak Kompetensi Tahunan",
    scope: "Paket 12–60 kelas, kalender 2027, TNA, dan laporan evaluasi berkala.",
    result: "Kapabilitas unit kerja",
  },
  {
    stage: "03",
    title: "Pendampingan Implementasi",
    scope: "Coaching, proyek penerapan, serta penyusunan SOP, dashboard, dan RCM setelah pelatihan.",
    result: "Perubahan proses & perilaku",
  },
  {
    stage: "04",
    title: "Konsultasi Berkelanjutan",
    scope: "Advisory untuk RBB, GRC, ICOFR, CRMS, AI, dan transformasi organisasi.",
    result: "Kinerja & ketahanan institusi",
  },
] as const;

export const PARTNERSHIP_GOVERNANCE = [
  {
    no: "1",
    title: "Steering Committee",
    description: "SDM bank & RTI Institute; menetapkan prioritas dan menyetujui kalender tahunan.",
  },
  {
    no: "2",
    title: "Learning Partner Manager",
    description: "Satu titik kontak terdedikasi untuk perencanaan, logistik, dan pelaporan.",
  },
  {
    no: "3",
    title: "Quarterly Business Review",
    description: "Review capaian pembelajaran, penyerapan anggaran, dan penyesuaian kalender.",
  },
  {
    no: "4",
    title: "Annual Impact Report",
    description: "Ringkasan evaluasi Level 1–4 serta rekomendasi TNA untuk tahun anggaran berikutnya.",
  },
] as const;

export const CAPABILITY_MODEL_6_STEPS = [
  { step: "01", title: "Diagnose", caption: "Memetakan kebutuhan dan kesenjangan kompetensi berdasarkan RBB dan KPI." },
  { step: "02", title: "Design", caption: "Menyesuaikan kurikulum, studi kasus, dan hasil belajar dengan kebutuhan bank." },
  { step: "03", title: "Deliver", caption: "Belajar melalui workshop, simulasi, role-play, dan masterclass." },
  { step: "04", title: "Apply", caption: "Menyusun rencana aksi dan menerapkan hasil belajar di unit kerja." },
  { step: "05", title: "Reinforce", caption: "Memperkuat penerapan hasil belajar melalui coaching, microlearning, klinik, dan komunitas praktik." },
  { step: "06", title: "Measure", caption: "Mengukur hasil belajar melalui evaluasi Kirkpatrick Level 1–4 dan analisis pembelajaran." },
] as const;

export const DESIGN_PRINCIPLES_5 = [
  {
    title: "Business-first",
    description: "Setiap program dimulai dari kebutuhan bisnis dan sasaran RBB.",
  },
  {
    title: "Regulation-aware",
    description: "Kurikulum dipetakan ke peraturan mengikat, pedoman regulator, standar, dan praktik terbaik.",
  },
  {
    title: "Practitioner-led",
    description: "Difasilitasi praktisi yang memahami realitas bisnis, risiko, dan operasional perbankan.",
  },
  {
    title: "70-20-10",
    description: "Kelas formal (10%) dirangkai dengan coaching/clinic (20%) dan penerapan di pekerjaan (70%).",
  },
  {
    title: "Measurable",
    description: "Target pembelajaran dan indikator bisnis dipisahkan, diukur, dan dilaporkan secara transparan.",
  },
] as const;

export const DELIVERY_METHODS_12 = [
  { method: "In-House Training", desc: "Pelatihan tatap muka terkustomisasi khusus untuk tim internal bank", bestFor: "Keselarasan lintas unit / cabang", levels: "B · I · A · E" },
  { method: "Public / Open Class", desc: "Kelas terbuka per peserta bersama praktisi dari berbagai bank", bestFor: "Peserta sedikit & kebutuhan spesialis", levels: "B · I · A" },
  { method: "Virtual / Online Live", desc: "Sesi daring interaktif dengan breakout room dan latihan langsung", bestFor: "Jaringan cabang tersebar secara geografis", levels: "B · I · A" },
  { method: "Hybrid / Blended", desc: "Kombinasi daring dan tatap muka secara sinkron atau bertahap", bestFor: "Kantor pusat + cabang sekaligus", levels: "B · I · A" },
  { method: "Interactive Workshop", desc: "Praktik intensif dan penyusunan working paper di kelas", bestFor: "Menghasilkan template & dokumen kerja", levels: "I · A" },
  { method: "Masterclass", desc: "Pendalaman kompetensi spesialis bersama praktisi senior", bestFor: "Spesialis, reviewer, dan manajer", levels: "A · E" },
  { method: "Business Simulation", desc: "Simulasi situasi bisnis perbankan berbasis skenario nyata", bestFor: "ALCO, komite kredit, krisis siber, cabang", levels: "I · A · E" },
  { method: "Executive Briefing", desc: "Strategic insights ringkas 2–4 jam bagi manajemen puncak", bestFor: "Direksi, komisaris, kepala divisi", levels: "E" },
  { method: "Coaching & Mentoring", desc: "Pendampingan individu atau kelompok pascapelatihan", bestFor: "Penerapan action plan 30–60–90 hari", levels: "A · E" },
  { method: "Learning Bootcamp", desc: "Pembelajaran intensif multi-hari / multi-modul terstruktur", bestFor: "Akselerasi peran baru (mis. Branch Manager)", levels: "I · A" },
  { method: "Action Learning Project", desc: "Penyelesaian masalah aktual organisasi dengan pendampingan", bestFor: "Isu bisnis atau regulasi prioritas", levels: "A · E" },
  { method: "Training of Trainers & Certification Prep", desc: "Pengembangan fasilitator internal, microlearning & persiapan sertifikasi profesi", bestFor: "Replikasi internal & kesiapan uji kompetensi", levels: "B · I · A" },
] as const;

export const KIRKPATRICK_LEVELS = [
  { level: "Level 1", focus: "Reaction", description: "Mengukur kepuasan dan relevansi materi bagi peserta.", instrument: "Survei reaksi, Net Learner Score" },
  { level: "Level 2", focus: "Learning", description: "Mengukur peningkatan pengetahuan dan kompetensi melalui assessment.", instrument: "Pre/post-test, penilaian workbook" },
  { level: "Level 3", focus: "Behavior", description: "Mengukur penerapan hasil pembelajaran dalam pekerjaan.", instrument: "Action plan review, survei atasan 30–60–90 hari" },
  { level: "Level 4", focus: "Results", description: "Mengukur kontribusi pembelajaran terhadap pencapaian target organisasi.", instrument: "Indikator bisnis terpilih, analisis kontribusi" },
] as const;

export const QUALITY_TARGETS_6 = [
  { metric: "Participant Satisfaction", target: "≥ 90%" },
  { metric: "Training Completion Rate", target: "≥ 95%" },
  { metric: "Knowledge Improvement", target: "≥ 20 poin persentase" },
  { metric: "Post-Test Achievement", target: "≥ 80% peserta mencapai nilai 75" },
  { metric: "Practical Assignment Completion", target: "≥ 90%" },
  { metric: "Action Plan Development", target: "100% pada program yang relevan" },
] as const;

export const WHY_RTI_12 = [
  { no: "01", title: "Banking industry-focused learning", desc: "Kurikulum dirancang khusus untuk perbankan, dengan konteks bank umum, BPD, syariah, dan digital." },
  { no: "02", title: "Regulatory-responsive curriculum", desc: "Materi dipetakan ke POJK, SEOJK, pedoman OJK/BI, dan standar terbaru 2026–2027." },
  { no: "03", title: "Practitioner-based learning", desc: "Difasilitasi praktisi yang memahami realitas bisnis, risiko, dan operasional bank." },
  { no: "04", title: "Expert associate trainer network", desc: "Trainer dipilih berdasarkan kesesuaian keahlian dengan program dan verifikasi sertifikasi." },
  { no: "05", title: "Customized learning solutions", desc: "Studi kasus, data, dan hasil belajar disesuaikan dengan kebijakan internal bank." },
  { no: "06", title: "Practical tools and deliverables", desc: "Workbook, template, model Excel, dan playbook yang dipakai setelah kelas." },
  { no: "07", title: "Business case-based methodology", desc: "Pembelajaran berangkat dari masalah bisnis nyata, bukan sekadar teori." },
  { no: "08", title: "Competency-based learning pathways", desc: "4 level kompetensi dan 15 pathway dari staf hingga eksekutif." },
  { no: "09", title: "Flexible commercial arrangement", desc: "Pilihan biaya per kelas, Learning Credit, beberapa batch, hingga kemitraan tahunan." },
  { no: "10", title: "Measurable learning outcomes", desc: "Evaluasi Kirkpatrick dengan target terukur dan laporan per program." },
  { no: "11", title: "Integrated training and consulting", desc: "Pelatihan dapat dilanjutkan dengan pendampingan implementasi dan advisory." },
  { no: "12", title: "Sustainable learning partnership", desc: "Hubungan jangka panjang yang tumbuh bersama prioritas strategis bank." },
] as const;

export const REGISTRATION_PROCESS_6 = [
  { step: "01", title: "Konsultasi kebutuhan", desc: "Diskusi awal bersama SDM dan unit kerja, lalu pengisian formulir TNA." },
  { step: "02", title: "Usulan & penawaran", desc: "Rekomendasi program, metode, jadwal, dan penawaran harga (target 3 hari kerja)." },
  { step: "03", title: "Kustomisasi", desc: "Penyesuaian kurikulum dan studi kasus, serta peninjauan profil trainer yang telah diverifikasi." },
  { step: "04", title: "Konfirmasi", desc: "Persetujuan proposal, penerbitan PO/SPK, dan rencana logistik." },
  { step: "05", title: "Pelaksanaan", desc: "Pre-test, kelas interaktif, monitoring keaktifan, dan post-test." },
  { step: "06", title: "Evaluasi & laporan", desc: "Laporan evaluasi pelaksanaan, rekomendasi, dan tindak lanjut 30–60–90 hari." },
] as const;

export const ANNUAL_PARTNERSHIP_CYCLE_5 = [
  { step: "1", title: "TNA & Kalender", period: "Nov–Des" },
  { step: "2", title: "Kontrak & Kredit", period: "Jan" },
  { step: "3", title: "Pelaksanaan", period: "Feb–Nov" },
  { step: "4", title: "Quarterly Review", period: "Tiap triwulan" },
  { step: "5", title: "Impact Report", period: "Des" },
] as const;

export const DIRECTORATE_BUDGET_SIMULATION = {
  title: "Contoh Simulasi Anggaran Satu Direktorat (Pay per Class)",
  rows: [
    { component: "Intermediate Workshop 2 hari (mis. SBG-F02, SBG-L02)", classes: 6, unitPriceJt: 35, subtotalJt: 210 },
    { component: "Advanced 2 hari (mis. SBG-F03, SBG-L14)", classes: 3, unitPriceJt: 46.5, subtotalJt: 139.5 },
    { component: "Executive Briefing (mis. ALCO, RBB)", classes: 2, unitPriceJt: 12.5, subtotalJt: 25 },
  ],
  totalClasses: 11,
  equivalentCredits: 20.5,
  totalPayPerClassJt: 374.5,
  alternativeLabel: "Alternatif: Professional Learning Partnership (24 kredit; sisa 3,5 kredit untuk kelas tambahan)",
  alternativePriceJt: 395,
  note: "Paket kemitraan menambah TNA per direktorat, learning dashboard kuartalan, 2 sesi review, dan 8 jam konsultasi. Pilih paket bila nilai layanan tambahan dibutuhkan; untuk kebutuhan kelas saja, pay per class dengan potongan multi-batch dapat lebih efisien.",
} as const;

export const CREDIT_CONVERSION_OFFICIAL = [
  { format: "Executive Briefing / Webinar", credits: 0.5 },
  { format: "Online Full-Day", credits: 0.75 },
  { format: "Kelas Basic / Intermediate 1 hari", credits: 1 },
  { format: "Kelas Basic / Intermediate 2 hari", credits: 2 },
  { format: "Executive Masterclass 1 hari", credits: 2 },
  { format: "Advanced 2 hari", credits: 2.5 },
  { format: "Professional Masterclass 3 hari", credits: 3.5 },
  { format: "Specialized Bootcamp 5 hari", credits: 6 },
] as const;

export const PRICING_FACTORS_2027 = [
  "Jumlah peserta & jumlah batch",
  "Durasi dan level program",
  "Tingkat kustomisasi materi & studi kasus",
  "Kualifikasi dan jumlah trainer",
  "Lokasi pelaksanaan (Jabodetabek, kota lain, atau daring)",
  "Kebutuhan konsultasi / pendampingan pascakelas",
  "Kebutuhan asesmen & sertifikasi profesi",
  "Penggunaan LMS, simulasi, atau tools khusus",
] as const;

export const COMPETENCY_LEVELS_4 = [
  { code: "BASIC", levelNo: 1, name: "Basic", verb: "Memahami", desc: "Fondasi pengetahuan produk, proses, kepatuhan dasar, dan standar kerja bagi staf baru dan officer." },
  { code: "INTERMEDIATE", levelNo: 2, name: "Intermediate", verb: "Menerapkan", desc: "Penguasaan teknik analisis, praktik lapangan, dan penyusunan kertas kerja bagi praktisi, analis, dan supervisor." },
  { code: "ADVANCED", levelNo: 3, name: "Advanced", verb: "Mengoptimalkan", desc: "Perancangan strategi unit, pemodelan kompleks, dan pengambilan keputusan bagi manajer, spesialis senior, dan pemimpin cabang." },
  { code: "EXECUTIVE", levelNo: 4, name: "Executive", verb: "Mengarahkan", desc: "Arah strategis, tata kelola puncak, dan pengawasan risiko korporasi bagi kepala divisi, direksi, dan dewan komisaris." },
] as const;

// ============================================================================
// OFFICIAL DOWNLOADABLE DOCUMENTS (Public Resource Center /dokumen)
// ============================================================================

export interface CatalogDownloadItem {
  id: string;
  code: string;
  title: string;
  category: "CATALOG" | "PLANNING" | "PRICING" | "REGULATION" | "TEMPLATE";
  format: "PDF" | "DOCX" | "XLSX";
  sizeLabel: string;
  fileUrl: string;
  description: string;
  relatedWebHref: string;
  relatedWebLabel: string;
}

export const CATALOG_DOWNLOADS_2027: CatalogDownloadItem[] = [
  {
    id: "doc-01",
    code: "DOC-01",
    title: "Banking Learning & Development Catalog 2027 (Lengkap)",
    category: "CATALOG",
    format: "PDF",
    sizeLabel: "10,8 MB",
    fileUrl: "/downloads/01_Banking_LD_Catalog_2027_RTI_Institute.pdf",
    description: "Katalog resmi lengkap 2027 edisi cetak dengan 306 program (25 elemen), 12 Academy, 15 Flagship, 15 Learning Pathway, 8 Hot Topics, Kalender, dan Pricing Matrix.",
    relatedWebHref: "/program",
    relatedWebLabel: "Buka katalog daring terkini",
  },
  {
    id: "doc-02",
    code: "DOC-02",
    title: "Katalog Editable Banking L&D 2027 (Microsoft Word)",
    category: "CATALOG",
    format: "DOCX",
    sizeLabel: "498 KB",
    fileUrl: "/downloads/02_Katalog_Editable_Banking_LD_2027.docx",
    description: "Versi editable proposal kerja sama & katalog lengkap 2027 untuk memudahkan Divisi SDM menyusun nota dinas atau lampiran rencana pelatihan internal.",
    relatedWebHref: "/tentang",
    relatedWebLabel: "Lihat Profil & Metodologi",
  },
  {
    id: "doc-03",
    code: "DOC-03",
    title: "Executive Summary Banking L&D Catalog 2027",
    category: "CATALOG",
    format: "PDF",
    sizeLabel: "3,2 MB",
    fileUrl: "/downloads/03_Executive_Summary_Catalog_2027.pdf",
    description: "Ringkasan eksekutif 12 halaman bagi Direksi & Kepala Divisi SDM: Strategic Partnership Model, Industry Outlook, 8 Hot Topics, 15 Flagship, dan Paket Tahunan.",
    relatedWebHref: "/tentang",
    relatedWebLabel: "Lihat Model Kemitraan",
  },
  {
    id: "doc-04",
    code: "DOC-04",
    title: "Master Workbook: Program, Pricing & Calendar 2027",
    category: "PLANNING",
    format: "XLSX",
    sizeLabel: "467 KB",
    fileUrl: "/downloads/04_Master_Program_Pricing_Calendar_2027.xlsx",
    description: "Workbook Excel 10 sheet terhubung formula: Master Program 306 baris × 25 elemen, Flagship A/B/C, Hot Topics, Competency Matrix, Calendar, Pricing, Partnership, Market Survey & References.",
    relatedWebHref: "/program",
    relatedWebLabel: "Filter Program Interaktif",
  },
  {
    id: "doc-05",
    code: "DOC-05",
    title: "Competency Matrix & 15 Learning Pathways 2027",
    category: "PLANNING",
    format: "PDF",
    sizeLabel: "571 KB",
    fileUrl: "/downloads/05_Competency_Matrix_Pathway_2027.pdf",
    description: "Peta 15 jalur karier berjenjang, Matriks Kompetensi 13 Fungsi × 4 Jenjang Jabatan, 6 Kompetensi Inti, serta pemetaan 13 Sasaran Strategis × 12 Academy.",
    relatedWebHref: "/pathway",
    relatedWebLabel: "Buka Matriks Kompetensi",
  },
  {
    id: "doc-06",
    code: "DOC-06",
    title: "Annual Training Calendar 2027",
    category: "PLANNING",
    format: "PDF",
    sizeLabel: "436 KB",
    fileUrl: "/downloads/06_Annual_Training_Calendar_2027.pdf",
    description: "Kalender pembelajaran 12 bulan (Jan–Des 2027) per level kompetensi dan kalender triwulanan per 7 segmen unit kerja bank yang selaras siklus RBB.",
    relatedWebHref: "/kalender",
    relatedWebLabel: "Buka Kalender 2027 Interaktif",
  },
  {
    id: "doc-07",
    code: "DOC-07",
    title: "Training Investment & Pricing Matrix 2027",
    category: "PRICING",
    format: "PDF",
    sizeLabel: "450 KB",
    fileUrl: "/downloads/07_Investment_Pricing_Matrix_2027.pdf",
    description: "Tier harga In-House, Online/Hybrid, Kelas Publik, titik impas, 5 Paket Annual Learning Partnership, konversi Learning Credit, 9 Bundel Konsultasi, dan benchmark survei pasar.",
    relatedWebHref: "/harga",
    relatedWebLabel: "Buka Kalkulator & Harga",
  },
  {
    id: "doc-08",
    code: "DOC-08",
    title: "Brosur 15 Flagship Training Programs 2027",
    category: "CATALOG",
    format: "PDF",
    sizeLabel: "3,4 MB",
    fileUrl: "/downloads/08_Flagship_Training_Brochure_2027.pdf",
    description: "Profil lengkap 15 program unggulan (FLG-01 s.d. FLG-15) lengkap dengan 4-stage learning journey, agenda, deliverable, indikator dampak, dan opsi investasi A/B/C.",
    relatedWebHref: "/flagship",
    relatedWebLabel: "Jelajahi 15 Flagship",
  },
  {
    id: "doc-11",
    code: "DOC-11",
    title: "Referensi Regulasi & Dinamika Bisnis 2027",
    category: "REGULATION",
    format: "PDF",
    sizeLabel: "403 KB",
    fileUrl: "/downloads/11_Referensi_Regulasi_Dinamika_Bisnis_2027.pdf",
    description: "Daftar rujukan 2026–2027: indikator perbankan OJK/BI/BPS, Radar Regulasi 2027 (8 ketentuan baru), 6 dinamika bisnis, 30 acuan regulasi/standar, dan 21 sumber riset.",
    relatedWebHref: "/regulasi",
    relatedWebLabel: "Buka Radar Regulasi 2027",
  },
  {
    id: "doc-12",
    code: "DOC-12",
    title: "Training Needs Analysis (TNA) Form 2027",
    category: "TEMPLATE",
    format: "DOCX",
    sizeLabel: "306 KB",
    fileUrl: "/downloads/12_TNA_Form_2027.docx",
    description: "Formulir resmi analisis kebutuhan pelatihan per unit kerja (6 bagian: Identitas, Sasaran RBB, Pemetaan Gap Level 1–4, Daftar Program, Kebutuhan Pendukung, Persetujuan).",
    relatedWebHref: "/tna",
    relatedWebLabel: "Isi TNA Form Online",
  },
  {
    id: "doc-13",
    code: "DOC-13",
    title: "Template Permintaan Penawaran Training (RFQ)",
    category: "TEMPLATE",
    format: "DOCX",
    sizeLabel: "305 KB",
    fileUrl: "/downloads/13_Template_Permintaan_Penawaran_Training.docx",
    description: "Formulir Request for Quotation (RFQ) resmi untuk pengajuan penawaran in-house, multi-batch, learning credit, atau kemitraan tahunan (target respons 3 hari kerja).",
    relatedWebHref: "/tna?tab=rfq",
    relatedWebLabel: "Isi Formulir RFQ Online",
  },
];

// ============================================================================
// STRUCTURED SYLLABUS FOR COLLATERAL VALUATION & RISK MANAGEMENT (SBG-L13)
// Derived from Collateral Valuation Masterclass 2-Day Run-Sheet (generalized)
// ============================================================================

export const COLLATERAL_VALUATION_SYLLABUS: SyllabusSession[] = [
  {
    day: "Hari 1",
    sessionNo: 1,
    timeRange: "08.00–08.30",
    title: "Pembukaan, Ice-Breaker & Pre-Test",
    subtopics: [
      "Ekspektasi pembelajaran, aturan main, dan label data serta decision framework baku (Accept / Conditions / Escalate / Verify / Reject)",
      "Ice-breaker: pengujian bias penilaian agunan berbasis bukti vs foto",
      "Pre-test 15 soal untuk memotret baseline pemahaman lintas unit",
    ],
    method: "Diskusi interaktif & kuis baseline",
    facilitatorNote: "Slide 1–10 · Output: Baseline pemahaman",
  },
  {
    day: "Hari 1",
    sessionNo: 2,
    timeRange: "08.30–10.00",
    title: "Modul 1 — Konsep Agunan, Risiko Kredit & Kerangka Regulasi",
    subtopics: [
      "Primary Way Out vs Secondary Way Out dan posisi Collateral dalam prinsip 5C",
      "Peran agunan dalam menurunkan Loss Given Default (EL = PD × LGD × EAD) & Recovery Waterfall",
      "Kerangka regulasi: UUPA, UU Hak Tanggungan, UU Fidusia, POJK 40/2019 Kualitas Aset, PSAK 109, dan SPI MAPPI",
    ],
    method: "Ceramah interaktif & bedah kasus eksposur Rp2 M",
    facilitatorNote: "Slide 11–26 · Output: Peta regulasi",
  },
  {
    day: "Hari 1",
    sessionNo: 3,
    timeRange: "10.15–12.00",
    title: "Modul 2 — Legal Due Diligence Tanah, Bangunan & Red Flags",
    subtopics: [
      "Verifikasi sertifikat, kesesuaian luas dokumen vs lapangan, status penguasaan, dan hak pihak ketiga",
      "Identifikasi red flags dokumen kepemilikan, izin bangunan (PBG/IMB), dan risiko sengketa",
      "Latihan 5 temuan pemeriksaan legalitas agunan properti dan jaminan bergerak",
    ],
    method: "Latihan dokumen & red-flag identification game",
    facilitatorNote: "Slide 27–41 · Output: Latihan 5 temuan",
  },
  {
    day: "Hari 1",
    sessionNo: 4,
    timeRange: "13.00–14.45",
    title: "Modul 3 — Inspeksi Lapangan & Risiko Fisik/Lingkungan Agunan Daerah",
    subtopics: [
      "Checklist inspeksi lapangan sistematis: akses jalan, batas fisik, utilitas, dan lingkungan sekitar",
      "Mitigasi risiko spesifik wilayah: sempadan sungai, bangunan di atas air, lahan gambut, banjir, dan keterbatasan akses",
      "Studi kasus inspeksi virtual & anotasi temuan lapangan pada properti berisiko tinggi",
    ],
    method: "Foto beranotasi, inspeksi virtual & studi kasus",
    facilitatorNote: "Slide 42–65 · Output: Studi kasus inspeksi properti berisiko",
  },
  {
    day: "Hari 1",
    sessionNo: 5,
    timeRange: "15.00–16.30",
    title: "Modul 4 — Pengantar Metode Penilaian & Nilai Mitigasi",
    subtopics: [
      "Pemilihan pendekatan Pasar, Biaya, dan Pendapatan secara tepat sesuai karakter objek",
      "Perbedaan nilai appraisal KJPP, nilai internal bank, nilai pasar, nilai likuidasi, dan haircut berbasis risiko",
      "Latihan perhitungan nilai properti vs nilai mitigasi terhadap eksposur kredit",
    ],
    method: "Demonstrasi model & latihan penutup Hari 1",
    facilitatorNote: "Slide 66–82 · Output: Latihan nilai properti vs nilai mitigasi",
  },
  {
    day: "Hari 2",
    sessionNo: 6,
    timeRange: "08.00–12.00",
    title: "Modul 5 — Valuation Lab (Sesi A–E)",
    subtopics: [
      "Sesi A: Pendekatan Data Pasar & verifikasi data pembanding transaksi aktual vs penawaran",
      "Sesi B: Pendekatan Biaya (nilai tanah, biaya reproduksi baru bangunan, dan depresiasi)",
      "Sesi C: Pendekatan Pendapatan & pemodelan skenario nilai likuidasi",
      "Sesi D & E: Kasus properti khusus wilayah daerah, kalibrasi persepsi antarunit, dan penyusunan Collateral Valuation Decision Sheet",
    ],
    method: "Hands-on Excel workbook lab & kalibrasi kelompok",
    facilitatorNote: "Slide 83–118 · Output: Collateral Valuation Decision Sheet",
  },
  {
    day: "Hari 2",
    sessionNo: 7,
    timeRange: "13.00–14.45",
    title: "Modul 6 — Pengikatan Hak Tanggungan, Fidusia & Simulasi Eksekusi",
    subtopics: [
      "Efektivitas pengikatan Hak Tanggungan (HT-el) & Jaminan Fidusia pasca Putusan MK 18/2019 & 2/2021",
      "Penentuan nilai limit lelang, koordinasi KPKNL, dan penanganan potensi gugatan pihak ketiga",
      "Simulasi analisis efektivitas eksekusi dan penanganan AYDA",
    ],
    method: "Simulasi eksekusi & analisis nilai limit",
    facilitatorNote: "Slide 119–130 · Output: Analisis efektivitas eksekusi",
  },
  {
    day: "Hari 2",
    sessionNo: 8,
    timeRange: "15.00–16.30",
    title: "Modul 7 & 8 — Reappraisal, Monitoring PPKA, Studi Kasus & Post-Test",
    subtopics: [
      "Reappraisal, penuaan nilai agunan, asuransi agunan, dan pengakuan agunan dalam PPKA / CKPN",
      "Trigger Matrix pemantauan agunan & bedah studi kasus industri (fishbone root-cause analysis)",
      "Practical assessment, post-test, dan penyusunan rencana aksi individu/unit kerja",
    ],
    method: "Simulasi penuaan penilaian, diskusi kasus & post-test",
    facilitatorNote: "Slide 131–158 · Output: Trigger matrix, titik kontrol & action plan",
  },
];

export const COLLATERAL_VALUATION_CHECKLIST: TrainingChecklist = {
  roomSetup: [
    "Ruang workshop kapasitas 25–30 peserta dengan layout meja kelompok (5–6 orang/meja)",
    "Proyektor HD / layar besar untuk demonstrasi workbook Excel dan anotasi foto inspeksi",
    "Flipchart dan spidol warna per kelompok untuk sesi kalibrasi & fishbone kasus",
  ],
  softwareTools: [
    "Laptop dengan Microsoft Excel terpasang untuk seluruh peserta (Valuation Lab Modul 5)",
    "Workbook Excel Collateral Valuation & Haircut Calculator (disediakan RTI Institute)",
    "Collateral Inspection Checklist & Decision Sheet (Accept/Conditions/Escalate/Verify/Reject)",
  ],
  participantPrework: [
    "Membawa kebijakan internal agunan/haircut bank (atau ringkasan parameter penilaian)",
    "Menyiapkan 1–2 contoh kasus berkas agunan yang dianonimkan untuk diskusi klinik",
    "Menyelesaikan pre-test 15 soal sebelum sesi Modul 1 dimulai",
  ],
  evaluationTools: [
    "Pre-test & Post-test 15 soal (target peningkatan ≥ 20 poin persentase)",
    "Penilaian praktis Collateral Valuation Decision Sheet (Modul 5)",
    "Survei reaksi Level 1 & Action Plan implementasi 30–60–90 hari",
  ],
};
