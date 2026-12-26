/**
 * Kasus nyata di industri keuangan yang disusun dari sumber publik, sebagai bahan diskusi kelas.
 * Ini bukan pekerjaan RTI Institute. Studi kasus klien berizin ditulis di `case-studies.ts`.
 *
 * Aturan isi:
 * - `facts` hanya memuat hal yang ada di `sources`. `lessons` dan `questions` adalah analisis RTI.
 * - Nama perorangan tidak ditulis. Bank domestik dalam perkara hukum atau insiden disebut secara umum.
 * - Status hukum ditulis sesuai tahap terakhir yang diketahui pada `checkedOn`.
 */
export const INDUSTRY_CASE_THEMES = [
  { key: "fraud", title: "Fraud dan kejahatan keuangan" },
  { key: "kredit", title: "Kredit dan ketahanan debitur" },
  { key: "risiko", title: "Risiko, kepatuhan, dan budaya" },
  { key: "teknologi", title: "Teknologi dan layanan" },
  { key: "strategi", title: "Strategi dan pertumbuhan" },
] as const;

export interface IndustryCase {
  slug: string;
  title: string;
  theme: (typeof INDUSTRY_CASE_THEMES)[number]["key"];
  /** Waktu kejadian, bukan waktu penulisan. */
  period: string;
  place: string;
  /** Satu kalimat untuk halaman program. */
  summary: string;
  facts: string[];
  lessons: string[];
  questions: string[];
  programCodes: string[];
  sources: Array<{ label: string; url: string }>;
  /** Tanggal terakhir sumber dan status perkaranya diperiksa. */
  checkedOn: string;
}

const CHECKED = "2026-12-26";

