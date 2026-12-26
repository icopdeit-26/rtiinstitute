import type { FaqSchemaItem } from "@/lib/seo/structured-data";
import type { InquiryNeed } from "@/lib/leads/inquiry-needs";

/**
 * Isi editorial landing page strategis. Judul, durasi, level, dan keluaran program TIDAK ditulis di sini:
 * semuanya dibaca dari database lewat `programCodes` agar halaman tidak pernah berbeda dari katalog.
 */
export interface StrategicPage {
  section: "pelatihan" | "layanan";
  slug: string;
  /** Tanggal isi halaman terbit atau terakhir berubah (YYYY-MM-DD), untuk lastmod di sitemap. */
  updatedAt?: string;
  /** Label pendek untuk navigasi, beranda, dan tautan antarhalaman. */
  label: string;
  /** Satu kalimat manfaat untuk daftar di beranda. */
  teaser: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  h1: string;
  lead: string;
  problemsTitle: string;
  problems: Array<{ title: string; text: string }>;
  approachTitle: string;
  approach: Array<{ title: string; text: string }>;
  audience: string;
  references: Array<{ name: string; note: string; url?: string }>;
  programCodes: string[];
  flagshipCode?: string;
  insightSlugs: string[];
  faqs: FaqSchemaItem[];
  ctaLabel: string;
  inquiryTopic: string;
  need: InquiryNeed;
  related: string[];
}

export const STRATEGIC_PAGES: StrategicPage[] = [
  {
    section: "pelatihan",
    slug: "icofr",
    label: "ICoFR",
    teaser: "Kontrol pelaporan keuangan yang terdokumentasi, teruji, dan siap diperiksa.",
    seoTitle: "Pelatihan ICoFR Perbankan: RCM, Uji ToD dan ToE",
    seoDescription:
      "Pelatihan ICoFR untuk bank dan LJK: scoping akun signifikan, Risk Control Matrix, uji desain dan efektivitas, serta evaluasi defisiensi. Minta proposal in-house.",
    keywords: ["pelatihan ICoFR", "training ICOFR perbankan", "POJK 15 2024", "risk control matrix", "test of design test of effectiveness"],
    h1: "Pelatihan ICoFR untuk bank yang harus membuktikan kontrolnya bekerja",
    lead:
      "Banyak bank sudah memiliki kontrol atas pelaporan keuangan, tetapi belum bisa menunjukkan buktinya. Program ini membawa tim akuntansi, risiko, dan audit dari daftar akun signifikan sampai kertas kerja pengujian yang dapat ditelaah pihak ketiga.",
    problemsTitle: "Kendala yang biasanya muncul",
    problems: [
      { title: "Ruang lingkup melebar", text: "Semua akun dianggap penting, sehingga tim mendokumentasikan ratusan kontrol tanpa dasar materialitas." },
      { title: "RCM tidak menggambarkan proses nyata", text: "Matriks disusun dari SOP, bukan dari walkthrough. Ketika diuji, kontrolnya tidak dijalankan seperti tertulis." },
      { title: "Defisiensi sulit dinilai", text: "Tim menemukan pengecualian, tetapi belum sepakat kapan sebuah temuan menjadi kelemahan yang harus dilaporkan." },
    ],
    approachTitle: "Yang dikerjakan peserta di kelas",
    approach: [
      { title: "Menetapkan lingkup", text: "Menghitung materialitas, memilih akun dan asersi, lalu memetakannya ke proses dan sistem yang relevan." },
      { title: "Menyusun RCM", text: "Melakukan walkthrough satu proses dan menuliskan risiko, kontrol kunci, pemilik, frekuensi, dan bukti." },
      { title: "Menguji desain dan efektivitas", text: "Menentukan sampel, menjalankan ToD dan ToE, serta mencatat hasilnya dalam kertas kerja." },
      { title: "Menilai defisiensi", text: "Mengevaluasi dampak dan kemungkinan, kemudian menyusun rencana remediasi beserta tenggatnya." },
    ],
    audience: "Tim akuntansi dan pelaporan keuangan, manajemen risiko, pengendalian internal, SKAI, dan pemilik proses.",
    references: [
      {
        name: "POJK 15 Tahun 2024 tentang Integritas Pelaporan Keuangan Bank",
        note: "Berlaku sejak 9 Oktober 2024 dan mengatur pengendalian internal dalam proses pelaporan keuangan bank.",
        url: "https://ojk.go.id/id/regulasi/Pages/POJK-15-Tahun-2024-Integritas-Pelaporan-Keuangan-Bank.aspx",
      },
      { name: "COSO Internal Control: Integrated Framework (2013)", note: "Kerangka komponen dan prinsip pengendalian yang dipakai untuk menyusun dan mengevaluasi kontrol." },
    ],
    programCodes: ["IAC-14", "IAC-15", "IAC-16", "IAC-17", "IAC-18"],
    flagshipCode: "FLG-08",
    insightSlugs: ["program-audit-internal-berbasis-risiko-dan-icofr-bank"],
    faqs: [
      { question: "Apakah ICoFR hanya urusan divisi keuangan?", answer: "Tidak. Sebagian besar kontrol kunci berada di unit operasional, kredit, treasury, dan TI. Kelas sebaiknya diikuti pemilik proses dari unit-unit tersebut bersama tim akuntansi dan audit." },
      { question: "Bisakah kelas memakai proses bank kami sendiri?", answer: "Bisa. Untuk format in-house, Anda dapat memilih satu atau dua proses, misalnya kredit atau dana pihak ketiga, sebagai bahan walkthrough. Data yang dibagikan dapat dianonimkan." },
      { question: "Apa bedanya ToD dan ToE?", answer: "Test of Design menilai apakah kontrol, bila dijalankan, mampu mencegah atau mendeteksi salah saji. Test of Effectiveness menilai apakah kontrol itu benar-benar berjalan secara konsisten selama periode yang diuji." },
      { question: "Apakah RTI memberi opini atas ICoFR bank kami?", answer: "Tidak. Kami memberikan pelatihan dan pendampingan penyusunan. Asersi tetap menjadi tanggung jawab manajemen, dan opini independen diberikan oleh pihak yang berwenang." },
    ],
    ctaLabel: "Minta proposal pelatihan ICoFR",
    inquiryTopic: "Pelatihan ICoFR",
    need: "INHOUSE",
    related: ["pendampingan-icofr", "audit-internal-bank", "manajemen-risiko-bank"],
  },
  {
    section: "pelatihan",
    slug: "crms",
    label: "CRMS",
    teaser: "Menerjemahkan panduan CRMS OJK menjadi data, skenario, dan laporan.",
    seoTitle: "Pelatihan CRMS OJK 2026: Analisis Skenario Iklim Bank",
    seoDescription:
      "Pelatihan CRMS perbankan: struktur tujuh buku panduan OJK 2026, metodologi emisi, asumsi skenario, risiko fisik, dan stress testing iklim. Konsultasikan implementasinya.",
    keywords: ["pelatihan CRMS", "CRMS OJK 2026", "climate stress testing bank", "analisis skenario iklim", "emisi pembiayaan"],
    h1: "Pelatihan CRMS untuk tim yang harus menghitung, bukan hanya memahami",
    lead:
      "Panduan CRMS Perbankan 2026 terdiri atas tujuh buku. Tantangannya bukan membaca, melainkan mengubahnya menjadi kebutuhan data, asumsi, dan perhitungan yang bisa dipertanggungjawabkan oleh tim risiko, kredit, dan keberlanjutan.",
    problemsTitle: "Titik yang paling sering menghambat",
    problems: [
      { title: "Data debitur belum siap", text: "Lokasi agunan, sektor, dan data emisi tersebar di beberapa sistem dengan format yang berbeda." },
      { title: "Asumsi tidak terdokumentasi", text: "Hasil skenario berubah dari satu putaran ke putaran berikutnya karena alasan pemilihan parameter tidak dicatat." },
      { title: "Hasil berhenti di laporan", text: "Angka sudah dihitung, tetapi belum masuk ke pembahasan selera risiko, kebijakan sektor, atau rencana bisnis." },
    ],
    approachTitle: "Alur pembelajaran",
    approach: [
      { title: "Membaca panduan sebagai rencana kerja", text: "Memetakan tujuh buku CRMS ke unit penanggung jawab, data yang diperlukan, dan urutan pengerjaan." },
      { title: "Menghitung emisi yang dibiayai", text: "Berlatih dengan metodologi emisi, termasuk cara menangani data proksi dan mencatat kualitas data." },
      { title: "Menjalankan skenario", text: "Menguji dampak risiko fisik dan transisi pada portofolio contoh, lalu membandingkan hasil antar-asumsi." },
      { title: "Menyajikan ke manajemen", text: "Merangkum hasil, keterbatasan, dan keputusan yang diperlukan dalam bahan rapat komite." },
    ],
    audience: "Satuan kerja manajemen risiko, unit keberlanjutan, risiko kredit, data dan pelaporan, serta ALM.",
    references: [
      { name: "Panduan CRMS Perbankan 2026 (OJK)", note: "Tujuh buku, termasuk metodologi emisi, skenario dan asumsi, risiko fisik, serta Standardized Solutions." },
      { name: "PCAF dan GHG Protocol", note: "Standar sukarela untuk emisi yang dibiayai dan inventarisasi gas rumah kaca." },
    ],
    programCodes: ["SBC-07", "SBC-08", "SBC-09", "SBC-10", "SBC-11"],
    flagshipCode: "FLG-09",
    insightSlugs: ["program-sustainable-finance-esg-dan-crms-perbankan"],
    faqs: [
      { question: "Apa bedanya halaman ini dengan Climate Risk Management?", answer: "CRMS berfokus pada pengerjaan teknis sesuai panduan OJK: data, emisi, skenario, dan stress test. Climate Risk Management membahas tata kelola, kebijakan, dan integrasi risiko iklim ke kerangka risiko bank secara keseluruhan." },
      { question: "Apakah peserta perlu latar belakang ilmu iklim?", answer: "Tidak. Peserta perlu memahami portofolio kredit dan terbiasa dengan lembar kerja. Konsep iklim yang diperlukan dijelaskan di kelas." },
      { question: "Apakah RTI dapat mendampingi pengerjaan setelah kelas?", answer: "Dapat. Pendampingan dibahas terpisah dari biaya kelas, dengan lingkup dan keluaran yang disepakati lebih dahulu." },
      { question: "Apakah ini sama dengan sertifikasi CRMS milik lembaga lain?", answer: "Tidak. CRMS di halaman ini adalah Climate Risk Management & Scenario Analysis dari OJK, bukan nama lembaga atau gelar sertifikasi manajemen risiko." },
    ],
    ctaLabel: "Konsultasikan implementasi CRMS",
    inquiryTopic: "Implementasi dan pelatihan CRMS",
    need: "REGULATORY",
    related: ["climate-risk-management", "manajemen-risiko-bank", "consulting-advisory"],
  },
  {
    section: "pelatihan",
    slug: "cybersecurity-perbankan",
    label: "Cybersecurity",
    teaser: "Dari kesadaran pegawai sampai simulasi krisis siber tingkat direksi.",
    seoTitle: "Pelatihan Cybersecurity Perbankan dan Simulasi Krisis",
    seoDescription:
      "Pelatihan cybersecurity perbankan untuk pegawai, tim SOC, dan direksi: awareness, risiko siber, respons insiden, dan tabletop exercise mengacu SEOJK 29/2022.",
    keywords: ["pelatihan cybersecurity perbankan", "training keamanan siber bank", "tabletop exercise siber", "SEOJK 29 2022", "security awareness bank"],
    h1: "Pelatihan cybersecurity yang berbeda untuk pegawai, tim teknis, dan direksi",
    lead:
      "Satu materi awareness untuk semua orang jarang mengubah perilaku. Kami memisahkan jalur belajar menurut peran: apa yang harus dikenali pegawai, apa yang harus dilakukan tim teknis, dan apa yang harus diputuskan pimpinan saat insiden terjadi.",
    problemsTitle: "Mengapa program siber sering tidak berdampak",
    problems: [
      { title: "Awareness hanya setahun sekali", text: "Pegawai lulus kuis, tetapi pelaporan email mencurigakan tidak bertambah." },
      { title: "Rencana respons belum pernah diuji", text: "Dokumennya ada, sementara nomor kontak, kewenangan memutus layanan, dan jalur pelaporan belum pernah dicoba." },
      { title: "Risiko siber dilaporkan terlalu teknis", text: "Direksi menerima daftar kerentanan, bukan pilihan keputusan beserta dampaknya pada layanan." },
    ],
    approachTitle: "Tiga jalur menurut peran",
    approach: [
      { title: "Seluruh pegawai", text: "Mengenali phishing dan rekayasa sosial, melindungi perangkat dan data, serta melapor dengan cepat." },
      { title: "Tim TI, SOC, dan risiko", text: "Menyusun register risiko siber, use case deteksi, serta prosedur respons insiden dan forensik." },
      { title: "Direksi dan dewan komisaris", text: "Menjalankan simulasi krisis: kapan layanan dihentikan, siapa yang berbicara, dan apa yang dilaporkan ke regulator." },
    ],
    audience: "Seluruh pegawai, tim keamanan informasi dan SOC, manajemen risiko, SKAI, serta direksi dan dewan komisaris.",
    references: [
      { name: "SEOJK 29/SEOJK.03/2022", note: "Ketahanan dan keamanan siber bagi bank umum, termasuk penilaian risiko inheren dan tingkat maturitas." },
      { name: "POJK 11/POJK.03/2022", note: "Penyelenggaraan teknologi informasi oleh bank umum." },
      { name: "NIST Cybersecurity Framework 2.0", note: "Kerangka sukarela untuk menyusun prioritas dan mengukur kemajuan." },
    ],
    programCodes: ["DTC-17", "DTC-18", "DTC-20", "DTC-22", "DTC-28", "DTC-29", "DTC-30"],
    flagshipCode: "FLG-11",
    insightSlugs: ["pelatihan-cybersecurity-awareness-dan-bcm-perbankan"],
    faqs: [
      { question: "Apakah simulasi krisis mengganggu sistem produksi?", answer: "Tidak. Tabletop exercise berlangsung sebagai diskusi terpandu berdasarkan skenario. Tidak ada pengujian yang menyentuh sistem bank." },
      { question: "Apakah pelatihan ini termasuk penetration test?", answer: "Tidak. Kami membangun kompetensi tim. Penetration test adalah jasa teknis terpisah yang sebaiknya dilakukan pihak independen." },
      { question: "Berapa lama kelas untuk direksi?", answer: "Durasi setiap program tercantum pada daftar program di halaman ini. Untuk direksi, agenda dapat dipadatkan sesuai waktu yang tersedia dan dibahas saat konsultasi." },
    ],
    ctaLabel: "Diskusikan pelatihan cybersecurity",
    inquiryTopic: "Pelatihan cybersecurity perbankan",
    need: "INHOUSE",
    related: ["iso-27001", "uu-pdp", "iso-22301"],
  },
  {
    section: "pelatihan",
    slug: "ai-untuk-perbankan",
    label: "AI untuk perbankan",
    teaser: "Produktivitas AI yang aman, dengan tata kelola yang bisa diaudit.",
    seoTitle: "Pelatihan AI untuk Perbankan: Produktivitas dan Tata Kelola",
    seoDescription:
      "Pelatihan AI untuk perbankan: generative AI untuk pekerjaan kantor, tata kelola dan risiko model, serta responsible AI mengacu panduan OJK 2025. Diskusikan kebutuhan tim Anda.",
    keywords: ["pelatihan AI untuk perbankan", "generative AI bank", "AI governance bank", "tata kelola AI OJK", "responsible AI"],
    h1: "Pelatihan AI untuk bank yang ingin cepat tanpa kehilangan kendali",
    lead:
      "Pegawai sudah memakai AI, dengan atau tanpa izin. Program ini membekali tim dengan cara kerja yang produktif dan batas yang jelas: data apa yang boleh dipakai, siapa yang memeriksa keluaran, dan model mana yang harus masuk inventaris.",
    problemsTitle: "Risiko bila AI dibiarkan berjalan sendiri",
    problems: [
      { title: "Data nasabah masuk ke alat publik", text: "Belum ada aturan praktis yang bisa diikuti pegawai ketika mereka menyalin dokumen ke chatbot." },
      { title: "Keluaran dipakai tanpa diperiksa", text: "Ringkasan dan analisis yang keliru ikut masuk ke memo karena tidak ada langkah verifikasi." },
      { title: "Model tidak tercatat", text: "Unit bisnis membeli solusi berbasis AI, sementara fungsi risiko dan kepatuhan mengetahuinya belakangan." },
    ],
    approachTitle: "Dua kemampuan yang dibangun bersamaan",
    approach: [
      { title: "Memakai AI untuk pekerjaan sehari-hari", text: "Menulis instruksi yang jelas, merangkum dokumen, menyusun analisis awal, dan memeriksa hasilnya dengan sumber asli." },
      { title: "Mengatur penggunaannya", text: "Menyusun kebijakan pemakaian, struktur komite, inventaris dan klasifikasi model, serta titik pengawasan manusia." },
      { title: "Menguji sebelum memperluas", text: "Memilih kasus penggunaan, menetapkan ukuran keberhasilan, dan menilai risikonya sebelum diterapkan ke unit lain." },
    ],
    audience: "Pimpinan unit bisnis, TI dan data, manajemen risiko, kepatuhan, SKAI, serta staf pengguna AI.",
    references: [
      { name: "Tata Kelola Kecerdasan Artifisial Perbankan Indonesia (OJK, 2025)", note: "Acuan minimum yang menekankan akuntabilitas, pengawasan manusia, dan keandalan." },
      { name: "ISO/IEC 42001 dan NIST AI RMF", note: "Kerangka sukarela untuk sistem manajemen AI dan pengelolaan risikonya." },
      { name: "UU 27 Tahun 2022", note: "Dasar pemrosesan data pribadi yang tetap berlaku ketika data diolah dengan AI." },
    ],
    programCodes: ["DTC-12", "DTC-13", "DTC-14", "DTC-15", "DTC-16"],
    flagshipCode: "FLG-10",
    insightSlugs: [],
    faqs: [
      { question: "Alat AI apa yang dipakai di kelas?", answer: "Kami menyesuaikan dengan alat yang disetujui institusi Anda. Bila belum ada, latihan memakai data sintetis sehingga tidak ada informasi nasabah yang diproses." },
      { question: "Apakah peserta perlu bisa pemrograman?", answer: "Tidak untuk kelas produktivitas dan tata kelola. Kebutuhan teknis, bila ada, tercantum pada halaman masing-masing program." },
      { question: "Mana yang didahulukan, kebijakan atau pelatihan pengguna?", answer: "Idealnya kebijakan minimum tersedia lebih dahulu. Bila belum, kelas tata kelola untuk pimpinan dapat dijalankan bersamaan dengan kelas pengguna." },
    ],
    ctaLabel: "Diskusikan pelatihan AI",
    inquiryTopic: "Pelatihan AI untuk perbankan",
    need: "INHOUSE",
    related: ["uu-pdp", "cybersecurity-perbankan", "manajemen-risiko-bank"],
  },
  {
    section: "pelatihan",
    slug: "audit-internal-bank",
    label: "Audit internal",
    teaser: "Audit berbasis risiko yang temuannya ditindaklanjuti.",
    seoTitle: "Pelatihan Audit Internal Bank Berbasis Risiko (RBIA)",
    seoDescription:
      "Pelatihan audit internal bank: audit universe, perencanaan berbasis risiko, audit kredit, cabang, TI dan siber, penulisan laporan, dan tindak lanjut sesuai standar IIA.",
    keywords: ["pelatihan audit internal bank", "risk based internal audit", "training SKAI", "global internal audit standards", "audit kredit bank"],
    h1: "Pelatihan audit internal bank, dari rencana berbasis risiko sampai tindak lanjut",
    lead:
      "Nilai SKAI tidak diukur dari jumlah temuan, melainkan dari risiko yang berhasil diturunkan. Program ini memperkuat cara memilih objek audit, menguji kontrol yang penting, dan menulis laporan yang mendorong perbaikan.",
    problemsTitle: "Gejala yang sering kami dengar dari SKAI",
    problems: [
      { title: "Rencana audit mengikuti tahun lalu", text: "Siklus audit tetap sama, padahal profil risiko dan produk bank sudah berubah." },
      { title: "Temuan berulang", text: "Rekomendasi memperbaiki gejala karena akar masalahnya belum digali." },
      { title: "Laporan terlambat dan panjang", text: "Manajemen kesulitan menemukan apa yang harus diputuskan dan kapan tenggatnya." },
    ],
    approachTitle: "Susun kelas menurut tahapan audit",
    approach: [
      { title: "Merencanakan", text: "Menyusun audit universe, menilai risiko, dan menetapkan rencana tahunan beserta alokasi sumber daya." },
      { title: "Melaksanakan", text: "Mempraktikkan sampling, analitik data, dan pengujian kontrol pada kredit, cabang, treasury, atau TI." },
      { title: "Melaporkan", text: "Menulis kondisi, kriteria, sebab, akibat, dan rekomendasi secara ringkas." },
      { title: "Menindaklanjuti", text: "Memantau komitmen perbaikan, memverifikasi bukti, dan mengeskalasi keterlambatan." },
    ],
    audience: "Auditor SKAI dari tingkat pelaksana sampai kepala divisi, serta anggota komite audit.",
    references: [
      { name: "Global Internal Audit Standards (IIA)", note: "Efektif sejak 9 Januari 2025; terdiri atas 5 domain dan 15 prinsip." },
      { name: "POJK 17 Tahun 2023", note: "Penerapan tata kelola bagi bank umum, termasuk fungsi audit intern." },
    ],
    programCodes: ["IAC-01", "IAC-02", "IAC-03", "IAC-04", "IAC-07", "IAC-11", "IAC-20", "IAC-24"],
    flagshipCode: "FLG-08",
    insightSlugs: ["program-audit-internal-berbasis-risiko-dan-icofr-bank"],
    faqs: [
      { question: "Program mana yang cocok untuk auditor baru?", answer: "Mulailah dari Banking Internal Audit Fundamentals, lalu lanjutkan ke perencanaan dan audit berbasis risiko. Auditor yang sudah berpengalaman dapat langsung mengambil kelas spesialis." },
      { question: "Apakah kelas ini setara sertifikasi profesi?", answer: "Tidak. Peserta menerima sertifikat keikutsertaan dari RTI Institute. Sertifikasi profesi seperti CIA atau QIA diterbitkan lembaga masing-masing." },
      { question: "Bisakah temuan audit kami menjadi studi kasus?", answer: "Bisa pada kelas in-house. Kami menyarankan data dianonimkan, dan kerahasiaan dapat diatur dalam perjanjian." },
    ],
    ctaLabel: "Minta proposal pelatihan audit internal",
    inquiryTopic: "Pelatihan audit internal bank",
    need: "INHOUSE",
    related: ["icofr", "manajemen-risiko-bank", "cybersecurity-perbankan"],
  },
  {
    section: "pelatihan",
    slug: "manajemen-risiko-bank",
    label: "Manajemen risiko",
    teaser: "Selera risiko, RCSA, KRI, dan stress test yang dipakai mengambil keputusan.",
    seoTitle: "Pelatihan Manajemen Risiko Bank: ERM, RCSA, KRI",
    seoDescription:
      "Pelatihan manajemen risiko bank: ERM, selera dan toleransi risiko, RCSA, KRI, loss event, risiko kredit, pasar dan likuiditas, serta stress testing. Susun jalur belajarnya.",
    keywords: ["pelatihan manajemen risiko bank", "training RCSA", "key risk indicator", "risk appetite", "enterprise risk management bank"],
    h1: "Pelatihan manajemen risiko bank yang mengubah laporan menjadi keputusan",
    lead:
      "Profil risiko disusun setiap triwulan, tetapi belum tentu dibaca saat keputusan bisnis diambil. Kami melatih unit risiko dan unit bisnis dengan alat yang sama, sehingga selera risiko, RCSA, dan KRI saling terhubung.",
    problemsTitle: "Tanda kerangka risiko belum bekerja",
    problems: [
      { title: "RCSA menjadi formalitas", text: "Unit kerja menyalin penilaian periode sebelumnya karena tidak melihat manfaatnya." },
      { title: "KRI selalu hijau", text: "Ambang batas tidak ditinjau, sehingga indikator baru berubah setelah kerugian terjadi." },
      { title: "Selera risiko tidak turun ke unit", text: "Pernyataannya disetujui dewan, tetapi tidak menjadi limit yang dipahami pelaksana." },
    ],
    approachTitle: "Cara kami menyusun jalur belajar",
    approach: [
      { title: "Fondasi untuk semua unit", text: "Jenis risiko, tiga lini, dan pelaporan kejadian dalam pekerjaan sehari-hari." },
      { title: "Alat untuk risk officer", text: "Praktik menyusun RCSA, KRI, dan basis data kerugian dengan contoh dari unit peserta." },
      { title: "Pendalaman per risiko", text: "Kredit, pasar, likuiditas, operasional, strategis, dan pihak ketiga sesuai kebutuhan." },
      { title: "Pandangan menyeluruh untuk pimpinan", text: "ERM, stress testing terintegrasi, dan peran direksi serta komite risiko." },
    ],
    audience: "Satuan kerja manajemen risiko, risk officer di unit bisnis, kepala divisi, direksi, dan komite pemantau risiko.",
    references: [
      { name: "POJK 18/POJK.03/2016", note: "Penerapan manajemen risiko bagi bank umum." },
      { name: "ISO 31000 dan COSO ERM", note: "Kerangka sukarela untuk prinsip dan proses manajemen risiko." },
      { name: "POJK 17 Tahun 2026", note: "Rencana Bisnis Bank Umum; relevan ketika profil risiko dikaitkan dengan RBB." },
    ],
    programCodes: ["GRC-R01", "GRC-R02", "GRC-R03", "GRC-R05", "GRC-R06", "GRC-R08", "GRC-R09", "GRC-R16"],
    flagshipCode: "FLG-07",
    insightSlugs: ["training-manajemen-risiko-rcsa-icaap-perbankan"],
    faqs: [
      { question: "Apakah program ini menggantikan sertifikasi manajemen risiko?", answer: "Tidak. Sertifikasi kompetensi diterbitkan lembaga sertifikasi yang berwenang. Program kami memperkuat kemampuan praktik dan dapat dipakai sebagai penyegaran." },
      { question: "Siapa yang sebaiknya ikut kelas RCSA?", answer: "Pemilik proses dan risk officer unit bersama-sama. Bila hanya unit risiko yang hadir, penilaian cenderung tidak mencerminkan kondisi lapangan." },
      { question: "Dapatkah kelas menghasilkan register risiko unit kami?", answer: "Dapat, dalam bentuk draft. Pada kelas in-house, latihan memakai proses unit peserta. Pengesahannya tetap mengikuti tata kelola bank." },
    ],
    ctaLabel: "Susun jalur belajar manajemen risiko",
    inquiryTopic: "Pelatihan manajemen risiko bank",
    need: "INHOUSE",
    related: ["audit-internal-bank", "climate-risk-management", "iso-22301"],
  },
  {
    section: "pelatihan",
    slug: "branch-manager-development-program",
    label: "Branch Manager Development",
    teaser: "Pemimpin cabang yang menguasai bisnis, risiko, dan tim.",
    seoTitle: "Branch Manager Development Program untuk Perbankan",
    seoDescription:
      "Branch Manager Development Program: kepemimpinan bisnis cabang, portofolio dan risiko, pengelolaan tim, layanan dan kepatuhan, hingga Branch Business Plan.",
    keywords: ["branch manager development program", "pelatihan pemimpin cabang bank", "training kepala cabang", "branch business plan"],
    h1: "Branch Manager Development Program: menyiapkan pemimpin cabang secara utuh",
    lead:
      "Pemimpin cabang yang baik biasanya tumbuh dari penjualan, operasional, atau kredit, dan membawa titik buta dari fungsi asalnya. Program ini melengkapi kemampuan tersebut lewat rencana bisnis cabang yang disusun sendiri oleh peserta.",
    problemsTitle: "Tantangan saat menjadi pemimpin cabang",
    problems: [
      { title: "Terjebak urusan harian", text: "Waktu habis untuk eskalasi, sementara peta potensi wilayah dan rencana pertumbuhan tidak diperbarui." },
      { title: "Pertumbuhan dan kualitas berjalan terpisah", text: "Target tercapai, tetapi kualitas kredit atau temuan kepatuhan muncul beberapa bulan kemudian." },
      { title: "Tim tidak dibina", text: "Pembicaraan kinerja hanya terjadi saat penilaian tahunan." },
    ],
    approachTitle: "Yang disiapkan peserta selama program",
    approach: [
      { title: "Peta bisnis wilayah", text: "Membaca potensi, pesaing, dan ekosistem lokal, lalu memilih segmen prioritas." },
      { title: "Kendali portofolio", text: "Memantau dana, kredit, dan sinyal dini dengan indikator yang bisa ditinjau setiap minggu." },
      { title: "Ritme kepemimpinan", text: "Menetapkan agenda coaching, rapat kinerja, dan pembagian tanggung jawab." },
      { title: "Branch Business Plan", text: "Menggabungkan semuanya menjadi rencana cabang yang dipresentasikan dan diberi masukan." },
    ],
    audience: "Pemimpin cabang, pemimpin cabang pembantu, dan talenta yang disiapkan untuk posisi tersebut.",
    references: [
      { name: "POJK 17 Tahun 2023", note: "Prinsip tata kelola yang menjadi dasar peran pengendalian di tingkat cabang." },
      { name: "POJK 22 Tahun 2023", note: "Pelindungan konsumen dan masyarakat, relevan untuk penjualan dan penanganan pengaduan." },
    ],
    programCodes: ["LHP-13", "LHP-17", "LHP-18", "OPX-02", "IAC-05"],
    flagshipCode: "FLG-05",
    insightSlugs: ["pengembangan-kompetensi-branch-manager-cx-dan-treasury-alco"],
    faqs: [
      { question: "Apa bedanya program reguler dan versi flagship?", answer: "Program reguler berfokus pada kompetensi inti pemimpin cabang. Versi flagship menambahkan tahap diagnosis dan action learning setelah kelas. Rinciannya tersedia di halaman masing-masing." },
      { question: "Bisakah diikuti beberapa bank dalam satu kelas?", answer: "Format utamanya in-house agar data cabang dapat dibahas terbuka. Kelas publik dibuka bila jadwalnya tersedia di kalender." },
      { question: "Bagaimana hasil program diukur?", answer: "Minimal melalui tes awal, tes akhir, dan evaluasi peserta. Pengukuran penerapan di cabang dapat ditambahkan dan disepakati sejak awal." },
    ],
    ctaLabel: "Rancang program pemimpin cabang",
    inquiryTopic: "Branch Manager Development Program",
    need: "INHOUSE",
    related: ["annual-learning-partnership", "manajemen-risiko-bank", "ai-untuk-perbankan"],
  },
  {
    section: "pelatihan",
    slug: "climate-risk-management",
    label: "Climate risk management",
    teaser: "Membawa risiko iklim ke kebijakan, limit, dan pengawasan dewan.",
    seoTitle: "Pelatihan Climate Risk Management untuk Bank",
    seoDescription:
      "Pelatihan climate risk management untuk bank: tata kelola iklim, saluran transmisi risiko fisik dan transisi, integrasi ke ERM, dan pengungkapan PSPK 1 dan 2.",
    keywords: ["climate risk management", "risiko iklim bank", "PSPK 1 PSPK 2", "integrasi ESG ERM", "keuangan berkelanjutan"],
    h1: "Pelatihan climate risk management: dari isu keberlanjutan menjadi risiko bank",
    lead:
      "Banjir, perubahan kebijakan energi, dan pergeseran pasar memengaruhi debitur sebelum memengaruhi neraca bank. Program ini membantu direksi dan fungsi risiko menempatkan risiko iklim di dalam kerangka yang sudah ada, bukan sebagai proyek terpisah.",
    problemsTitle: "Yang membuat risiko iklim sulit dikelola",
    problems: [
      { title: "Tidak ada pemilik yang jelas", text: "Unit keberlanjutan menyusun laporan, sementara keputusan kredit tetap berjalan tanpa masukan tersebut." },
      { title: "Dianggap terlalu jauh", text: "Horizon iklim lebih panjang daripada siklus RBB, sehingga pembahasannya terus tertunda." },
      { title: "Pengungkapan mendahului praktik", text: "Bank diminta menjelaskan tata kelola dan strategi iklim sebelum prosesnya benar-benar terbentuk." },
    ],
    approachTitle: "Langkah integrasi yang dilatihkan",
    approach: [
      { title: "Menetapkan tata kelola", text: "Membagi peran dewan, direksi, risiko, bisnis, dan keberlanjutan beserta alur pelaporannya." },
      { title: "Memetakan transmisi", text: "Menelusuri bagaimana risiko fisik dan transisi berubah menjadi risiko kredit, pasar, likuiditas, dan operasional." },
      { title: "Menyesuaikan kerangka risiko", text: "Memasukkan iklim ke selera risiko, kebijakan sektor, dan proses persetujuan kredit." },
      { title: "Menyiapkan pengungkapan", text: "Menghubungkan praktik internal dengan empat pilar pengungkapan keberlanjutan." },
    ],
    audience: "Direksi dan dewan komisaris, manajemen risiko, bisnis kredit, unit keberlanjutan, dan sekretaris perusahaan.",
    references: [
      { name: "POJK 51/POJK.03/2017", note: "Penerapan keuangan berkelanjutan, termasuk rencana aksi dan laporan keberlanjutan." },
      { name: "PSPK 1 dan PSPK 2", note: "Standar pengungkapan keberlanjutan dan iklim berbasis IFRS S1 dan S2; efektif 1 Januari 2027." },
      { name: "BCBS: prinsip pengelolaan risiko keuangan terkait iklim", note: "Prinsip internasional untuk bank dan pengawas." },
    ],
    programCodes: ["SBC-06", "SBC-17", "SBC-02", "SBC-05", "SBC-13", "SBC-14"],
    flagshipCode: "FLG-09",
    insightSlugs: ["program-sustainable-finance-esg-dan-crms-perbankan"],
    faqs: [
      { question: "Kami baru mulai. Ambil CRMS atau climate risk management dulu?", answer: "Bila tata kelola dan pemilik risikonya belum jelas, mulailah dari climate risk management. Bila tim sudah ditunjuk dan harus menghitung, lanjutkan ke kelas CRMS." },
      { question: "Apakah relevan untuk bank dengan portofolio ritel?", answer: "Relevan. Lokasi agunan, kredit usaha di wilayah rawan bencana, dan kelangsungan operasional cabang adalah titik awal yang umum untuk bank ritel." },
      { question: "Apakah kelas membahas taksonomi keuangan berkelanjutan?", answer: "Ya, sebagai rujukan. Pendalaman klasifikasi tersedia pada program tersendiri dalam academy Sustainable Banking & Climate Risk." },
    ],
    ctaLabel: "Diskusikan integrasi risiko iklim",
    inquiryTopic: "Pelatihan climate risk management",
    need: "INHOUSE",
    related: ["crms", "manajemen-risiko-bank", "consulting-advisory"],
  },
  {
    section: "pelatihan",
    slug: "iso-27001",
    label: "ISO 27001",
    teaser: "Rencana implementasi ISMS yang bisa dijalankan tim internal.",
    seoTitle: "Pelatihan ISO 27001:2022 untuk Bank dan LJK",
    seoDescription:
      "Pelatihan ISO/IEC 27001:2022 untuk bank dan LJK: ruang lingkup ISMS, penilaian risiko, kontrol Annex A, audit internal ISMS, dan rencana implementasi. Minta silabus.",
    keywords: ["pelatihan ISO 27001", "training ISMS", "ISO 27001:2022 bank", "annex A", "audit internal ISMS"],
    h1: "Pelatihan ISO 27001:2022 untuk membangun ISMS yang benar-benar dipakai",
    lead:
      "Sertifikat bukan tujuan akhir. Yang melindungi bank adalah penilaian risiko yang jujur, kontrol yang dijalankan, dan perbaikan yang berkelanjutan. Peserta pulang dengan rencana implementasi ISMS untuk ruang lingkup yang mereka pilih.",
    problemsTitle: "Penyebab proyek ISMS tersendat",
    problems: [
      { title: "Ruang lingkup tidak realistis", text: "Seluruh organisasi dimasukkan sekaligus, lalu tim kehabisan waktu sebelum audit." },
      { title: "Template tanpa konteks", text: "Kebijakan disalin dari contoh, tetapi tidak cocok dengan sistem dan kewenangan yang ada." },
      { title: "Kontrol dipilih sebelum risikonya dinilai", text: "Statement of Applicability sulit dijelaskan kepada auditor karena alasannya tidak terhubung dengan risiko." },
    ],
    approachTitle: "Urutan kerja yang dipraktikkan",
    approach: [
      { title: "Konteks dan ruang lingkup", text: "Menentukan proses, aset, dan pihak berkepentingan yang benar-benar perlu dicakup." },
      { title: "Penilaian dan penanganan risiko", text: "Menyusun kriteria, menilai skenario, dan memilih penanganan yang proporsional." },
      { title: "Kontrol Annex A", text: "Memetakan kontrol ke risiko dan menuliskan alasan penerapan atau pengecualiannya." },
      { title: "Audit internal dan tinjauan manajemen", text: "Menyiapkan bukti, menjalankan audit ISMS, dan menutup ketidaksesuaian." },
    ],
    audience: "Tim keamanan informasi, TI, kepatuhan, manajemen risiko, dan auditor internal.",
    references: [
      { name: "ISO/IEC 27001:2022", note: "Persyaratan sistem manajemen keamanan informasi." },
      { name: "SEOJK 29/SEOJK.03/2022", note: "Ketentuan ketahanan dan keamanan siber bank umum yang dapat dipetakan bersama kontrol ISMS." },
    ],
    programCodes: ["DTC-19", "DTC-26", "DTC-25", "IAC-07", "IAC-08"],
    insightSlugs: ["pelatihan-cybersecurity-awareness-dan-bcm-perbankan"],
    faqs: [
      { question: "Apakah RTI Institute menerbitkan sertifikat ISO 27001 untuk organisasi?", answer: "Tidak. Sertifikasi organisasi diterbitkan lembaga sertifikasi terakreditasi. Kami membantu tim memahami persyaratan dan menyiapkan implementasinya." },
      { question: "Apakah ini kelas lead auditor?", answer: "Bukan. Kelas ini membahas penerapan dan audit internal ISMS. Bila Anda memerlukan sertifikasi auditor perorangan, tanyakan pada tim kami agar diarahkan ke penyelenggara yang sesuai." },
      { question: "Apakah relevan bila bank tidak mengejar sertifikasi?", answer: "Ya. Banyak institusi memakai struktur ISO 27001 untuk menata pengelolaan risiko keamanan informasi tanpa mengikuti proses sertifikasi." },
    ],
    ctaLabel: "Minta silabus ISO 27001",
    inquiryTopic: "Pelatihan ISO 27001",
    need: "INHOUSE",
    related: ["cybersecurity-perbankan", "uu-pdp", "iso-22301"],
  },
  {
    section: "pelatihan",
    slug: "iso-22301",
    label: "ISO 22301",
    teaser: "Business continuity yang diuji sebelum dibutuhkan.",
    seoTitle: "Pelatihan ISO 22301 dan BCM Perbankan",
    seoDescription:
      "Pelatihan ISO 22301 dan Business Continuity Management untuk bank: Business Impact Analysis, strategi pemulihan, BCP dan DRP, serta uji coba berkala. Konsultasikan.",
    keywords: ["pelatihan ISO 22301", "training BCM bank", "business impact analysis", "disaster recovery plan", "ketahanan operasional"],
    h1: "Pelatihan ISO 22301: memastikan layanan penting tetap berjalan",
    lead:
      "Rencana kelangsungan usaha diuji pada hari yang paling buruk. Peserta menyusun Business Impact Analysis dan rencana pemulihan untuk layanan kritis unitnya, lalu mencobanya dengan skenario gangguan.",
    problemsTitle: "Celah yang terlihat saat gangguan terjadi",
    problems: [
      { title: "Semua proses disebut kritis", text: "Tanpa prioritas, tim pemulihan tidak tahu layanan mana yang harus hidup lebih dahulu." },
      { title: "Target TI dan bisnis tidak sama", text: "Unit bisnis mengira sistem pulih dalam satu jam, sementara rancangan TI menyiapkan delapan jam." },
      { title: "Uji coba selalu berhasil", text: "Skenario terlalu mudah, sehingga kelemahan kontak, vendor, dan lokasi cadangan tidak pernah terlihat." },
    ],
    approachTitle: "Keluaran yang dibangun bertahap",
    approach: [
      { title: "Business Impact Analysis", text: "Menilai dampak per waktu gangguan dan menetapkan target pemulihan yang disepakati bisnis dan TI." },
      { title: "Strategi pemulihan", text: "Membandingkan pilihan lokasi, sumber daya manusia, sistem, dan vendor beserta konsekuensinya." },
      { title: "BCP dan DRP", text: "Menulis langkah yang bisa diikuti orang yang belum pernah melakukannya." },
      { title: "Uji dan perbaikan", text: "Merancang skenario yang menantang, mencatat hasil, dan memperbarui rencana." },
    ],
    audience: "Koordinator BCM, operasional, TI, manajemen risiko, dan pemilik layanan kritis.",
    references: [
      { name: "ISO 22301", note: "Persyaratan sistem manajemen kelangsungan usaha." },
      { name: "POJK 11/POJK.03/2022 dan PADK Penyelenggaraan TI Bank Umum", note: "PADK berlaku sejak 1 Maret 2026 dan menjadi rujukan untuk pemulihan layanan TI." },
    ],
    programCodes: ["GRC-R21", "DTC-23", "DTC-27", "GRC-R22", "GRC-R23"],
    insightSlugs: ["pelatihan-cybersecurity-awareness-dan-bcm-perbankan"],
    faqs: [
      { question: "Apa perbedaan BCP dan DRP?", answer: "BCP mengatur cara layanan bisnis tetap berjalan saat terjadi gangguan. DRP mengatur pemulihan sistem dan data. Keduanya harus memakai target pemulihan yang sama." },
      { question: "Apakah RTI menerbitkan sertifikat ISO 22301?", answer: "Tidak. Sertifikasi organisasi dilakukan lembaga sertifikasi terakreditasi. Kami menyiapkan kompetensi dan dokumen kerja tim Anda." },
      { question: "Dapatkah pelatihan ditutup dengan simulasi?", answer: "Dapat. Pada kelas in-house, simulasi meja bisa ditambahkan dengan skenario yang sesuai dengan layanan bank Anda." },
    ],
    ctaLabel: "Diskusikan kesiapan BCM",
    inquiryTopic: "Pelatihan ISO 22301 dan BCM",
    need: "INHOUSE",
    related: ["cybersecurity-perbankan", "iso-27001", "manajemen-risiko-bank"],
  },
  {
    section: "pelatihan",
    slug: "uu-pdp",
    label: "UU PDP dan ISO 27701",
    teaser: "Kewajiban pelindungan data yang diterjemahkan ke proses kerja.",
    seoTitle: "Pelatihan UU PDP dan ISO 27701 untuk Perbankan",
    seoDescription:
      "Pelatihan UU PDP untuk bank dan LJK: dasar pemrosesan, hak subjek data, DPIA, notifikasi insiden 3x24 jam, peran PPDP, dan pemetaan ke ISO/IEC 27701:2025.",
    keywords: ["pelatihan UU PDP", "training pelindungan data pribadi", "DPIA", "pejabat pelindungan data pribadi", "ISO 27701:2025"],
    h1: "Pelatihan UU PDP: dari pasal undang-undang ke proses kerja bank",
    lead:
      "UU 27 Tahun 2022 berlaku untuk hampir setiap proses di bank, dari pembukaan rekening sampai rekrutmen. Peserta belajar menentukan dasar pemrosesan, menilai dampak, dan menyiapkan respons ketika data bocor.",
    problemsTitle: "Pertanyaan yang belum terjawab di banyak institusi",
    problems: [
      { title: "Data apa ada di mana?", text: "Catatan pemrosesan belum lengkap, sehingga permintaan akses atau penghapusan sulit dipenuhi tepat waktu." },
      { title: "Kapan perlu persetujuan?", text: "Persetujuan diminta untuk semua hal, padahal sebagian pemrosesan memiliki dasar lain yang lebih tepat." },
      { title: "Siapa berbuat apa saat insiden?", text: "Waktu notifikasi berjalan, tetapi keputusan dan bahan pemberitahuannya belum disiapkan." },
    ],
    approachTitle: "Kompetensi yang dilatih",
    approach: [
      { title: "Prinsip dan dasar pemrosesan", text: "Memilih dasar yang tepat untuk layanan, pemasaran, kepegawaian, dan pihak ketiga." },
      { title: "Hak subjek data", text: "Menyusun alur penerimaan, verifikasi, dan jawaban atas permintaan." },
      { title: "DPIA", text: "Menilai pemrosesan berisiko tinggi dan mencatat mitigasinya." },
      { title: "Insiden dan notifikasi", text: "Berlatih memutuskan, menulis pemberitahuan, dan mendokumentasikan tindakan." },
    ],
    audience: "Pejabat pelindungan data pribadi, kepatuhan, hukum, TI, layanan nasabah, pemasaran, dan SDM.",
    references: [
      {
        name: "UU 27 Tahun 2022 tentang Pelindungan Data Pribadi",
        note: "Pemberitahuan kegagalan pelindungan data disampaikan paling lambat 3x24 jam. Pasal 53 ayat (1) perlu dibaca bersama putusan Mahkamah Konstitusi tahun 2025.",
        url: "https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undang-undang-nomor-27-tahun-2022",
      },
      {
        name: "ISO/IEC 27701:2025",
        note: "Edisi Oktober 2025 menjadi standar mandiri, tidak lagi berupa perluasan ISO/IEC 27001.",
        url: "https://www.dnv.com/news/2025/iso-iec-27701-standard-update-release/",
      },
      { name: "POJK 22 Tahun 2023", note: "Pelindungan konsumen dan masyarakat di sektor jasa keuangan." },
    ],
    programCodes: ["GRC-C17", "DTC-24", "DTC-22", "GRC-C18", "DTC-13"],
    insightSlugs: ["pengembangan-kompetensi-apu-ppt-anti-fraud-uu-pdp-bank"],
    faqs: [
      { question: "Apakah katalog memiliki kelas khusus ISO 27701?", answer: "Belum sebagai judul terpisah. ISO/IEC 27701 dibahas sebagai kerangka pemetaan dalam kelas in-house Personal Data Protection. Bila Anda memerlukan kelas penuh, ajukan sebagai tema khusus." },
      { question: "Apakah semua institusi wajib menunjuk pejabat PDP?", answer: "Kewajibannya bergantung pada kriteria dalam Pasal 53 UU PDP, yang penafsirannya berubah setelah putusan Mahkamah Konstitusi tahun 2025. Mintalah pendapat tim hukum Anda untuk penerapan pada institusi." },
      { question: "Apakah pelatihan ini merupakan nasihat hukum?", answer: "Bukan. Materi bersifat edukasi dan praktik kerja. Keputusan kepatuhan tetap perlu ditelaah fungsi hukum institusi." },
    ],
    ctaLabel: "Konsultasikan pelatihan UU PDP",
    inquiryTopic: "Pelatihan UU PDP dan ISO 27701",
    need: "INHOUSE",
    related: ["iso-27001", "cybersecurity-perbankan", "ai-untuk-perbankan"],
  },
  {
    section: "pelatihan",
    slug: "apu-ppt",
    updatedAt: "2026-12-26",
    label: "APU PPT dan PPPSPM",
    teaser: "Pelatihan tahunan yang membuat pegawai mengenali transaksi janggal, bukan sekadar hadir.",
    seoTitle: "Pelatihan APU PPT dan PPPSPM untuk Bank dan LJK",
    seoDescription:
      "Pelatihan APU PPT dan PPPSPM sesuai POJK 8/2023 untuk pegawai lini depan, unit kerja khusus, dan direksi: CDD, EDD, red flag, dan pelaporan. Minta proposal in-house.",
    keywords: ["pelatihan APU PPT", "training APU PPT bank", "PPPSPM", "POJK 8 2023", "customer due diligence", "transaksi keuangan mencurigakan"],
    h1: "Pelatihan APU PPT dan PPPSPM yang berbeda untuk teller, analis, dan direksi",
    lead:
      "Kewajiban pelatihan sering dipenuhi dengan satu paparan untuk semua orang. Padahal teller perlu mengenali perilaku nasabah, analis perlu menulis alasan pelaporan, dan direksi perlu menilai apakah programnya berjalan. Kami menyusun kelas menurut tugas tersebut.",
    problemsTitle: "Tanda program belum bekerja",
    problems: [
      { title: "Semua nasabah berisiko sama", text: "Penilaian risiko nasabah diisi seragam, sehingga uji tuntas lanjut tidak pernah dipicu oleh profil yang memang berbeda." },
      { title: "Alert ditutup tanpa alasan", text: "Transaksi yang ditandai sistem diselesaikan tanpa catatan analisis yang bisa ditelusuri pemeriksa." },
      { title: "Bukti pelatihan tercecer", text: "Daftar hadir, materi, dan hasil tes tersimpan terpisah ketika dibutuhkan untuk pemeriksaan." },
    ],
    approachTitle: "Tiga kelas menurut tugas",
    approach: [
      { title: "Seluruh pegawai", text: "Mengenali red flag dalam pekerjaan sehari-hari dan mengetahui kepada siapa serta kapan harus melapor." },
      { title: "Unit kerja khusus dan analis", text: "Menyusun penilaian risiko, menjalankan CDD dan EDD, serta menulis analisis transaksi mencurigakan dari kasus latihan." },
      { title: "Direksi dan dewan komisaris", text: "Membaca indikator efektivitas program, menilai sumber daya, dan menetapkan tindak lanjut." },
    ],
    audience: "Pegawai lini depan, unit kerja khusus APU PPT, kepatuhan, operasional, SKAI, serta direksi dan dewan komisaris.",
    references: [
      {
        name: "POJK 8 Tahun 2023",
        note: "Program APU, PPT, dan PPPSPM di sektor jasa keuangan, termasuk ketentuan pelatihan pada Pasal 8 dan Pasal 72.",
        url: "https://ojk.go.id/apu-ppt/id/peraturan/pojk/Documents/POJK%208-2023.pdf",
      },
      { name: "UU 8 Tahun 2010", note: "Pencegahan dan pemberantasan tindak pidana pencucian uang." },
      {
        name: "PBI 10 Tahun 2024",
        note: "Berlaku bagi penyelenggara nonbank dalam cakupan Bank Indonesia; relevan bila grup Anda memiliki entitas tersebut.",
        url: "https://www.bi.go.id/id/publikasi/peraturan/Documents/PBI_102024.pdf",
      },
    ],
    programCodes: ["GRC-C19", "GRC-C08", "GRC-C20", "GRC-C13", "DTC-21"],
    flagshipCode: "FLG-07",
    insightSlugs: ["pengembangan-kompetensi-apu-ppt-anti-fraud-uu-pdp-bank"],
    faqs: [
      { question: "Seberapa sering pelatihan APU PPT perlu diadakan?", answer: "Untuk lembaga dalam cakupan OJK, POJK 8/2023 menjadi acuan pelatihan paling sedikit satu kali setahun. Periksa kembali cakupan peserta yang berlaku untuk jenis lembaga Anda." },
      { question: "Bukti apa yang kami terima setelah kelas?", answer: "Daftar hadir, materi, hasil tes awal dan akhir, serta laporan pelaksanaan. Format laporannya dapat disesuaikan dengan arsip kepatuhan Anda." },
      { question: "Bisakah kasus latihan memakai data kami?", answer: "Bisa untuk kelas in-house, setelah data dianonimkan. Laporan transaksi mencurigakan yang sebenarnya tidak boleh dibagikan ke pihak luar, termasuk kepada kami." },
      { question: "Apakah ada kelas khusus direksi?", answer: "Ada. Program untuk direksi dan manajemen senior berfokus pada pengawasan aktif, bukan teknik analisis transaksi." },
    ],
    ctaLabel: "Minta proposal pelatihan APU PPT",
    inquiryTopic: "Pelatihan APU PPT dan PPPSPM",
    need: "INHOUSE",
    related: ["anti-fraud-perbankan", "uu-pdp", "audit-internal-bank"],
  },
  {
    section: "pelatihan",
    slug: "anti-fraud-perbankan",
    updatedAt: "2026-12-26",
    label: "Anti-fraud",
    teaser: "Empat pilar strategi anti-fraud, dari budaya pegawai sampai investigasi.",
    seoTitle: "Pelatihan Anti-Fraud Perbankan sesuai POJK 12/2024",
    seoDescription:
      "Pelatihan anti-fraud perbankan menurut empat pilar POJK 12/2024: pencegahan, deteksi, investigasi, dan pemantauan. Tersedia kelas pegawai, unit anti-fraud, dan auditor.",
    keywords: ["pelatihan anti fraud perbankan", "strategi anti fraud POJK 12 2024", "fraud risk assessment", "whistleblowing system", "investigasi fraud bank"],
    h1: "Pelatihan anti-fraud perbankan yang mencakup keempat pilar strategi",
    lead:
      "Dokumen strategi anti-fraud biasanya sudah ada. Yang sering tertinggal adalah kemampuan orang yang menjalankannya: pegawai yang berani melapor, analis yang bisa membaca pola, dan investigator yang buktinya dapat dipakai.",
    problemsTitle: "Celah yang membuat fraud terlambat diketahui",
    problems: [
      { title: "Saluran pelaporan sepi", text: "Pegawai tidak yakin identitasnya terlindungi, sehingga indikasi baru muncul setelah kerugian membesar." },
      { title: "Penilaian risiko fraud terlalu umum", text: "Skenario yang dinilai tidak menyebut produk, cabang, atau peran yang sebenarnya rentan." },
      { title: "Investigasi tanpa metode", text: "Wawancara dan pengumpulan bukti dilakukan spontan sehingga hasilnya sulit dipertanggungjawabkan." },
    ],
    approachTitle: "Kelas disusun mengikuti empat pilar",
    approach: [
      { title: "Pencegahan", text: "Membangun kesadaran pegawai, mengenali benturan kepentingan, dan memperkuat kontrol pada proses rawan." },
      { title: "Deteksi", text: "Menyusun aturan deteksi, membaca red flag, dan mengelola saluran pelaporan yang dipercaya." },
      { title: "Investigasi, pelaporan, dan sanksi", text: "Merencanakan pemeriksaan, menjaga rantai bukti, melakukan wawancara, dan menulis laporan." },
      { title: "Pemantauan, evaluasi, dan tindak lanjut", text: "Mengukur efektivitas strategi, menutup akar masalah, dan memperbarui peta risiko fraud." },
    ],
    audience: "Seluruh pegawai, unit atau fungsi anti-fraud, manajemen risiko operasional, kepatuhan, SKAI, dan pemimpin cabang.",
    references: [
      {
        name: "POJK 12 Tahun 2024 tentang Penerapan Strategi Anti Fraud bagi LJK",
        note: "Berlaku sejak 31 Oktober 2024 untuk seluruh LJK dan mencabut POJK 39/POJK.03/2019.",
        url: "https://ojk.go.id/id/regulasi/Pages/Penerapan-Strategi-Anti-Fraud-Bagi-Lembaga-Jasa-Keuangan.aspx",
      },
      { name: "ISO 37002:2021", note: "Pedoman sukarela untuk sistem manajemen pelaporan pelanggaran." },
    ],
    programCodes: ["GRC-C21", "GRC-C12", "GRC-C13", "GRC-C14", "GRC-C15", "OPX-13", "IAC-09"],
    flagshipCode: "FLG-07",
    insightSlugs: ["pengembangan-kompetensi-apu-ppt-anti-fraud-uu-pdp-bank"],
    faqs: [
      { question: "Apakah POJK 12/2024 hanya berlaku untuk bank umum?", answer: "Tidak. Ketentuan ini berlaku bagi seluruh lembaga jasa keuangan. Penerapannya disesuaikan dengan kompleksitas kegiatan usaha masing-masing." },
      { question: "Kelas mana yang sebaiknya didahulukan?", answer: "Mulailah dari kesadaran untuk seluruh pegawai bersamaan dengan penilaian risiko fraud. Hasil penilaian itu menentukan apakah unit Anda lebih memerlukan kelas deteksi atau investigasi." },
      { question: "Apakah RTI menangani investigasi kasus nyata?", answer: "Tidak melalui kelas ini. Kami melatih tim Anda. Penanganan kasus yang sedang berjalan sebaiknya mengikuti prosedur internal dan penasihat hukum." },
      { question: "Apa bedanya dengan pelatihan APU PPT?", answer: "Anti-fraud melindungi lembaga dari kecurangan pegawai, nasabah, atau pihak ketiga. APU PPT mencegah lembaga dipakai untuk mencuci uang atau mendanai terorisme. Red flag keduanya sebagian beririsan." },
    ],
    ctaLabel: "Diskusikan pelatihan anti-fraud",
    inquiryTopic: "Pelatihan anti-fraud perbankan",
    need: "INHOUSE",
    related: ["apu-ppt", "audit-internal-bank", "cybersecurity-perbankan"],
  },
  {
    section: "pelatihan",
    slug: "treasury-alco",
    updatedAt: "2026-12-26",
    label: "Treasury dan ALCO",
    teaser: "Likuiditas, suku bunga, dan margin dibahas dalam satu rapat yang sama.",
    seoTitle: "Pelatihan Treasury dan ALCO Bank: LCR, NSFR, IRRBB",
    seoDescription:
      "Pelatihan treasury dan ALCO bank: LCR, NSFR, ILAAP, IRRBB, FTP, dan simulasi rapat ALCO dengan lembar kerja. Untuk tim treasury, ALM, risiko, dan anggota ALCO.",
    keywords: ["pelatihan treasury bank", "training ALCO", "LCR NSFR", "IRRBB", "funds transfer pricing", "ILAAP bank"],
    h1: "Pelatihan treasury dan ALCO untuk keputusan neraca yang bisa dijelaskan",
    lead:
      "Rapat ALCO yang baik menghasilkan keputusan tentang harga dana, tenor, dan limit. Kelas ini melatih tim treasury menyiapkan angkanya, dan melatih anggota ALCO mengajukan pertanyaan yang tepat atas angka tersebut.",
    problemsTitle: "Yang sering terjadi di ruang ALCO",
    problems: [
      { title: "Paparan panjang, keputusan sedikit", text: "Materi berisi puluhan grafik posisi, sementara pilihan tindakan dan dampaknya ke margin tidak disajikan." },
      { title: "Rasio dihitung hanya untuk laporan", text: "LCR dan NSFR selesai dilaporkan, tetapi tidak dipakai saat menetapkan strategi pendanaan." },
      { title: "FTP dipersoalkan unit bisnis", text: "Kurva dan komponennya tidak dijelaskan, sehingga cabang menganggap laba unitnya tidak adil." },
    ],
    approachTitle: "Urutan belajar",
    approach: [
      { title: "Fondasi neraca", text: "Membaca gap likuiditas dan suku bunga serta memahami peran treasury dalam menutupnya." },
      { title: "Menghitung rasio", text: "Mengerjakan LCR, NSFR, dan IRRBB pada lembar kerja, termasuk klasifikasi HQLA dan asumsi perilaku dana." },
      { title: "Menetapkan harga dana", text: "Menyusun kurva FTP dan menguji pengaruhnya terhadap produk dan cabang." },
      { title: "Simulasi rapat ALCO", text: "Memimpin rapat dengan skenario pasar yang berubah, lalu merumuskan keputusan beserta alasannya." },
    ],
    audience: "Tim treasury dan ALM, manajemen risiko pasar dan likuiditas, perencanaan keuangan, serta anggota ALCO.",
    references: [
      {
        name: "POJK 42/POJK.03/2015 dan perubahannya, POJK 19 Tahun 2024",
        note: "Rasio kecukupan likuiditas (LCR) bagi bank umum.",
        url: "https://ojk.go.id/id/regulasi/Pages/POJK-19-Tahun-2024-Perubahan-POJK-Nomor-42POJK032015-tentang-Kewajiban-Pemenuhan-Rasio-Kecukupan-Likuiditas-Bagi-Bank-Umum.aspx",
      },
      {
        name: "POJK 50/POJK.03/2017 dan perubahannya, POJK 20 Tahun 2024",
        note: "Rasio pendanaan stabil bersih (NSFR) bagi bank umum.",
        url: "https://ojk.go.id/id/regulasi/Pages/POJK-20-Tahun-2024-Perubahan-Atas-POJK-50POJK032017-tentang-Kewajiban-Pemenuhan-NSFR-Bagi-Bank-Umum.aspx",
      },
      { name: "POJK 20 Tahun 2025", note: "LCR dan NSFR bagi bank umum syariah dan unit usaha syariah." },
      { name: "SEOJK 26/SEOJK.03/2025", note: "Asesmen kecukupan likuiditas internal (ILAAP) bagi bank umum." },
    ],
    programCodes: ["TFB-01", "TFB-10", "TFB-11", "TFB-12", "TFB-13", "TFB-09", "TFB-14", "TFB-07"],
    flagshipCode: "FLG-06",
    insightSlugs: ["pengembangan-kompetensi-branch-manager-cx-dan-treasury-alco"],
    faqs: [
      { question: "Apakah peserta perlu latar belakang kuantitatif?", answer: "Untuk kelas fondasi dan simulasi ALCO, tidak. Kelas IRRBB, FTP, dan ILAAP memerlukan kebiasaan bekerja dengan lembar kerja dan pemahaman laporan keuangan bank." },
      { question: "Apakah bank KBMI 1 perlu mempelajari LCR dan NSFR?", answer: "Perlu. Perubahan ketentuan tahun 2024 memperluas cakupan pemantauan, perhitungan, dan pelaporan ke seluruh bank umum konvensional. Pastikan jadwal penerapannya pada naskah resmi." },
      { question: "Bisakah simulasi memakai neraca bank kami?", answer: "Bisa dalam kelas in-house, dengan angka yang disamarkan bila perlu. Kebutuhan data disepakati lebih dahulu dan dapat dilindungi perjanjian kerahasiaan." },
    ],
    ctaLabel: "Minta proposal pelatihan treasury",
    inquiryTopic: "Pelatihan treasury dan ALCO",
    need: "INHOUSE",
    related: ["manajemen-risiko-bank", "analisis-kredit", "climate-risk-management"],
  },
  {
    section: "pelatihan",
    slug: "analisis-kredit",
    updatedAt: "2026-12-26",
    label: "Analisis kredit",
    teaser: "Dari arus kas debitur sampai struktur, agunan, dan pemantauan.",
    seoTitle: "Pelatihan Analisis Kredit Perbankan Berbasis Arus Kas",
    seoDescription:
      "Pelatihan analisis kredit perbankan: laporan keuangan, arus kas, struktur fasilitas, penilaian agunan, pemantauan, dan restrukturisasi. Pilih kelas menurut segmen debitur.",
    keywords: ["pelatihan analisis kredit", "training kredit perbankan", "cash flow based lending", "penilaian agunan bank", "restrukturisasi kredit"],
    h1: "Pelatihan analisis kredit yang dimulai dari sumber pembayaran debitur",
    lead:
      "Kredit bermasalah jarang disebabkan rumus yang salah. Lebih sering, analisis berhenti pada rasio historis dan agunan, tanpa menguji dari mana kewajiban akan dibayar. Kelas ini melatih analis menjawab pertanyaan itu lebih dahulu.",
    problemsTitle: "Kelemahan yang muncul di berkas kredit",
    problems: [
      { title: "Proyeksi menyalin permintaan debitur", text: "Angka penjualan diterima apa adanya, tanpa dibandingkan dengan kapasitas usaha dan mutasi rekening." },
      { title: "Agunan menutupi analisis yang lemah", text: "Persetujuan bertumpu pada nilai jaminan, sementara kemudahan menjualnya tidak diuji." },
      { title: "Sinyal dini tidak ditindaklanjuti", text: "Tunggakan ringan dan pelanggaran covenant tercatat, tetapi tidak mengubah strategi penanganan." },
    ],
    approachTitle: "Mengikuti perjalanan satu kredit",
    approach: [
      { title: "Menganalisis debitur", text: "Menelaah usaha, laporan keuangan, dan mutasi, lalu menyusun proyeksi arus kas beserta sensitivitasnya." },
      { title: "Menyusun struktur", text: "Mencocokkan jenis fasilitas, tenor, dan jadwal angsuran dengan siklus usaha debitur." },
      { title: "Menilai mitigasi", text: "Memeriksa aspek hukum dan fisik agunan serta menetapkan haircut yang beralasan." },
      { title: "Memantau dan menyelamatkan", text: "Menetapkan covenant, membaca peringatan dini, dan memilih skema restrukturisasi." },
    ],
    audience: "Analis kredit, relationship manager, komite kredit, risiko kredit, administrasi kredit, dan tim penyelamatan aset.",
    references: [
      { name: "POJK 42/POJK.03/2017", note: "Kewajiban penyusunan dan pelaksanaan kebijakan perkreditan atau pembiayaan bank umum." },
      { name: "POJK 40/POJK.03/2019", note: "Penilaian kualitas aset bank umum, termasuk restrukturisasi." },
      { name: "PSAK 109", note: "Instrumen keuangan, relevan untuk dampak restrukturisasi dan cadangan kerugian." },
    ],
    programCodes: ["SBG-L01", "SBG-L03", "SBG-L08", "SBG-L07", "SBG-L13", "SBG-L15", "SBG-L16", "SBG-L20"],
    flagshipCode: "FLG-03",
    insightSlugs: ["kompetensi-penting-credit-analyst-dan-penilaian-agunan-bank"],
    faqs: [
      { question: "Kelas mana yang cocok untuk analis baru?", answer: "Mulailah dari Fundamental Credit Analysis, lalu lanjutkan ke analisis kredit komersial. Kelas arus kas dan struktur lebih sesuai bagi peserta yang sudah menangani berkas sendiri." },
      { question: "Apakah materi dibedakan menurut segmen?", answer: "Ya. Contoh usaha, dokumen, dan rasio dapat disesuaikan untuk UMKM, komersial, atau korporasi. Sampaikan segmen utama peserta saat meminta proposal." },
      { question: "Bisakah berkas kredit kami menjadi studi kasus?", answer: "Bisa dalam kelas in-house setelah identitas debitur dihilangkan. Kasus yang sudah lunas atau hapus buku biasanya paling kaya pelajaran." },
      { question: "Apakah penilaian agunan termasuk?", answer: "Termasuk sebagai kelas tersendiri, baik versi program reguler maupun flagship. Kelas ini tidak menggantikan laporan penilai publik yang berizin." },
    ],
    ctaLabel: "Minta proposal pelatihan kredit",
    inquiryTopic: "Pelatihan analisis kredit",
    need: "INHOUSE",
    related: ["manajemen-risiko-bank", "treasury-alco", "branch-manager-development-program"],
  },
  {
    section: "layanan",
    slug: "annual-learning-partnership",
    label: "Annual Learning Partnership",
    teaser: "Satu rencana belajar tahunan, satu kontrak, satu laporan.",
    seoTitle: "Annual Learning Partnership: Kemitraan Pelatihan Bank",
    seoDescription:
      "Annual Learning Partnership untuk bank dan LJK: learning credits lintas academy, kalender tahunan selaras RBB, dan pelaporan terpusat. Susun roadmap bersama RTI Institute.",
    keywords: ["annual learning partnership", "corporate learning partnership bank", "rencana pelatihan tahunan bank", "learning credits", "training needs analysis bank"],
    h1: "Annual Learning Partnership: rencanakan pelatihan setahun, bukan satu per satu",
    lead:
      "Pengadaan per kelas menyita waktu divisi SDM dan sulit dikaitkan dengan sasaran bank. Dalam kemitraan tahunan, kebutuhan dipetakan di awal, kelas dijadwalkan dalam satu kalender, dan hasilnya dilaporkan bersama.",
    problemsTitle: "Kapan kemitraan tahunan masuk akal",
    problems: [
      { title: "Kelas dipilih berdasarkan permintaan", text: "Anggaran terpakai, tetapi sulit menjelaskan kontribusinya terhadap RBB." },
      { title: "Pengadaan berulang", text: "Setiap kelas memerlukan penawaran, evaluasi, dan kontrak yang serupa." },
      { title: "Jadwal menumpuk di akhir tahun", text: "Unit kerja sulit melepas peserta karena pelatihan bersamaan dengan penutupan buku." },
    ],
    approachTitle: "Cara kemitraan berjalan",
    approach: [
      { title: "Memetakan kebutuhan", text: "Training Needs Analysis dikaitkan dengan sasaran RBB, temuan audit, dan kewajiban regulasi." },
      { title: "Menyusun kalender", text: "Learning credits dialokasikan ke program dan bulan pelaksanaan bersama divisi SDM." },
      { title: "Menjalankan kelas", text: "Alokasi dapat disesuaikan bila prioritas berubah, sesuai ketentuan yang disepakati." },
      { title: "Meninjau hasil", text: "Laporan evaluasi dirangkum untuk bahan perencanaan tahun berikutnya." },
    ],
    audience: "Divisi SDM dan learning, corporate university, pengadaan, serta direksi yang membidangi human capital.",
    references: [
      { name: "Pilihan paket kemitraan", note: "Jumlah learning credits dan cakupan setiap paket tercantum pada halaman harga dan kemitraan.", url: "/harga#kemitraan" },
      { name: "Training Needs Analysis", note: "Formulir TNA dapat diisi daring sebagai bahan diskusi pertama.", url: "/tna" },
    ],
    programCodes: [],
    insightSlugs: ["cara-membuat-annual-training-plan-perbankan", "strategi-optimalisasi-anggaran-training-bank", "panduan-menyusun-training-needs-analysis-bank"],
    faqs: [
      { question: "Berapa jumlah kelas minimum?", answer: "Paket dimulai dari 12 learning credits per tahun. Bila kebutuhan Anda lebih kecil, skema multi-batch biasanya lebih sesuai." },
      { question: "Apakah program flagship termasuk?", answer: "Bergantung pada paket. Cakupan setiap paket tercantum pada halaman harga dan kemitraan, dan dapat dikonfirmasi saat konsultasi." },
      { question: "Kapan waktu terbaik menyusunnya?", answer: "Saat penyusunan RBB dan anggaran tahun berikutnya, agar kebutuhan kompetensi masuk ke rencana yang sama." },
    ],
    ctaLabel: "Susun learning roadmap institusi",
    inquiryTopic: "Annual Learning Partnership",
    need: "PARTNERSHIP",
    related: ["consulting-advisory", "branch-manager-development-program", "manajemen-risiko-bank"],
  },
  {
    section: "layanan",
    slug: "consulting-advisory",
    label: "Consulting & Advisory",
    teaser: "Pendampingan setelah kelas, sampai hasilnya dipakai unit kerja.",
    seoTitle: "Consulting dan Advisory Perbankan Pasca-Pelatihan",
    seoDescription:
      "Konsultasi dan pendampingan untuk bank dan LJK: regulatory gap assessment, penyusunan SOP, workshop risiko, asesmen kompetensi, dan perbaikan proses. Diskusikan lingkupnya.",
    keywords: ["konsultan pelatihan perbankan", "regulatory gap assessment", "pendampingan implementasi regulasi", "penyusunan SOP bank", "competency assessment"],
    h1: "Consulting dan advisory yang menyelesaikan pekerjaan setelah kelas",
    lead:
      "Pelatihan memberi kemampuan. Sebagian institusi masih memerlukan bantuan untuk menuliskan kebijakan, memetakan kesenjangan, atau menjalankan putaran pertama. Layanan ini dirancang untuk tahap tersebut, dengan lingkup dan keluaran yang disepakati di awal.",
    problemsTitle: "Situasi yang cocok untuk pendampingan",
    problems: [
      { title: "Regulasi baru, tenggat dekat", text: "Tim perlu mengetahui kesenjangan dan urutan pekerjaan sebelum menambah kebijakan." },
      { title: "Pengetahuan ada, dokumen belum", text: "Peserta memahami materi, tetapi SOP dan kertas kerja belum selesai karena pekerjaan harian." },
      { title: "Perlu fasilitator netral", text: "Penilaian risiko atau perbaikan proses melibatkan beberapa unit dengan kepentingan berbeda." },
    ],
    approachTitle: "Cara kami bekerja",
    approach: [
      { title: "Memperjelas masalah", text: "Diskusi awal untuk menyepakati tujuan, batasan, dan orang yang mengambil keputusan." },
      { title: "Menyepakati lingkup", text: "Keluaran, jadwal, peran kedua pihak, dan perlakuan data dituangkan dalam proposal." },
      { title: "Mengerjakan bersama", text: "Tim Anda terlibat sejak awal agar hasilnya bisa dipelihara sendiri." },
      { title: "Serah terima", text: "Dokumen, alasan keputusan, dan hal yang belum selesai diserahkan secara tertulis." },
    ],
    audience: "Direksi, kepala divisi risiko, kepatuhan, audit, operasional, dan human capital.",
    references: [
      { name: "Trust Center", note: "Informasi due diligence bagi divisi SDM dan pengadaan.", url: "/trust-center" },
      { name: "Standar trainer dan tenaga ahli", note: "Kriteria kualifikasi praktisi serta proses kurasinya.", url: "/trainer" },
    ],
    programCodes: [],
    insightSlugs: ["panduan-memilih-vendor-training-perbankan", "cara-mengukur-efektivitas-in-house-training-kirkpatrick"],
    faqs: [
      { question: "Apakah layanan ini harus didahului pelatihan?", answer: "Tidak harus, tetapi sebagian besar layanan dirancang sebagai lanjutan kelas agar tim internal siap mengambil alih hasilnya." },
      { question: "Apakah RTI menjamin institusi lolos pemeriksaan regulator?", answer: "Tidak ada pihak yang dapat menjaminnya. Kami membantu memetakan kesenjangan dan menyiapkan dokumen. Kepatuhan tetap menjadi tanggung jawab institusi." },
      { question: "Bagaimana kerahasiaan data dijaga?", answer: "Kebutuhan data dibatasi pada lingkup pekerjaan, dan perjanjian kerahasiaan dapat ditandatangani sebelum dokumen dibagikan." },
    ],
    ctaLabel: "Diskusikan kebutuhan pendampingan",
    inquiryTopic: "Consulting & Advisory",
    need: "CONSULTING",
    related: ["pendampingan-icofr", "pendampingan-sria", "annual-learning-partnership"],
  },
  {
    section: "layanan",
    slug: "pendampingan-icofr",
    updatedAt: "2026-12-26",
    label: "Pendampingan ICoFR",
    teaser: "Dari scoping sampai kertas kerja pengujian, dikerjakan bersama tim bank.",
    seoTitle: "Konsultan dan Pendampingan Implementasi ICoFR Bank",
    seoDescription:
      "Pendampingan implementasi ICoFR untuk bank: scoping, Risk Control Matrix, uji desain dan efektivitas, evaluasi defisiensi, dan serah terima kertas kerja sesuai POJK 15/2024.",
    keywords: ["konsultan ICoFR", "pendampingan implementasi ICoFR", "jasa ICoFR bank", "POJK 15 2024", "risk control matrix bank"],
    h1: "Pendampingan implementasi ICoFR sampai tim Anda bisa menjalankannya sendiri",
    lead:
      "POJK 15/2024 mewajibkan bank memiliki pengendalian internal dalam proses pelaporan keuangan. Kami mendampingi tim Anda menyelesaikan putaran pertama, lalu menyerahkan metode dan kertas kerjanya agar putaran berikutnya tidak bergantung pada konsultan.",
    problemsTitle: "Kapan pendampingan diperlukan",
    problems: [
      { title: "Kebijakan sudah terbit, pelaksanaan belum", text: "Prosedur telah disahkan, tetapi pemilik proses belum memahami dokumen dan bukti yang harus mereka hasilkan." },
      { title: "Lingkup diperdebatkan", text: "Tim keuangan, risiko, dan audit belum sepakat akun, cabang, dan aplikasi mana yang masuk pengujian." },
      { title: "Hasil uji sulit disimpulkan", text: "Pengecualian terkumpul, tetapi belum ada dasar yang disepakati untuk menggolongkan defisiensi dan menetapkan remediasi." },
    ],
    approachTitle: "Tahapan dan keluaran",
    approach: [
      { title: "Diagnosis dan scoping", text: "Keluaran: peta kesenjangan, materialitas, daftar akun signifikan, serta proses dan sistem yang tercakup." },
      { title: "Dokumentasi kontrol", text: "Keluaran: narasi atau bagan alur proses, RCM, dan pemetaan kontrol tingkat entitas serta kontrol umum TI." },
      { title: "Pengujian", text: "Keluaran: rencana sampel, kertas kerja ToD dan ToE, serta daftar pengecualian yang dikonfirmasi pemilik proses." },
      { title: "Evaluasi dan serah terima", text: "Keluaran: penilaian defisiensi, rencana remediasi, bahan untuk komite audit, dan pelatihan bagi tim penerus." },
    ],
    audience: "Direktorat keuangan, manajemen risiko, kepatuhan, SKAI, TI, dan komite audit pada bank umum, bank syariah, BPR, dan BPR Syariah.",
    references: [
      {
        name: "POJK 15 Tahun 2024 tentang Integritas Pelaporan Keuangan Bank",
        note: "Berlaku sejak 9 Oktober 2024 bagi bank umum konvensional dan syariah, kantor cabang bank luar negeri, BPR, dan BPR Syariah.",
        url: "https://ojk.go.id/id/regulasi/Pages/POJK-15-Tahun-2024-Integritas-Pelaporan-Keuangan-Bank.aspx",
      },
      { name: "Pelatihan ICoFR", note: "Bila tim Anda lebih memerlukan kemampuan daripada pendampingan, mulailah dari kelas.", url: "/pelatihan/icofr" },
      { name: "Trust Center", note: "Informasi uji tuntas untuk divisi pengadaan.", url: "/trust-center" },
    ],
    programCodes: ["IAC-14", "IAC-15", "IAC-16", "IAC-17", "IAC-18"],
    flagshipCode: "FLG-08",
    insightSlugs: ["program-audit-internal-berbasis-risiko-dan-icofr-bank"],
    faqs: [
      { question: "Berapa lama pendampingan berlangsung?", answer: "Bergantung pada jumlah proses, sistem, dan kesiapan dokumen. Kami menetapkan jadwal setelah diagnosis, sehingga proposal awal memuat tahapan dan asumsi, bukan janji tanggal." },
      { question: "Apakah RTI menandatangani asersi manajemen?", answer: "Tidak. Asersi adalah tanggung jawab manajemen bank, dan opini independen diberikan pihak yang berwenang. Kami membantu menyiapkan dasar dan buktinya." },
      { question: "Apa yang perlu disiapkan bank?", answer: "Laporan keuangan terakhir, daftar proses dan aplikasi, kebijakan yang berlaku, serta satu koordinator dengan kewenangan memanggil pemilik proses." },
      { question: "Apakah auditor internal boleh terlibat?", answer: "Boleh, dengan peran yang dibatasi. SKAI dapat menelaah metode dan menguji secara independen, tetapi sebaiknya tidak merancang kontrol yang kelak mereka audit." },
    ],
    ctaLabel: "Diskusikan pendampingan ICoFR",
    inquiryTopic: "Pendampingan implementasi ICoFR",
    need: "CONSULTING",
    related: ["icofr", "audit-internal-bank", "consulting-advisory"],
  },
  {
    section: "layanan",
    slug: "pendampingan-sria",
    updatedAt: "2026-12-26",
    label: "Pendampingan SRIA",
    teaser: "Menyiapkan tata kelola dan dokumen produk investasi bank syariah.",
    seoTitle: "Pendampingan SRIA Bank Syariah sesuai POJK 4/2026",
    seoDescription:
      "Pendampingan Shariah Restricted Investment Account (SRIA) untuk bank syariah: gap assessment POJK 4/2026 dan PADK 14/2026, komite investasi, IDD, LPP, dan pelatihan tim.",
    keywords: ["pendampingan SRIA", "shariah restricted investment account", "POJK 4 2026", "PADK 14 2026", "produk investasi perbankan syariah"],
    h1: "Pendampingan SRIA: menyiapkan bank syariah menawarkan produk investasi terikat",
    lead:
      "SRIA memisahkan dana investasi dari simpanan, dan risiko investasinya ditanggung nasabah investor. Karena itu, tata kelola, penilaian investor, dan pengungkapannya berbeda dari produk pendanaan biasa. Kami membantu tim memetakan kesenjangan dan menyiapkan dokumennya.",
    problemsTitle: "Pekerjaan yang biasanya belum siap",
    problems: [
      { title: "Struktur pengambilan keputusan", text: "Komite investasi harus terpisah dari komite pembiayaan, sementara orang dan kewenangannya sering masih sama." },
      { title: "Pencatatan dan bagi hasil", text: "Dana investasi, aset yang mendasari, dan perhitungan hasilnya perlu dipisahkan dari dana pihak ketiga." },
      { title: "Proses kepada calon investor", text: "Profiling, Investor Due Diligence, dan Lembar Pengungkapan Produk belum menjadi alur kerja yang bisa diperiksa." },
    ],
    approachTitle: "Tahapan pendampingan",
    approach: [
      { title: "Memetakan kesenjangan", text: "Membandingkan kebijakan, struktur, sistem, dan produk yang ada dengan ketentuan, lalu mengurutkan pekerjaan menurut tenggat." },
      { title: "Merancang tata kelola", text: "Menyusun draf piagam komite investasi, pembagian peran Direksi, Dewan Komisaris, dan DPS, serta batas kewenangan." },
      { title: "Menyiapkan alur dan dokumen", text: "Menyusun draf prosedur, lembar IDD, format LPP dua tahap, dan pelaporan kepada investor." },
      { title: "Melatih dan menguji", text: "Melatih tim produk, risiko, operasional, dan pemasaran, kemudian menjalankan simulasi dari penawaran sampai pencatatan." },
    ],
    audience: "Bank umum syariah, unit usaha syariah, dan BPR Syariah: tim produk, treasury, risiko, kepatuhan, operasional, akuntansi, serta DPS.",
    references: [
      {
        name: "POJK 4 Tahun 2026 tentang Penyelenggaraan Produk Investasi Perbankan Syariah",
        note: "Berlaku sejak 29 April 2026. Produk yang sudah ada disesuaikan paling lambat dua tahun, atau sampai akadnya berakhir.",
        url: "https://ojk.go.id/id/regulasi/Pages/POJK-4-Tahun-2026-Penyelenggaraan-Produk-Investasi-Perbankan-Syariah.aspx",
      },
      {
        name: "PADK 14 Tahun 2026",
        note: "Tata kelola dan manajemen risiko produk investasi, termasuk komite investasi (Pasal 6), IDD (Pasal 12), dan LPP (Pasal 22). Berlaku sejak 28 Oktober 2026; bank menyesuaikan kebijakan dan prosedurnya paling lambat enam bulan sejak tanggal itu, dan produk hanya boleh dipasarkan kembali setelah penyesuaian selesai (Pasal 26).",
        url: "https://ojk.go.id/id/regulasi/Documents/Pages/PADK-14-Tahun-2026-Tata-Kelola-dan-Manajemen-Risiko-dalam-Penyelenggaraan-Produk-Investasi-Perbankan-Syariah/Salinan%20PADK%20Nomor%2014%20Tahun%202026.pdf",
      },
      {
        name: "Pedoman Implementasi SRIA dengan Akad Mudharabah Muqayyadah (OJK, 2024)",
        note: "Acuan struktur produk, akad, dan pencatatan.",
        url: "https://ojk.go.id/id/Publikasi/Roadmap-dan-Pedoman/Syariah/Perbankan-Syariah-Indonesia/Pages/Pedoman-Implementasi-SRIA-dengan-Akad-Mudharabah-Muqayyadah.aspx",
      },
    ],
    programCodes: ["ISB-04", "ISB-06", "ISB-07", "ISB-08", "ISB-09", "ISB-10"],
    insightSlugs: [],
    faqs: [
      { question: "Apa bedanya SRIA dengan deposito syariah?", answer: "Deposito adalah simpanan. SRIA adalah investasi terikat: dana disalurkan ke aset yang ditentukan, dan risiko investasinya ditanggung nasabah investor. Bank tetap bertanggung jawab atas kerugian akibat kesalahan, kelalaian, atau pelanggaran akad oleh pihaknya (Pasal 20 PADK 14/2026). Karena itu produk ini tidak boleh dipasarkan sebagai simpanan." },
      { question: "Siapa yang boleh ditawari?", answer: "PADK 14/2026 membatasi penawaran kepada nasabah yang diklasifikasikan sebagai investor sophisticated setelah penilaian pengetahuan, pengalaman, dan kapasitas keuangan." },
      { question: "Apakah RTI mengurus izin produk ke OJK?", answer: "Tidak. Pengajuan dilakukan bank. Kami membantu menyiapkan bahan pendukung dan memeriksa kelengkapannya terhadap ketentuan." },
      { question: "Apakah pendapat DPS tetap diperlukan?", answer: "Ya. Kesesuaian syariah berada dalam kewenangan DPS bank dan fatwa DSN-MUI. Draf yang kami siapkan selalu menunggu tinjauan DPS." },
    ],
    ctaLabel: "Diskusikan kesiapan SRIA",
    inquiryTopic: "Pendampingan SRIA bank syariah",
    need: "REGULATORY",
    related: ["consulting-advisory", "manajemen-risiko-bank", "treasury-alco"],
  },
];

export const strategicPath = (page: Pick<StrategicPage, "section" | "slug">) => `/${page.section}/${page.slug}`;

export function getStrategicPage(section: StrategicPage["section"], slug: string) {
  return STRATEGIC_PAGES.find((page) => page.section === section && page.slug === slug);
}

export function getStrategicPageBySlug(slug: string) {
  return STRATEGIC_PAGES.find((page) => page.slug === slug);
}