export const INDUSTRY_CASES: IndustryCase[] = [
  {
    slug: "fraud-transfer-bi-fast",
    title: "Fraud transfer lewat BI-FAST di sejumlah bank",
    theme: "fraud",
    period: "2024–2026",
    place: "Indonesia",
    summary: "Serangan siber terorganisasi memanfaatkan jalur BI-FAST, dan pemeriksa negara menilai deteksi anomalinya belum efektif.",
    facts: [
      "OJK menggambarkan insiden pada jalur BI-FAST sebagai kejahatan siber terorganisasi yang melintasi batas negara. Pada Desember 2025 OJK menjalankan program percepatan pemeriksaan ketahanan siber di seluruh bank pembangunan daerah.",
      "Pada Oktober 2026, BPK melaporkan bahwa sistem deteksi fraud BI-FAST belum efektif mengenali transaksi anomali, sehingga insiden serupa masih mungkin terulang.",
    ],
    lessons: [
      "Transfer yang selesai dalam hitungan detik menuntut deteksi sebelum dana keluar, bukan rekonsiliasi di akhir hari.",
      "Kontrol perlu mencakup koneksi ke pihak ketiga, akun berhak istimewa, dan batas nilai di luar jam kerja.",
    ],
    questions: [
      "Pola transaksi apa yang harus menghentikan pengiriman secara otomatis di bank Anda?",
      "Siapa yang berwenang memutus koneksi BI-FAST pada pukul dua pagi, dan berapa lama prosesnya?",
    ],
    programCodes: ["OPX-04", "OPX-08", "OPX-12", "OPX-24", "DTC-18", "DTC-19", "DTC-20", "DTC-21", "DTC-22", "DTC-28", "DTC-29", "GRC-R08", "GRC-R23", "IAC-08", "IAC-17"],
    sources: [
      { label: "Bisnis Indonesia, 21 Desember 2025", url: "https://finansial.bisnis.com/read/20251221/90/1938494/ojk-insiden-bi-fast-jadi-alarm-keras-untuk-industri-perbankan" },
      { label: "Kontan, 13 Oktober 2026", url: "https://keuangan.kontan.co.id/news/bpk-temukan-kelemahan-bi-fast-insiden-fraud-berpotensi-terulang" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "kredit-fiktif-kantor-cabang",
    title: "Kredit fiktif di kantor cabang sebuah bank daerah",
    theme: "fraud",
    period: "2023–2026",
    place: "Indonesia",
    summary: "Fasilitas kredit untuk satu grup usaha cair dengan dasar fiktif, dan putusan terhadap pimpinan cabangnya sudah berkekuatan hukum tetap.",
    facts: [
      "Pada 9 Januari 2026, pengadilan tindak pidana korupsi menghukum lima terdakwa dengan pidana penjara 8 sampai 14 tahun. Di antaranya pimpinan cabang bank dan pemilik grup usaha penerima kredit.",
      "Hukuman pimpinan cabang naik dari 11 menjadi 15 tahun di tingkat banding pada 25 Februari 2026. Mahkamah Agung kemudian menolak kasasi, sehingga putusan itu berkekuatan hukum tetap.",
    ],
    lessons: [
      "Dokumen dasar kredit seperti kontrak kerja dan tagihan perlu dikonfirmasi langsung kepada pemberi kerja, lewat kontak yang dicari bank sendiri.",
      "Eksposur harus dilihat per grup usaha. Banyak fasilitas kecil dengan pengurus yang terkait adalah satu risiko besar.",
      "Kewenangan pimpinan cabang perlu diimbangi oleh fungsi administrasi kredit yang dapat menolak pencairan.",
    ],
    questions: [
      "Bukti apa yang cukup untuk meyakini bahwa kontrak kerja calon debitur itu asli?",
      "Tanda peringatan mana yang seharusnya terlihat oleh audit intern pada enam bulan pertama?",
    ],
    programCodes: ["SBG-L03", "SBG-L08", "SBG-L09", "SBG-L12", "SBG-L15", "OPX-09", "OPX-10", "GRC-R09", "GRC-C12", "GRC-C13", "GRC-C14", "GRC-C21", "IAC-04", "IAC-05", "IAC-09", "IAC-21", "LHP-13", "RDG-11"],
    sources: [
      { label: "Tirto, putusan tingkat pertama", url: "https://tirto.id/5-terdakwa-kasus-korupsi-bank-jatim-divonis-8-14-tahun-penjara-ho1u" },
      { label: "Dandapala, 13 Januari 2026", url: "https://dandapala.com/article/detail/tok-terdakwa-korupsi-pembobol-bank-jatim-cab-jakarta-dipenjara-14-tahun" },
      { label: "Rakyat Merdeka, 29 Juni 2026", url: "https://rm.id/baca-berita/nasional/315872/kasasi-ditolak-eks-kacab-bank-jatim-jakarta-tetap-dipenjara-15-tahun" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "indonesia-anti-scam-centre",
    title: "Indonesia Anti-Scam Centre dan perlombaan memblokir dana korban",
    theme: "fraud",
    period: "2024–2026",
    place: "Indonesia",
    summary: "Lebih dari 600 ribu laporan penipuan masuk dalam 20 bulan, tetapi hanya sebagian kecil dana korban yang dapat diselamatkan.",
    facts: [
      "Sejak 22 November 2024 sampai 30 Juli 2026, pusat penanganan penipuan ini menerima 636.014 laporan dan memblokir 604.923 rekening.",
      "Dana yang berhasil diblokir mencapai Rp723,7 miliar. Yang dapat diselamatkan untuk korban sekitar Rp204,3 miliar.",
    ],
    lessons: [
      "Kecepatan menentukan hasil. Setiap jam yang hilang antara laporan dan pemblokiran memperkecil dana yang tersisa.",
      "Rekening penampung adalah masalah bank penerima juga, sehingga pembukaan rekening dan pemantauan transaksi perlu dibahas bersama.",
      "Petugas garis depan perlu naskah singkat untuk nasabah yang panik, termasuk data yang harus segera dicatat.",
    ],
    questions: [
      "Berapa menit yang dibutuhkan bank Anda dari telepon pertama nasabah sampai permintaan blokir terkirim?",
      "Ciri rekening penampung apa yang dapat dikenali dalam 30 hari pertama?",
    ],
    programCodes: ["GRC-C08", "GRC-C11", "GRC-C12", "GRC-C13", "GRC-C18", "GRC-C21", "GRC-C22", "OPX-05", "OPX-07", "OPX-13", "DTC-17", "DTC-21", "DTC-30", "CXS-03", "CXS-06", "CXS-09", "RDG-17"],
    sources: [
      { label: "Infobank, data OJK per 30 Juli 2026", url: "https://infobanknews.com/ojk-blokir-604-923-rekening-scam-dana-korban-rp2043-miliar-berhasil-diselamatkan" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "laporan-keuangan-ganda-efishery",
    title: "Pendapatan yang digelembungkan di eFishery",
    theme: "fraud",
    period: "2024–2026",
    place: "Indonesia",
    summary: "Perusahaan rintisan melaporkan pendapatan beberapa kali lipat dari angka sebenarnya dan lolos dari penelaahan banyak investor.",
    facts: [
      "Draf laporan investigasi FTI Consulting menyebut pendapatan Januari–September 2024 sekitar US$157 juta, sedangkan angka yang disampaikan kepada investor US$752 juta.",
      "Draf yang sama memperkirakan alat pakan yang beroperasi sekitar 24.000 unit, jauh di bawah klaim lebih dari 400.000 unit. Dugaan itu terungkap setelah seorang pelapor (whistleblower) memberi tahu investor.",
      "Mantan direktur utamanya dihukum sembilan tahun penjara pada April 2026. Pengadilan Tinggi Bandung kemudian mengubahnya menjadi enam tahun.",
    ],
    lessons: [
      "Angka keuangan perlu diuji dengan data operasional yang sulit dipalsukan, misalnya jumlah alat, pemakaian listrik, atau arus kas di rekening.",
      "Reputasi investor lain bukan bukti. Setiap pemberi dana perlu melakukan verifikasi sendiri.",
      "Saluran pelaporan yang dipercaya dapat menemukan hal yang luput dari uji tuntas.",
    ],
    questions: [
      "Tiga data nonkeuangan apa yang akan Anda minta sebelum memercayai pertumbuhan penjualan debitur?",
      "Apa yang harus terjadi dalam 48 jam setelah laporan pelapor diterima?",
    ],
    programCodes: ["SBG-L01", "SBG-L02", "SBG-L06", "SBG-L08", "SBG-L10", "TFB-21", "TFB-22", "GRC-C01", "GRC-C14", "GRC-C15", "IAC-09", "IAC-11", "IAC-14", "LHP-06"],
    sources: [
      { label: "Bisnis Indonesia, 22 Januari 2025", url: "https://teknologi.bisnis.com/read/20250122/266/1834077/bocor-modus-penggelembungan-pendapatan-efishery-hingga-rp97-triliun" },
      { label: "Katadata, 30 April 2026", url: "https://katadata.co.id/digital/startup/69f2323737eee/eks-ceo-efishery-gibran-huzaifah-dihukum-9-tahun-penjara-dan-denda-rp-1-miliar" },
      { label: "Katadata, putusan banding", url: "https://katadata.co.id/digital/startup/6a5e09f8f3c0c/diselidiki-pemerintah-malaysia-begini-modus-eks-ceo-efishery-manipulasi-data" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "pailit-sritex",
    title: "Pailit Sritex dan besarnya utang bank",
    theme: "kredit",
    period: "2024",
    place: "Indonesia",
    summary: "Produsen tekstil besar diputus pailit ketika lebih dari separuh liabilitasnya adalah utang bank.",
    facts: [
      "Pengadilan Niaga Semarang memutus Sritex pailit pada Oktober 2024.",
      "Per Juni 2024, utang banknya US$828,09 juta atau 51,8% dari total liabilitas US$1,59 miliar.",
    ],
    lessons: [
      "Nama besar dan lamanya hubungan tidak menggantikan analisis arus kas dan kemampuan membayar pokok.",
      "Kredit yang dibagi ke banyak bank tetap membutuhkan pemantauan mandiri oleh setiap bank.",
      "Pembentukan cadangan sebaiknya bergerak ketika tanda pelemahan muncul, bukan setelah putusan pengadilan.",
    ],
    questions: [
      "Indikator dini apa yang seharusnya menurunkan kualitas kredit debitur seperti ini setahun sebelum pailit?",
      "Kapan restrukturisasi menolong debitur, dan kapan hanya menunda pengakuan kerugian?",
    ],
    programCodes: ["SBG-L06", "SBG-L07", "SBG-L14", "SBG-L15", "SBG-L16", "SBG-L17", "SBG-L18", "SBG-L20", "TFB-18", "TFB-19", "GRC-R03", "GRC-R09", "GRC-R12", "RDG-14"],
    sources: [
      { label: "Kontan Insight", url: "https://insight.kontan.co.id/news/perbankan-berpotensi-menanggung-beban-baru-akibat-pailit-sritex" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "banjir-sumatra-restrukturisasi-kredit",
    title: "Banjir Sumatra dan perlakuan khusus kredit debitur",
    theme: "kredit",
    period: "2025–2026",
    place: "Aceh, Sumatera Utara, dan Sumatera Barat",
    summary: "Banjir dan longsor akhir 2025 membuat ratusan ribu rekening kredit direstrukturisasi dalam beberapa bulan.",
    facts: [
      "OJK menetapkan perlakuan khusus kredit untuk tiga provinsi pada 10 Desember 2025. Dasarnya POJK 19/2022 dan masa berlakunya tiga tahun.",
      "Asesmen awal mencatat 103.613 debitur terdampak langsung. Per Maret 2026, restrukturisasi sudah mencapai Rp17,4 triliun untuk sekitar 279 ribu rekening.",
    ],
    lessons: [
      "Risiko iklim fisik sudah menjadi risiko kredit hari ini, terutama bagi bank dengan portofolio yang terpusat di satu wilayah.",
      "Peta lokasi agunan dan tempat usaha debitur perlu siap sebelum bencana, bukan disusun sesudahnya.",
      "Relaksasi membantu debitur yang masih punya prospek. Bank tetap perlu memisahkannya dari debitur yang sudah bermasalah sebelum bencana.",
    ],
    questions: [
      "Berapa persen kredit Anda berada di zona banjir, dan dari mana angka itu berasal?",
      "Data apa yang membuktikan bahwa kesulitan debitur disebabkan oleh bencana?",
    ],
    programCodes: ["SBC-06", "SBC-07", "SBC-08", "SBC-09", "SBC-17", "SBG-L05", "SBG-L16", "SBG-L18", "TFB-19", "GRC-R16", "GRC-R21", "RDG-12", "RDG-13"],
    sources: [
      { label: "Siaran pers OJK SP 220, 11 Desember 2025", url: "https://www.ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/OJK-Keluarkan-Kebijakan-Perlakuan-Khusus-Kredit-Pembiayaan-Korban-Bencana-Aceh,-Sumut-dan-Sumbar.aspx" },
      { label: "Bisnis Indonesia, 11 Desember 2025", url: "https://finansial.bisnis.com/read/20251211/90/1936118/ojk-ungkap-103613-debitur-terdampak-banjir-di-aceh-sumut-dan-sumbar" },
      { label: "Antara, data per Maret 2026", url: "https://www.antaranews.com/berita/5559008/ojk-restrukturisasi-kredit-rp174-triliun-bagi-korban-bencana-sumatera/" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "silicon-valley-bank",
    title: "Runtuhnya Silicon Valley Bank",
    theme: "risiko",
    period: "2023",
    place: "Amerika Serikat",
    summary: "Kerugian surat berharga akibat kenaikan suku bunga memicu penarikan simpanan US$42 miliar dalam satu hari.",
    facts: [
      "Pada 9 Maret 2023 nasabah meminta penarikan sekitar US$42 miliar, hampir seperempat dari total simpanan US$166 miliar.",
      "Bank menempatkan simpanan jangka pendek pada surat berharga berjangka panjang, lalu melepas lindung nilainya ketika suku bunga naik.",
      "Bank berulang kali gagal dalam uji likuiditas internalnya sendiri. Salah satu tanggapannya adalah mengubah asumsi yang dipakai dalam uji itu.",
    ],
    lessons: [
      "Risiko suku bunga dan risiko likuiditas saling memperkuat. Keduanya perlu dibahas di rapat ALCO yang sama.",
      "Simpanan dari kelompok nasabah yang seragam dapat pergi bersamaan, walaupun jumlah rekeningnya banyak.",
      "Mengubah asumsi agar lulus uji adalah temuan tata kelola, bukan solusi likuiditas.",
    ],
    questions: [
      "Berapa kerugian nilai wajar portofolio Anda bila suku bunga naik 200 basis poin?",
      "Siapa yang berhak menyetujui perubahan asumsi uji likuiditas, dan kepada siapa dilaporkan?",
    ],
    programCodes: ["TFB-06", "TFB-07", "TFB-08", "TFB-09", "TFB-10", "TFB-11", "TFB-13", "TFB-16", "GRC-R10", "GRC-R11", "GRC-R16", "GRC-R20", "GRC-R25", "GRC-C02", "IAC-06", "SBG-F04", "SBG-F11"],
    sources: [
      { label: "Tinjauan Federal Reserve, April 2023", url: "https://www.federalreserve.gov/publications/files/svb-review-20230428.pdf" },
      { label: "Inspektorat Jenderal Federal Reserve, September 2023", url: "https://oig.federalreserve.gov/reports/board-material-loss-review-silicon-valley-bank-sep2023.pdf" },
      { label: "Kesaksian Wakil Ketua Pengawasan, Mei 2023", url: "https://www.federalreserve.gov/newsevents/testimony/barr20230516a.htm" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "td-bank-anti-pencucian-uang",
    title: "TD Bank dan pemantauan transaksi yang dibiarkan tertinggal",
    theme: "risiko",
    period: "2014–2024",
    place: "Amerika Serikat",
    summary: "Bank membayar denda sekitar US$3 miliar setelah 92% volume transaksinya tidak terpantau selama bertahun-tahun.",
    facts: [
      "TD Bank mengaku bersalah pada 10 Oktober 2024. Total sanksi dari berbagai otoritas sekitar US$3 miliar, termasuk US$1,8 miliar dari Departemen Kehakiman.",
      "Dari Januari 2018 sampai April 2024, 92% volume transaksi senilai sekitar US$18,3 triliun berada di luar sistem pemantauan otomatis.",
      "Tiga jaringan pencucian uang memindahkan lebih dari US$670 juta. Salah satu skemanya melibatkan lima pegawai bank.",
    ],
    lessons: [
      "Cakupan sistem pemantauan harus diukur dan dilaporkan. Jenis transaksi yang dikecualikan perlu alasan dan tanggal peninjauan.",
      "Menahan biaya kepatuhan dapat menghasilkan kerugian yang jauh lebih besar daripada penghematannya.",
      "Temuan yang berulang tanpa perbaikan adalah masalah direksi, bukan hanya masalah unit kepatuhan.",
    ],
    questions: [
      "Berapa persen jenis transaksi di bank Anda yang belum masuk skenario pemantauan?",
      "Bagaimana temuan yang terbuka lebih dari 12 bulan sampai ke meja Dewan Komisaris?",
    ],
    programCodes: ["GRC-C05", "GRC-C07", "GRC-C08", "GRC-C09", "GRC-C11", "GRC-C19", "GRC-C20", "GRC-C23", "GRC-R13", "GRC-R18", "IAC-12", "IAC-13", "IAC-22", "CSD-20", "OPX-18"],
    sources: [
      { label: "Departemen Kehakiman AS, ringkasan perkara", url: "https://www.justice.gov/criminal/case/united-states-america-v-td-bank-na" },
      { label: "Keterangan Jaksa Agung AS, 10 Oktober 2024", url: "https://www.justice.gov/archives/opa/speech/attorney-general-merrick-b-garland-delivers-remarks-announcing-td-banks-guilty-plea-bank" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "wells-fargo-batas-aset",
    title: "Tujuh tahun Wells Fargo di bawah batas aset",
    theme: "risiko",
    period: "2018–2025",
    place: "Amerika Serikat",
    summary: "Pelanggaran terhadap nasabah membuat regulator membatasi pertumbuhan bank sampai tata kelolanya terbukti membaik.",
    facts: [
      "Pada Februari 2018, Federal Reserve melarang Wells Fargo menambah total asetnya karena pelanggaran terhadap konsumen dan lemahnya kepatuhan.",
      "Batas itu baru dicabut pada 3 Juni 2025, setelah bank memperbaiki tata kelola dan manajemen risiko serta menjalani penelaahan pihak ketiga. Ketentuan lain dalam sanksi 2018 tetap berlaku.",
    ],
    lessons: [
      "Target penjualan membentuk perilaku. Target jumlah produk per nasabah perlu diimbangi ukuran kebutuhan dan kualitas.",
      "Perbaikan budaya harus dapat dibuktikan kepada pihak luar, dan pembuktiannya memakan waktu bertahun-tahun.",
      "Biaya terbesar dari pelanggaran bisa berupa pertumbuhan yang hilang, bukan dendanya.",
    ],
    questions: [
      "Bagian mana dari KPI cabang Anda yang dapat mendorong penjualan tanpa kebutuhan nasabah?",
      "Data apa yang menunjukkan perubahan budaya, selain hasil survei internal?",
    ],
    programCodes: ["GRC-R15", "GRC-R18", "GRC-R25", "GRC-C02", "GRC-C18", "LHP-15", "LHP-16", "LHP-18", "LHP-25", "SBG-T10", "CXS-15", "CXS-23", "CSD-04", "CSD-06"],
    sources: [
      { label: "Federal Reserve, 2 Februari 2018", url: "https://www.federalreserve.gov/newsevents/pressreleases/enforcement20180202a.htm" },
      { label: "Federal Reserve, 3 Juni 2025", url: "https://www.federalreserve.gov/newsevents/pressreleases/enforcement20250603a.htm" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "pemblokiran-rekening-dormant",
    title: "Penghentian sementara rekening dormant",
    theme: "risiko",
    period: "2025",
    place: "Indonesia",
    summary: "Langkah pencegahan kejahatan keuangan berubah menjadi gelombang keluhan ketika nasabah tidak tahu alasan rekeningnya berhenti.",
    facts: [
      "PPATK menghentikan sementara transaksi rekening dormant pada 15 Mei 2025 karena maraknya penyalahgunaan. Datanya berasal dari laporan perbankan per Februari 2025.",
      "PPATK juga menemukan 140.000 rekening yang menganggur lebih dari sepuluh tahun tanpa pembaruan data, dengan dana Rp428,61 miliar.",
      "Setelah banyak keluhan, rekening dibuka bertahap. Pada 5 Agustus 2025 PPATK menyatakan 122 juta rekening sudah dikembalikan ke bank.",
    ],
    lessons: [
      "Data nasabah yang tidak diperbarui adalah risiko kepatuhan sekaligus risiko layanan.",
      "Komunikasi perlu mendahului tindakan. Nasabah harus tahu alasan, dampak, dan cara memulihkan rekening.",
      "Kebijakan rekening tidak aktif perlu dicocokkan dengan POJK 24/2025 tentang pengelolaan rekening.",
    ],
    questions: [
      "Apa isi pesan pertama yang diterima nasabah sebelum rekeningnya dibatasi?",
      "Berapa kunjungan cabang yang sanggup dilayani bila sepuluh ribu rekening perlu diaktifkan dalam sepekan?",
    ],
    programCodes: ["GRC-C04", "GRC-C09", "GRC-C18", "GRC-C22", "GRC-R15", "GRC-R22", "OPX-01", "OPX-02", "CXS-03", "CXS-06", "CXS-07", "CXS-08", "CXS-11", "CXS-14", "SBG-F02", "DTC-24"],
    sources: [
      { label: "Jawa Pos, 31 Juli 2025", url: "https://www.jawapos.com/nasional/2507310375/ppatk-buka-blokir-28-juta-rekening-sejak-mei-2025-jamin-keamanan-dan-keutuhan-dana-nasabah-di-rekening-yang-diblokir" },
      { label: "Bisnis Indonesia, 29 Juli 2025", url: "https://finansial.bisnis.com/read/20250729/90/1897557/seirama-sikap-bank-dalam-polemik-blokir-rekening-nganggur" },
      { label: "Detik Finance, 5 Agustus 2025", url: "https://finance.detik.com/moneter/d-8046426/ppatk-kembalikan-122-juta-rekening-nganggur-yang-diblokir-ke-bank" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "ransomware-pusat-data-nasional",
    title: "Ransomware di Pusat Data Nasional Sementara 2",
    theme: "teknologi",
    period: "Juni 2024",
    place: "Indonesia",
    summary: "Layanan 282 instansi terganggu, dan pemulihannya terhambat karena hanya sebagian kecil data yang memiliki cadangan.",
    facts: [
      "Forensik sementara BSSN menemukan upaya mematikan fitur keamanan sejak 17 Juni 2024. Aktivitas berbahaya dimulai pada 20 Juni 2024 pukul 00.54 WIB.",
      "Serangan berdampak pada 282 instansi pengguna. Kepala BSSN menyebut hanya sekitar 2% data di lokasi itu yang dicadangkan.",
    ],
    lessons: [
      "Pusat data cadangan tidak berarti datanya sudah dicadangkan. Kewajiban pencadangan harus tertulis dan diuji lewat pemulihan nyata.",
      "Ada jeda sekitar dua hari antara upaya mematikan pengamanan dan serangan. Peringatan seperti itu perlu ditindaklanjuti pada hari yang sama.",
      "Pembagian tanggung jawab antara pemilik data dan penyedia layanan harus jelas sebelum kontrak ditandatangani.",
    ],
    questions: [
      "Kapan terakhir kali Anda memulihkan sistem inti dari cadangan, dan berapa lama prosesnya?",
      "Siapa yang menanggung akibatnya bila penyedia pusat data tidak mencadangkan data Anda?",
    ],
    programCodes: ["DTC-19", "DTC-22", "DTC-23", "DTC-25", "DTC-26", "DTC-27", "DTC-28", "GRC-R21", "GRC-R22", "GRC-R23", "OPX-22", "IAC-07", "IAC-16", "CSD-19"],
    sources: [
      { label: "InfoPublik, siaran pers pemulihan PDNS 2", url: "https://infopublik.id/kategori/siaran-pers/837948/siaran-pers-pemulihan-pdns-2-beberapa-layanan-publik-berangsur-pulih" },
      { label: "CNN Indonesia, 26 Juni 2024", url: "https://www.cnnindonesia.com/teknologi/20240626015537-192-1114144/pdns-2-diserang-hacker-3-layanan-pulih-dari-total-282-korban" },
      { label: "Investortrust, keterangan Kepala BSSN", url: "https://www.investortrust.id/news//bssn-hanya-2-data-di-pusat-data-nasional-yang-di-backup" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "commonwealth-bank-bot-suara",
    title: "Commonwealth Bank membatalkan PHK setelah memakai bot suara AI",
    theme: "teknologi",
    period: "Juli–Agustus 2025",
    place: "Australia",
    summary: "Bank mengumumkan pemangkasan 45 posisi layanan pelanggan karena bot suara AI, lalu menarik keputusan itu dan meminta maaf.",
    facts: [
      "Bank menyatakan bot suara mengurangi 2.000 panggilan per minggu. Serikat pekerja membantahnya dan menyebut volume justru naik, sampai pegawai diminta lembur.",
      "Pada Agustus 2025 bank membatalkan pemangkasan. Bank mengakui penilaian awalnya belum mempertimbangkan seluruh kebutuhan bisnis.",
    ],
    lessons: [
      "Hasil uji coba AI perlu diukur beberapa bulan, dengan data yang disepakati bersama unit pengguna, sebelum mengubah jumlah pegawai.",
      "Penurunan panggilan tidak sama dengan masalah nasabah yang selesai. Ukur juga panggilan ulang dan keluhan.",
      "Pegawai yang dilibatkan sejak awal dapat memberi tahu lebih cepat ketika angka di laporan tidak sesuai kenyataan.",
    ],
    questions: [
      "Ukuran apa yang harus stabil sebelum bank mengurangi tim karena AI?",
      "Siapa yang menandatangani klaim manfaat AI, dan siapa yang memeriksanya?",
    ],
    programCodes: ["DTC-03", "DTC-12", "DTC-14", "DTC-15", "DTC-16", "CSD-16", "CSD-18", "CXS-17", "CXS-18", "LHP-21", "LHP-23", "LHP-25", "LHP-26", "OPX-20"],
    sources: [
      { label: "ITPro", url: "https://www.itpro.com/business/business-strategy/australias-biggest-bank-cut-staff-for-ai-then-it-backtracked-and-its-one-of-many-scrapping-plans-for-automated-customer-support-teams" },
      { label: "HRD Australia", url: "https://www.hcamag.com/au/specialisation/hr-technology/cba-reverses-ai-triggered-employee-layoffs/546887" },
      { label: "Finextra", url: "https://finextra.com/newsarticle/46482/commbank-reverses-plan-to-replace-call-centre-staff-with-ai" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "qris-antarnegara",
    title: "QRIS Antarnegara di enam negara mitra",
    theme: "teknologi",
    period: "2022–2026",
    place: "Indonesia dan Asia",
    summary: "Pembayaran QR lintas negara tumbuh cepat, dan sebagian besar nilainya mengalir ke pelaku usaha di Indonesia.",
    facts: [
      "QRIS Antarnegara sudah terhubung dengan Thailand, Malaysia, Singapura, Jepang, Korea Selatan, dan Tiongkok. Sampai Juli 2026 tercatat 25,67 juta transaksi senilai Rp7,63 triliun.",
      "Transaksi pengguna negara mitra di Indonesia sekitar Rp5,90 triliun. Dari 45,46 juta pedagang QRIS, 96,69% adalah UMKM.",
    ],
    lessons: [
      "Bank dapat menawarkan QRIS bersama tabungan usaha, pencatatan, dan kredit, bukan hanya stiker kode.",
      "Data transaksi pedagang membuka jalan untuk menilai usaha mikro yang tidak punya laporan keuangan.",
      "Daerah wisata adalah tempat pertama untuk menguji penawaran lintas negara.",
    ],
    questions: [
      "Pedagang mana di wilayah Anda yang paling banyak melayani wisatawan dari enam negara itu?",
      "Bagaimana bank memperoleh pendapatan bila biaya transaksi kecil dibebaskan?",
    ],
    programCodes: ["SBG-T04", "SBG-T05", "SBG-T12", "OPX-05", "OPX-07", "OPX-23", "RDG-15", "RDG-17", "RDG-18", "CSD-13"],
    sources: [
      { label: "InfoPublik, data hingga Juli 2026", url: "https://infopublik.id/kategori/nasional-ekonomi-bisnis/990275/transaksi-qris-antarnegara-capai-rp763-triliun" },
      { label: "Siaran pers Bank Indonesia", url: "https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2819126.aspx" },
      { label: "Katadata, 24 September 2026", url: "https://katadata.co.id/amp/finansial/keuangan/6ab45ea47d41e/turis-asing-dominasi-transaksi-qris-antarnegara-catat-17-8-juta-transaksi" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "kelompok-usaha-bank-bpd",
    title: "Kelompok Usaha Bank sebagai jalan konsolidasi BPD",
    theme: "strategi",
    period: "2025–2026",
    place: "Indonesia",
    summary: "Sejumlah BPD memenuhi modal inti minimum dengan bergabung ke kelompok usaha, tanpa meleburkan bank.",
    facts: [
      "OJK menyetujui empat Kelompok Usaha Bank yang melibatkan sepuluh BPD, menurut keterangan Januari 2026.",
      "Bank Jatim menjadi induk bagi lima BPD di Nusa Tenggara Barat, Nusa Tenggara Timur, Lampung, Sulawesi Tenggara, dan Banten. Total setoran modalnya Rp400 miliar.",
      "Aset seluruh BPD mencapai Rp1.036,51 triliun pada Maret 2026, sedangkan kreditnya tumbuh 1,59% setahun.",
    ],
    lessons: [
      "Modal hanyalah syarat masuk. Nilai kelompok usaha muncul dari kredit bersama, teknologi bersama, dan pengembangan pegawai.",
      "Bank induk memikul risiko baru, sehingga pengawasan dan pelaporan dari anggota perlu diatur sejak awal.",
      "Pemegang saham daerah perlu memahami apa yang berubah dalam kewenangan dan apa yang tetap.",
    ],
    questions: [
      "Tiga layanan apa yang paling masuk akal untuk dikerjakan bersama pada tahun pertama?",
      "Bagaimana bank induk menilai risiko anggota yang sistem dan datanya berbeda?",
    ],
    programCodes: ["RDG-01", "RDG-08", "RDG-12", "CSD-01", "CSD-02", "CSD-07", "CSD-13", "CSD-16", "TFB-24", "GRC-C01", "GRC-R02", "GRC-R14"],
    sources: [
      { label: "Kontan, 25 Januari 2026", url: "https://keuangan.kontan.co.id/news/10-bpd-bergabung-ojk-setujui-4-grup-kub-ini-daftarnya" },
      { label: "CNBC Indonesia, 5 Agustus 2026", url: "https://www.cnbcindonesia.com/news/20260805165134-4-756856/jadi-induk-kub-bank-jatim--bjtm--siap-jalankan-program-ini/amp" },
      { label: "Bisnis Indonesia, 21 Mei 2026", url: "https://finansial.bisnis.com/read/20260521/90/1975469/bpd-tumbuh-solid-di-tengah-persaingan-ketat-industri-perbankan" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "pemisahan-unit-usaha-syariah",
    title: "Dua jalan memisahkan unit usaha syariah",
    theme: "strategi",
    period: "2023–2026",
    place: "Indonesia",
    summary: "BTN memakai akuisisi bank syariah yang sudah ada, sedangkan CIMB Niaga mendirikan bank baru dan jadwalnya mundur.",
    facts: [
      "POJK 12/2023 mewajibkan pemisahan bila aset unit usaha syariah mencapai Rp50 triliun atau separuh aset induknya.",
      "BTN menempuhnya dengan mengambil alih Bank Victoria Syariah, yang kemudian menjadi Bank Syariah Nasional.",
      "CIMB Niaga memilih mendirikan bank baru dan memperoleh izin prinsip pada Januari 2026. Sampai Oktober 2026 prosesnya belum selesai, padahal targetnya semester pertama. OJK menyebut kesiapan operasional sebagai fokusnya.",
    ],
    lessons: [
      "Membeli bank berizin mempercepat perizinan, tetapi menambah pekerjaan integrasi. Mendirikan bank baru lebih bersih, tetapi lebih lama.",
      "Jadwal pemisahan ditentukan oleh sistem, data nasabah, dan pegawai, bukan hanya oleh persetujuan pemegang saham.",
      "Akad dan persetujuan nasabah perlu dipetakan sebelum portofolio berpindah.",
    ],
    questions: [
      "Jalan mana yang lebih cocok untuk unit syariah BPD, dan apa alasannya?",
      "Lima syarat kesiapan apa yang harus terpenuhi sebelum tanggal pemisahan diumumkan?",
    ],
    programCodes: ["ISB-01", "ISB-05", "ISB-06", "ISB-07", "ISB-08", "ISB-14", "ISB-15", "CSD-05", "CSD-12", "CSD-16", "CSD-17"],
    sources: [
      { label: "Bisnis Indonesia, 10 September 2025", url: "https://finansial.bisnis.com/read/20250910/231/1910097/ojk-ada-satu-bank-bakal-spin-off-unit-usaha-syariah-susul-btn-dan-cimb-niaga" },
      { label: "Bisnis Indonesia, 16 Oktober 2026", url: "https://finansial.bisnis.com/read/20261016/90/2013066/ojk-buka-suara-soal-molornya-spin-off-syariah-cimb-niaga" },
      { label: "Kontan, 16 Oktober 2026", url: "https://keuangan.kontan.co.id/news/spin-off-uus-cimb-niaga-molor-dari-jadwal-begini-penjelasan-ojk" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "superbank-ekosistem",
    title: "Superbank tumbuh lewat ekosistem Grab dan OVO",
    theme: "strategi",
    period: "2025–2026",
    place: "Indonesia",
    summary: "Bank digital ini menawarkan tabungan dan pinjaman di dalam aplikasi yang sudah dipakai calon nasabahnya setiap hari.",
    facts: [
      "Pada semester I 2026 kredit Superbank tumbuh 61% menjadi Rp13,4 triliun. Nasabahnya mencapai tujuh juta, dan 60% adalah pengguna Grab dan OVO.",
      "Pada triwulan III 2026 dana pihak ketiganya Rp17,6 triliun atau naik 79,3% setahun. Produk tabungan di aplikasi OVO menjangkau 3,3 juta pengguna sampai Oktober.",
    ],
    lessons: [
      "Layanan yang muncul saat dibutuhkan mengurangi biaya mendapatkan nasabah. Kemitraan menjadi saluran utama, bukan pelengkap.",
      "Kredit yang tumbuh cepat perlu dibaca bersama umur portofolio, karena tunggakan biasanya terlihat belakangan.",
      "Bank daerah dapat meniru polanya dengan ekosistem yang dekat, misalnya pasar, rumah sakit, atau aplikasi pemerintah daerah.",
    ],
    questions: [
      "Ekosistem apa yang sudah dipakai nasabah Anda setiap hari, dan apa yang dapat ditawarkan di dalamnya?",
      "Apa yang terjadi pada bank bila mitra utamanya mengubah syarat kerja sama?",
    ],
    programCodes: ["SBG-T06", "SBG-T11", "SBG-F05", "SBG-L04", "CSD-07", "CSD-08", "CSD-10", "CSD-13", "DTC-01", "DTC-02", "DTC-04", "DTC-05", "CXS-22"],
    sources: [
      { label: "Fortune Indonesia, semester I 2026", url: "https://www.fortuneidn.com/finance/superbank-kantongi-laba-rp182-6-m-di-paruh-pertama-2026-melonjak-790-00-5mjpg-0xj0by/amp" },
      { label: "Fortune Indonesia, akhir 2026", url: "https://www.fortuneidn.com/finance/superbank-catat-9-juta-nasabah-pada-2026-transaksi-harian-tembus-2-juta-00-ccw2k-b4zk3b/amp" },
    ],
    checkedOn: CHECKED,
  },
  {
    slug: "bca-dana-murah",
    title: "Dana murah BCA yang bertumpu pada transaksi",
    theme: "strategi",
    period: "Semester I 2026",
    place: "Indonesia",
    summary: "Giro dan tabungan menyusun 84,3% dana pihak ketiga BCA, sehingga biaya dananya tetap rendah.",
    facts: [
      "Per Juni 2026, giro dan tabungan BCA tumbuh 10,2% menjadi Rp1.082 triliun dari total dana pihak ketiga Rp1.284 triliun.",
      "Pada periode yang sama kreditnya mencapai Rp1.036 triliun, dengan rasio kredit bermasalah 1,9% dan loan at risk 4,9%.",
    ],
    lessons: [
      "Saldo murah mengikuti kebiasaan transaksi. Pertanyaan yang tepat adalah mengapa nasabah menyimpan uang operasionalnya di bank ini.",
      "Bank yang lebih kecil dapat bersaing pada komunitas dan rantai usaha tertentu, bukan pada jumlah fitur.",
      "Target dana murah sebaiknya diturunkan menjadi target transaksi, misalnya penggajian, pembayaran pemasok, dan penerimaan pedagang.",
    ],
    questions: [
      "Berapa persen nasabah giro Anda yang memakai rekeningnya untuk membayar pemasok?",
      "Berapa kenaikan margin bunga bersih bila porsi dana murah Anda naik lima poin persentase?",
    ],
    programCodes: ["SBG-F01", "SBG-F02", "SBG-F03", "SBG-F04", "SBG-F11", "SBG-T01", "SBG-T02", "TFB-14", "TFB-15", "TFB-21", "TFB-25", "CSD-11"],
    sources: [
      { label: "Bisnis Indonesia, 28 Juli 2026", url: "https://finansial.bisnis.com/read/20260728/90/1991742/bca-bbca-cetak-laba-rp295-triliun-kredit-tembus-rp1000-triliun-semester-i2026" },
      { label: "Kontan, 28 Juli 2026", url: "https://keuangan.kontan.co.id/news/laba-bca-naik-jadi-rp-295-triliun-pada-semester-i-2026" },
    ],
    checkedOn: CHECKED,
  },
];

export const INDUSTRY_CASES_PATH = "/studi-kasus";

export function industryCasesForProgram(code: string): IndustryCase[] {
  return INDUSTRY_CASES.filter(({ programCodes }) => programCodes.includes(code));
}
