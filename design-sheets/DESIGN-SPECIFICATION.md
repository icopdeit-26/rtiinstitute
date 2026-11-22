# Lembaran Spesifikasi Desain Website (Top-to-Bottom) — RTI Institute

> **Dokumen Blueprint & Spesifikasi UI/UX** untuk seluruh **14 template halaman publik** platform **RTI Institute — Learning Commerce & Strategic Human Capital Development Partner** (`rtiinstitute.id`).  
> Total cakupan terindeks: **366 URL publik** (306 Program, 12 Academy, 15 Flagship, 15 Learning Pathway, 8 Hot Topics 2027, 10 Segmen Industri, dan halaman inti).

---

## Paket Deliverables

| File | Deskripsi |
| :--- | :--- |
| [index.html](./index.html) | **Visual Design Sheet Board Interaktif** — galeri Figma-style seluruh 14 halaman dari atas ke bawah lengkap dengan swatch design system, spesifikasi per section, mode grid/sheet, dan zoom lightbox. |
| [RTI-Institute-Design-Sheets.pdf](./RTI-Institute-Design-Sheets.pdf) | **Dokumen PDF Siap Presentasi / Cetak** (16 halaman A3: Cover & Sitemap, Design System, dan Lembaran Desain Halaman 01–14). |
| [screenshots/](./screenshots/) | **14 Screenshot Full-Page PNG** (`1440px` desktop @1.5x retina, top-to-bottom utuh tanpa terpotong). |
| [page-metrics.json](./page-metrics.json) | Data terukur tiap halaman (judul, heading H1/H2, dimensi piksel, tinggi tiap section). |

---

## 1. Design System & Token Visual

Gaya visual RTI Institute mengusung estetika **Institutional Swiss-Banking Editorial**: terang, berwibawa, terstruktur dengan garis hairline presisi, angka tabular, dan aksen brass gold pada permukaan deep navy.

### 1.1 Palet Warna

| Token CSS | Hex (Light Mode) | Hex (Dark Mode) | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| `--navy` | `#0B1F3A` | `#0B1F3A` | Primary brand, tombol CTA utama, permukaan executive ledger & header flagship |
| `--navy-deep` | `#071528` | `#071528` | Latar `SiteFooter`, teks kontras pada tombol emas |
| `--royal` | `#1B4B8A` | `#1B4B8A` | Link aktif, hover state, fokus aksesibilitas, badge kategori, italic hero highlight |
| `--gold` | `#A8843E` | `#A8843E` | Kicker hairline, garis aksen atas/kiri kartu, highlight kemitraan |
| `--gold-light` | `#D4B474` / `#E2C78E` | `#D4B474` / `#E2C78E` | Angka metrik di permukaan navy, tombol CTA dark/navy, badge eksklusif |
| `--teal` | `#0F766E` | `#0F766E` | WhatsApp CTA, status terverifikasi, indikator penghematan & kepatuhan UU PDP |
| `--surface` | `#F7F9FC` | `#07101D` | Latar kanvas utama halaman |
| `--surface-muted` | `#EEF2F7` | `#0E1B2F` | Latar section sekunder, input field, badge netral, blok info |
| `--card-bg` | `#FFFFFF` | `#102038` | Permukaan kartu `.rti-card`, header sticky, modal & drawer |
| `--text-primary` | `#0B1F3A` | `#F8FAFC` | Heading & teks utama |
| `--text-secondary` | `#475569` | `#94A3B8` | Deskripsi, metadata, label sekunder |
| `--border-subtle` | `rgba(11,31,58,0.11)` | `rgba(255,255,255,0.11)` | Garis pemisah kartu, tabel, dan section |
| `--border-strong` | `rgba(11,31,58,0.18)` | `rgba(255,255,255,0.20)` | Border input, tombol outline, dossier card |

### 1.2 Warna Badge Level Kompetensi

| Level | Warna Latar | Warna Teks | Target Jabatan |
| :--- | :--- | :--- | :--- |
| **BASIC** | `14%` `#0F766E` | `#0F766E` | Officer, MT & Staff Baru |
| **INTERMEDIATE** | `14%` `#1B4B8A` | `#1B4B8A` | RM, Analyst & Supervisor |
| **ADVANCED** | `14%` `#5B439E` | `#5B439E` | Dept Head, AVP & Specialist |
| **EXECUTIVE** | `#0B1F3A` (solid) | `#E2C78E` | BOD, BOC, VP & Div Head |

### 1.3 Tipografi & Grid

- **Editorial Display (`h1`, `h2`, `.font-editorial`)**: `Fraunces` (serif, weight `500 / 600 / 700`, normal & italic, `letter-spacing: -0.02em`).
- **UI & Body (`body`, `h3`–`h6`, tombol, label)**: `Plus Jakarta Sans` (sans-serif, weight `400–800`, OpenType features `cv02, cv03, cv04, cv11`).
- **Kode & Kicker Metadata**: Monospace (`font-mono`, uppercase, `tracking-[0.14em]`, `10px–11px`) dan `.tabular-nums` untuk nominal harga, kredit, dan statistik.
- **Container & Grid**: `max-w-7xl` (`1280px`) dengan padding responsif `px-4 sm:px-6 lg:px-8`; grid utama 12 kolom (`lg:grid-cols-12`) dengan radius kartu `12px` (`--radius-card`), pill `999px`, modal `16px`.
- **Permukaan Khusus**:
  - `.rti-hero-boardroom` + `.rti-arch-grid-light`: kanvas putih-ke-biru tipis + grid arsitektural `72×72px` untuk Hero Beranda.
  - `.rti-page-aura`: subheader gradasi halus (`--card-bg` → `--surface`) untuk seluruh halaman dalam.
  - `.rti-hex-grid`: permukaan Sovereign Deep Navy dengan radial glow emas halus untuk Stats Ledger, Highlight Topic #1, Grafik ROI, dan Final CTA.

---

## 2. Komponen Global (Tampil di Semua 14 Halaman)

1. **Sticky Header (`SiteHeader`, tinggi `70px`)** — `src/components/layout/SiteHeader.tsx`
   - **Kiri**: Emblem logo RTI Institute + Brand lockup (`RTI Institute` / `RISET TEKNOLOGI INDONESIA`).
   - **Tengah**: 8 menu utama — `Program` (membuka **Mega-Menu 780px** berisi 12 Academy grid 3×4 + tautan cepat Flagship, Pathway, Partnership, Request Tema), `Solusi`, `Flagship`, `Harga`, `Request Tema`, `Topik 2027`, `Tentang`, `Kontak` dengan indikator garis bawah aktif `2px`.
   - **Kanan**: Switcher bahasa (`ID`/`EN`), toggle Dark/Light Mode, tombol Keranjang Penawaran (dengan badge jumlah item), tombol `Konsultasi` (WhatsApp), dan CTA primer `Minta Penawaran →`.
2. **Institutional Footer (`SiteFooter`, tinggi `~450px`)** — `src/components/layout/SiteFooter.tsx`
   - Garis aksen gradien emas `2px` di tepi atas pada latar `#071528`.
   - **Grid 12 Kolom**: Brand & Kontak Resmi (4 kol) · Katalog 2027 (2 kol) · Institusi & Tata Kelola (3 kol) · Akses Cepat 2 QR Code SVG — WhatsApp RTI & `rtiinstitute.id` + jam layanan (3 kol).
   - **Bottom Bar**: Hak cipta resmi RTI Institute — Riset Teknologi Indonesia.
3. **Drawer, Modal & Mobile Bar**:
   - `MobileBottomBar`: 5 tab tetap di bawah (`Cari`, `Program`, `Penawaran`, `Chat AI`, `WhatsApp`) khusus `< lg`.
   - `QuoteCartDrawer`: Slide-over kanan (`max-w-md`) kalkulasi penawaran multi-batch, peserta, PPN 11%, dan kirim langsung ke WhatsApp.
   - `CompareDrawer`: Bar mengambang bawah untuk membandingkan hingga 3 program berdampingan dalam modal tabel.
   - `PriceUnlockModal`: Modal verifikasi profil singkat jika mode harga `GATED` aktif (saat ini aktif mode `RANGE` / kisaran terbuka).
   - `PdpConsentBanner`: Kartu persetujuan cookie granular UU No. 27/2022 di sudut kanan bawah (disembunyikan saat capture screenshot agar tampilan halaman bersih).

---

## 3. Peta Ringkas 14 Template Halaman Publik

| No | Halaman | Template Route | URL Sampel | Dimensi (1440px) | Screenshot |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 01 | **Beranda (Homepage)** | `/` | `/` | `1440 × 7829 px` | [01-beranda.png](./screenshots/01-beranda.png) |
| 02 | **Katalog Program Explorer** | `/program` | `/program` | `1440 × 4142 px` | [02-program-explorer.png](./screenshots/02-program-explorer.png) |
| 03 | **Detail Program** | `/program/[codeSlug]` | `/program/dtc-01-digital-banking-fundamentals` | `1440 × 3118 px` | [03-detail-program.png](./screenshots/03-detail-program.png) |
| 04 | **Detail Academy** | `/academy/[slug]` | `/academy/banking-sales-business-growth` | `1440 × 8089 px` | [04-detail-academy.png](./screenshots/04-detail-academy.png) |
| 05 | **Daftar Program Flagship** | `/flagship` | `/flagship` | `1440 × 2532 px` | [05-flagship-index.png](./screenshots/05-flagship-index.png) |
| 06 | **Detail Program Flagship** | `/flagship/[code]` | `/flagship/flg-01-banking-business-growth-accelerator` | `1440 × 2296 px` | [06-detail-flagship.png](./screenshots/06-detail-flagship.png) |
| 07 | **Detail Learning Pathway** | `/pathway/[slug]` | `/pathway/relationship-manager-commercial` | `1440 × 1503 px` | [07-learning-pathway.png](./screenshots/07-learning-pathway.png) |
| 08 | **Solusi per Segmen Industri** | `/solusi/[segmen]` | `/solusi/bank-umum-bpd` | `1440 × 3656 px` | [08-solusi-segmen.png](./screenshots/08-solusi-segmen.png) |
| 09 | **Detail Hot Topic 2027** | `/topik/[slug]` | `/topik/rbb-pojk-17-2026` | `1440 × 2682 px` | [09-hot-topic-2027.png](./screenshots/09-hot-topic-2027.png) |
| 10 | **Harga & Kemitraan Tahunan** | `/harga` | `/harga` | `1440 × 4692 px` | [10-harga-kemitraan.png](./screenshots/10-harga-kemitraan.png) |
| 11 | **Request Tema Pelatihan Kustom** | `/request-tema` | `/request-tema` | `1440 × 2233 px` | [11-request-tema.png](./screenshots/11-request-tema.png) |
| 12 | **Tentang RTI Institute** | `/tentang` | `/tentang` | `1440 × 1772 px` | [12-tentang-kami.png](./screenshots/12-tentang-kami.png) |
| 13 | **Kontak & Konsultasi** | `/kontak` | `/kontak` | `1440 × 1356 px` | [13-kontak-konsultasi.png](./screenshots/13-kontak-konsultasi.png) |
| 14 | **Kebijakan Privasi (UU PDP)** | `/privasi` | `/privasi` | `1440 × 1265 px` | [14-kebijakan-privasi.png](./screenshots/14-kebijakan-privasi.png) |

---

## 4. Lembaran Desain Halaman (Atas ke Bawah)

---

### Halaman 01 — Beranda (Homepage)
- **Route**: `/` · **File**: `src/app/(public)/page.tsx`
- **Dimensi Capture**: `1440 × 7829 px` · **Screenshot**: [01-beranda.png](./screenshots/01-beranda.png)
- **Tujuan**: Gerbang utama Learning Commerce B2B; memandu HRD/L&D menemukan program dalam < 3 klik, membangun otoritas regulasi OJK, dan mengonversi permintaan penawaran.

**Susunan Section (Atas → Bawah):**

| # | Section | Tinggi | Layout & Komponen Utama |
| :-: | :--- | :-: | :--- |
| 0 | **SiteHeader** | `70 px` | Sticky nav bar + Mega-Menu 12 Academy + CTA `Minta Penawaran` |
| 1 | **Hero Carousel + Enterprise Search** (`HeroCarousel`) | `732 px` | Grid 12 kol (7 kiri: 4 slide headline Fraunces italic, dual CTA, 3-kolom Assurance Ledger, kontrol slide & pause · 5 kanan: Boardroom Curriculum Dossier Card dgn foto eksekutif, tabel program klik-langsung & Navy KPI box). Di bawahnya: Search Bar live-autocomplete + 6 Quick Query Chips (`POJK 17/2026 RBB`, `ICOFR`, `CRMS`, `APU PPT`, `CASA`, `AI Banking`). |
| 2 | **Pengumuman Katalog 2027** (`CatalogReleaseNotice`) | `138 px` | Banner formal dengan aksen garis brass vertikal kiri, ikon kalender, teks rilis katalog 2027, dan tombol `Lihat Harga & Kemitraan →`. |
| 3 | **10 Segmen Jasa Keuangan** (`SegmentTilesSection`) | `730 px` | Grid `5×2` (`lg:grid-cols-5`) kartu segmen industri (Bank Umum & BPD, Bank Syariah, BPR/BPRS, Multifinance, Asuransi, Fintech, Koperasi, BUMN, Pemda, Individu) dengan ikon & indikator klik-langsung ke `/solusi/[segmen]`. |
| 4 | **Alur Akuisisi Layanan 4 Langkah** (`AcquisitionFlowSection`) | `633 px` | Split 7/5 kolom: 4 kartu langkah terhubung (`01 Pilih Program/TNA` → `04 Evaluasi & Dampak`) + dual CTA; kanan: foto workshop eksekutif dengan 3 metrik (`25–30 Peserta`, `25 Elemen Silabus`, `L1–L3 Evaluasi`). |
| 5 | **Statistik Faktual Eksekutif** (`FactualStatsSection`) | `185 px` | Banner `.rti-hex-grid` Deep Navy + garis emas atas, 5 kolom berpemisah: `12 Academy`, `306 Program`, `15 Flagship`, `15 Pathway`, `4 Level Kompetensi`. |
| 6 | **Infografis Peta Kompetensi & Distribusi** (`CompetencyVisualSection`) | `539 px` | Grid 2 panel (`6+6` kol): kiri tangga 4 Level Kompetensi (L1–L4 klik-filter); kanan bar chart horizontal 6 Academy dengan portofolio program terbanyak. |
| 7 | **Carousel 12 Academy Spesialis** (`AcademyCarousel`) | `634 px` | Embla carousel horizontal (3 kartu terlihat di desktop), tiap kartu memiliki top accent bar warna academy, badge kode & jumlah program, ringkasan fokus, link `Detail Kurikulum` & `Lihat Program`. |
| 8 | **Carousel 15 Program Flagship** (`FlagshipCarousel`) | `709 px` | Embla carousel dengan header Deep Navy per kartu, LevelBadge, accordion interaktif `Diagnose → Learn → Apply → Review`, kisaran investasi Opsi A/B/C, tombol `+ Penawaran` & detail. |
| 9 | **8 Hot Topics & Agenda Regulasi 2027** (`HotTopicsSection`) | `1132 px` | Grid asimetris 4 kolom: Topik #01 (`POJK 17/2026 RBB`) tampil menonjol `col-span-2` bertema Deep Navy + foto editorial; Topik #02–#08 dalam kartu putih lengkap dengan tag regulasi & jumlah program. |
| 10 | **Tangga Kemitraan 4 Tahap** (`PartnershipLadderSection`) | `561 px` | Grid 4 kolom (`Tahap 01–04`) dengan visual tangga bar meningkat, highlight pada Tahap 02 (`Kontrak Kompetensi Tahunan · Efisiensi 6–21%`), dan tombol `Simulasi Paket Kemitraan`. |
| 11 | **Deliverable Terstandar HRD** (`VerifiedProofSection`) | `678 px` | 3 kartu dokumen specimen verifikasi (`DOC-GRC-01` Risk Control Matrix, `DOC-ALCO-02` Grafik Proyeksi RBB, `DOC-IMP-03` Action Plan 30-60-90 Hari). |
| 12 | **Final CTA & HRD Procurement Desk** (`FinalCtaSection`) | `610 px` | Kartu besar Deep Navy `.rti-hex-grid` (7 kol copy & 3 tombol aksi: `Ajukan Permintaan Penawaran`, `Jadwalkan Konsultasi`, `WhatsApp` · 5 kol kartu SLA Procurement Desk dengan foto). |
| 13 | **SiteFooter** | `~480 px` | Footer institusional 4 kolom + 2 QR Code. |

---

### Halaman 02 — Katalog Program Explorer
- **Route**: `/program` · **File**: `src/app/(public)/program/page.tsx`
- **Dimensi Capture**: `1440 × 4142 px` · **Screenshot**: [02-program-explorer.png](./screenshots/02-program-explorer.png)
- **Tujuan**: Mesin pencari & filter faset cepat untuk menjelajahi seluruh **306 program pelatihan** dan membandingkan atau menambah ke keranjang penawaran.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`) — Menu `Program` aktif dengan garis bawah.
2. **Page Header Aura** (`279 px`) — Breadcrumb (`Beranda > Program Explorer`), pill badge `Katalog 2027 · 306 Program`, H1 `Program Explorer Katalog 2027`, subjudul 3-klik.
3. **Top Search & Sort Control Bar** — Kartu pencarian teks penuh (`q`), tombol `Cari`, counter hasil (`Menampilkan 18 dari 306 program`), dropdown Urutkan (`Relevansi`, `Harga Terendah/Tertinggi`, `Durasi`, `Terbaru 2027`), dan toggle tampilan `Grid / List`.
4. **Main Explorer Split (`lg:grid-cols-12`)**:
   - **Sidebar Filter Faset (`3 kol`)**: Checkbox `Tampilkan Flagship Saja`, Select `Academy (12)`, 4 tombol toggle `Level Kompetensi` (`Basic`, `Intermediate`, `Advanced`, `Executive`), Select `Format Pelatihan`, Select `Segmen Industri`, Select `Regulasi Terkait`, serta catatan disclaimer harga.
   - **Grid Hasil Program (`9 kol`, 3 kolom kartu)**: 18 `ProgramCard` per halaman — masing-masing memuat badge Academy & Level, durasi, kode program, tag `Flagship`/`Early Bird`/`Baru 2027`, judul, tagline, 3 pokok bahasan, deliverable utama, kisaran harga In-House & Publik, tombol `+ Penawaran`, `Bandingkan`, dan bookmark.
5. **Navigasi Paginasi** — Tombol `← Sebelumnya`, indikator `Halaman 1 dari 17`, `Berikutnya →`.
6. **SiteFooter**.

---

### Halaman 03 — Detail Program
- **Route**: `/program/[codeSlug]` · **Sampel**: `/program/dtc-01-digital-banking-fundamentals` · **File**: `src/app/(public)/program/[codeSlug]/page.tsx`
- **Dimensi Capture**: `1440 × 3118 px` · **Screenshot**: [03-detail-program.png](./screenshots/03-detail-program.png)
- **Tujuan**: Menampilkan **25 elemen silabus lengkap** untuk pengadaan HRD/L&D, dilengkapi kalkulator breakeven langsung dan posisi pada Learning Pathway.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`) + JSON-LD `Course` & `BreadcrumbList`.
2. **Program Hero Header (`481 px`, 12 kol)**:
   - **Kiri (`8 kol`)**: Breadcrumb (`Beranda > Program > Sales & Growth > SBG-01`), baris metadata (Kode `SBG-01`, pill warna Academy, `LevelBadge`, durasi jam/hari), H1 judul program, tagline, dan `ProgramDetailActions` (`Minta Penawaran` + `Konsultasi via WhatsApp`).
   - **Kanan (`4 kol`)**: Kartu Ringkasan Investasi — Tier (`Tier B1`), kisaran harga In-House (25–30 peserta), kisaran Kelas Publik (per peserta), diskon multi-batch 5%/8%, format tersedia, dan disclaimer.
3. **Body 25 Elemen Kurikulum (`lg:grid-cols-12`)**:
   - **Kolom Utama (`8 kol`, 3 kartu terstruktur)**:
     - *Kartu 1*: **Latar Belakang, Relevansi Bisnis & Regulasi** (grid 3 box muted: Urgensi, Relevansi Bisnis, Relevansi Regulasi + pill Rujukan Regulasi OJK/PSAK).
     - *Kartu 2*: **Tujuan Pembelajaran, Kompetensi & Pokok Bahasan** (2 kolom: checklist Learning Objectives & daftar bernomor Pokok Bahasan + deretan chip Kompetensi yang Dibangun).
     - *Kartu 3*: **Deliverable Kerja, Learning Outcomes & Metodologi** (2 box beraksen: Deliverable Peserta & Indikator Dampak Bisnis + definition list 2 kolom: Target Peserta, Prasyarat, Metode & Aktivitas, Studi Kasus, Kualifikasi Trainer, Evaluasi & Pilihan Paket).
   - **Right Rail (`4 kol`)**:
     - `BreakevenCalculator` (mode compact, slider 1–45 peserta, perbandingan langsung In-House vs Publik).
     - Kartu **Posisi dalam Learning Pathway** (menyorot posisi program ini dalam urutan tahap karier terkait).
     - Kartu promo **Annual Learning Partnership** (≥ 12 kelas/tahun) bertema Deep Navy dengan aksen teks emas `#E2C78E`.
4. **Program Terkait di Academy yang Sama** — Grid 4 kolom `ProgramCard`.
5. **SiteFooter**.

---

### Halaman 04 — Detail Academy
- **Route**: `/academy/[slug]` · **Sampel**: `/academy/banking-sales-business-growth` · **File**: `src/app/(public)/academy/[slug]/page.tsx`
- **Dimensi Capture**: `1440 × 8089 px` · **Screenshot**: [04-detail-academy.png](./screenshots/04-detail-academy.png)
- **Tujuan**: Halaman pilar untuk masing-masing **12 Academy Spesialis** (menampilkan KPI, standar trainer, filter klaster, dan seluruh daftar program dalam academy tersebut).

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Colored Gradient Academy Hero (`270 px`)** — Gradien dinamis dari `#10243D` ke `academy.colorHex`, breadcrumb putih, pill `ACADEMY #1 · SBG · 44 PROGRAM`, H1 nama academy, dan paragraf fokus utama.
3. **3-Column Pillar Cards** — Grid 3 kartu sejajar: `Mengapa Academy Ini Penting`, `Sasaran & KPI Utama` (bullet list), dan `Standar Trainer & Evaluasi`.
4. **Cluster Quick-Filter Chips** — Deretan pill klaster tematik yang langsung menautkan ke `/program?academy=[CODE]&cluster=[KEY]`.
5. **Daftar Lengkap Program Academy** — Heading jumlah program + grid 3 kolom (`lg:grid-cols-3`) seluruh `ProgramCard` di academy tersebut (contoh SBG memuat 44 program, diurutkan Flagship terlebih dahulu).
6. **SiteFooter**.

---

### Halaman 05 — Daftar Program Flagship
- **Route**: `/flagship` · **File**: `src/app/(public)/flagship/page.tsx`
- **Dimensi Capture**: `1440 × 2532 px` · **Screenshot**: [05-flagship-index.png](./screenshots/05-flagship-index.png)
- **Tujuan**: Katalog terkurasi **15 Program Unggulan 2027** dengan metodologi 4 tahap dan opsi investasi A/B/C.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Page Header Aura (`327 px`)** — Breadcrumb, badge emas `15 Program Flagship 2027`, H1 `Program Unggulan dengan Learning Journey 4 Tahap`, dan ringkasan `Diagnose → Learn → Apply → Review`.
3. **Flagship Cards Grid (`lg:grid-cols-3`, 15 kartu)** — Tiap kartu memiliki header pita warna academy (kode `FLG-01`..`FLG-15` & durasi), `LevelBadge`, nama academy, judul, tagline, footer investasi (`Opsi A/B/C`) + tombol `Detail & Opsi A/B/C →`, diikuti teks disclaimer harga di bawah grid.
4. **SiteFooter**.

---

### Halaman 06 — Detail Program Flagship
- **Route**: `/flagship/[code]` · **Sampel**: `/flagship/flg-01-banking-business-growth-accelerator` · **File**: `src/app/(public)/flagship/[code]/page.tsx`
- **Dimensi Capture**: `1440 × 2296 px` · **Screenshot**: [06-detail-flagship.png](./screenshots/06-detail-flagship.png)
- **Tujuan**: Menjelaskan arsitektur mendalam satu program Flagship dan mengonversi pilihan antara 3 paket investasi (**Opsi A / B / C**).

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Flagship Gradient Hero (`300 px`)** — Gradien `#10243D` ke warna academy, breadcrumb, badge emas kode `FLG-01`, `LevelBadge`, durasi & format, H1 judul, tagline, dan keterangan `Target Peserta`.
3. **Arsitektur Learning Journey 4 Tahap** — Grid 4 kolom (`01 Diagnose`, `02 Learn`, `03 Apply`, `04 Review`) dengan nomor lingkaran Deep Navy-Gold.
4. **Agenda & Deliverable Split (`7 + 5` kol)**:
   - **Kiri (`7 kol`)**: Kartu `Agenda & Struktur Modul` per hari dengan daftar topik.
   - **Kanan (`5 kol`)**: Kartu `Deliverable & Indikator Dampak` (checklist teal, indikator dampak non-jaminan, dan kualifikasi trainer).
5. **Matriks Pilihan Opsi Investasi A / B / C (`lg:grid-cols-3`)**:
   - **Opsi A · Core Flagship** (top bar `#1B4B8A`) — 1 batch in-house 25–30 peserta.
   - **Opsi B · + Implementasi** (top bar & border `#A8843E` + badge `Direkomendasikan`) — Opsi A + pendampingan implementasi unit.
   - **Opsi C · Rollout Multi-Batch** (top bar `#0F766E`) — paket rollout beberapa batch dengan diskon multi-batch otomatis.
   - Tiap kartu memuat kisaran harga + `ProgramDetailActions` (`Minta Penawaran` & `WhatsApp`).
6. **SiteFooter**.

---

### Halaman 07 — Detail Learning Pathway
- **Route**: `/pathway/[slug]` · **Sampel**: `/pathway/relationship-manager-commercial` · **File**: `src/app/(public)/pathway/[slug]/page.tsx`
- **Dimensi Capture**: `1440 × 1503 px` · **Screenshot**: [07-learning-pathway.png](./screenshots/07-learning-pathway.png)
- **Tujuan**: Memvisualisasikan jalur kompetensi bertahap (berbasis jabatan/karier) beserta navigasi lintas seluruh **15 Learning Pathway**.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Pathway Gradient Hero (`236 px`)** — Gradien dinamis warna pathway, breadcrumb, pill `Learning Pathway · Jalur Karier`, H1 nama pathway, dan deskripsi sasaran kompetensi.
3. **Split Content (`8 + 4` kol)**:
   - **Kiri (`8 kol`) — Urutan Program Bertahap**: Daftar vertikal kartu langkah (`Tahap 1` → `Tahap N`) menampilkan badge tahap, `LevelBadge`, kode program, judul, tagline, kisaran investasi in-house, dan link `Detail Program →`.
   - **Kanan (`4 kol`) — Sidebar Direktori 15 Learning Pathway**: Daftar seluruh 15 pathway dengan dot warna dan sorotan aktif untuk perpindahan cepat antar jalur jabatan.
4. **SiteFooter**.

---

### Halaman 08 — Solusi per Segmen Industri
- **Route**: `/solusi/[segmen]` · **Sampel**: `/solusi/bank-umum-bpd` · **File**: `src/app/(public)/solusi/[segmen]/page.tsx`
- **Dimensi Capture**: `1440 × 3656 px` · **Screenshot**: [08-solusi-segmen.png](./screenshots/08-solusi-segmen.png)
- **Tujuan**: Landing page vertikal industri yang menyesuaikan narasi tantangan, rekomendasi paket, program kurasi, dan FAQ bagi masing-masing **10 segmen institusi**.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Segment Hero Aura (`403 px`)** — Breadcrumb, badge `Segmen: Bank Umum & BPD`, H1 headline khusus segmen, ringkasan, serta metadata `Contoh Institusi` & `Fokus Utama`.
3. **Banner Draft (kondisional)** — Muncul hanya untuk segmen berstatus `DRAFT` sebagai info transparansi.
4. **Segment Switcher Tabs** — Baris tab 10 segmen untuk berpindah profil institusi secara instan (tab aktif Deep Navy).
5. **Analisis Kebutuhan & Paket Disarankan (`7 + 5` kol)**:
   - **Kiri (`7 kol`)**: Kartu `Tantangan Khas & Prioritas Kompetensi` (top bar `#1B4B8A` + checklist pain points).
   - **Kanan (`5 kol`)**: Kartu `Paket yang Disarankan` (top bar gradien navy-emas, badge `Rekomendasi HRD`, CTA `Konsultasi Segmen Ini via WhatsApp` & `Lihat Semua Program di Explorer`).
6. **Program Rekomendasi Segmen** — Grid 3 kolom hingga 12 `ProgramCard` terkurasi.
7. **FAQ Segmen** — Kartu daftar pertanyaan & jawaban khusus segmen institusi.
8. **SiteFooter**.

---

### Halaman 09 — Detail Hot Topic 2027
- **Route**: `/topik/[slug]` · **Sampel**: `/topik/rbb-pojk-17-2026` · **File**: `src/app/(public)/topik/[slug]/page.tsx`
- **Dimensi Capture**: `1440 × 2682 px` · **Screenshot**: [09-hot-topic-2027.png](./screenshots/09-hot-topic-2027.png)
- **Tujuan**: Hub tematik & kepatuhan regulasi untuk **8 agenda strategis 2027** (POJK 17/2026 RBB, CRMS, ICOFR, AI Governance, Cyber PTIBU, APU PPT, CASA, Budaya Risiko).

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Topic Hero Aura (`326 px`)** — Breadcrumb, badge Deep Navy `Hot Topic 2027 #1`, H1 judul topik, dan narasi urgensi (`whyNowId`).
3. **Split Content (`8 + 4` kol)**:
   - **Kiri (`8 kol`)**:
     - Grid 2 kartu: `Dampak bagi Institusi` & `Deliverable Utama`.
     - Kartu `Rujukan Regulasi & Standar` (kode peraturan, judul resmi, status berlaku, dan tanggal terakhir diverifikasi).
     - Grid 2 kolom `Program Terkait Topik Ini` (`ProgramCard`).
   - **Kanan (`4 kol`)**: Sidebar indeks navigasi **8 Hot Topics 2027** (`#1`–`#8`) dengan state aktif.
4. **SiteFooter**.

---

### Halaman 10 — Harga & Kemitraan Tahunan
- **Route**: `/harga` · **File**: `src/app/(public)/harga/page.tsx`
- **Dimensi Capture**: `1440 × 4692 px` · **Screenshot**: [10-harga-kemitraan.png](./screenshots/10-harga-kemitraan.png)
- **Tujuan**: Pusat transparansi investasi bagi HRD & Procurement — membantu menghitung titik impas, membandingkan tier, dan memilih paket kemitraan tahunan.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Pricing Hero Aura (`305 px`)** — Breadcrumb, badge teal `Skema Investasi Institusi & Kemitraan`, H1 `Skema Investasi & Kemitraan Tahunan 2027`, dan penjelasan mode estimasi kisaran.
3. **Infografis Panduan Skema & Grafik Efisiensi (`PricingComparisonInfographic`)** — Split 8/4 kol: 3 kartu panduan (`Kelas Publik 1–9`, `In-House 10–30`, `Annual Partnership ≥ 12 kelas`) + kartu Deep Navy grafik batang efisiensi `-6%`, `-10%`, `-15%`, `-21%`.
4. **Kalkulator Breakeven Interaktif (`#kalkulator-breakeven`)** — Dropdown pilih Tier/Durasi, slider jumlah peserta (1–45), kartu perbandingan side-by-side In-House vs Publik dengan badge otomatis `Lebih Hemat` dan info titik impas.
5. **Tabel Tier Harga In-House & Kelas Publik** — Tabel 5 kolom (`Kunci`, `Tier Kompetensi & Durasi`, `Estimasi In-House / Kelas`, `Estimasi Publik / Peserta`, `Learning Credit`) + tag `Basis Wilayah: Jakarta & Sekitarnya`, diikuti **Kartu Ketentuan Wilayah & Estimasi Awal** (2 kolom: Jabodetabek/transportasi-akomodasi & PPN 11%/finalisasi scope).
6. **Grid Format Online, Webinar & Hybrid** — Grid 3 kolom kartu tarif format virtual/hybrid (`ONL-H`, `ONL-F`, `ONL-I`, `HYB-1`, `HYB-2`, `WEB`).
7. **Paket Annual Learning Partnership (`#kemitraan`)** — Grid 3 kolom (6 kartu: Essential 12 Kredit s.d. Strategic 60 Kredit + Customized Corporate Academy > 60 kelas) dengan badge `Hemat X%`, daftar inklusi, dan CTA `Minta Penawaran` / `Diskusikan Proposal Custom`.
8. **Bundel Training + Consulting** — Grid 2 kolom paket pelatihan + pendampingan advisory (RBB, ICOFR, CRMS, AI Governance).
9. **8 Skema Kerja Sama & Cakupan Investasi Standar (`5 + 7` kol)** — Daftar bernomor 8 skema fleksibel + perbandingan `Termasuk` vs `Belum Termasuk` + masa berlaku penawaran (60 hari).
10. **SiteFooter**.

---

### Halaman 11 — Request Tema Pelatihan Kustom
- **Route**: `/request-tema` · **File**: `src/app/(public)/request-tema/page.tsx`
- **Dimensi Capture**: `1440 × 2233 px` · **Screenshot**: [11-request-tema.png](./screenshots/11-request-tema.png)
- **Tujuan**: Formulir akuisisi kebutuhan pelatihan kustom (TNA) di luar 306 judul standar dengan SLA draft silabus < 24 jam kerja.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Hero Header Aura (`399 px`)** — Breadcrumb, kicker garis brass `CUSTOM CURRICULUM & TNA DESK`, H1, subjudul, dan 3 indikator jaminan (`Draft Silabus < 24 Jam Kerja`, `Standar 25 Elemen Kurikulum`, `Kustomisasi Studi Kasus & Regulasi Bank`).
3. **Form & Sidebar Split (`8 + 4` kol)**:
   - **Kiri (`8 kol`) — `CustomTopicRequestForm`**:
     - *Blok 01 Spesifikasi Tema*: Input judul tema + 6 chip inspirasi cepat (klik-isi otomatis), Select Academy & Level, Select Format/Durasi/Jumlah Peserta, Kota Lokasi (dengan catatan dinamis jika di luar Jakarta), Target Jadwal, Textarea Scope & Deliverables, Preferensi Profil Trainer.
     - *Blok 02 Profil PIC & Institusi*: Nama PIC, Jabatan & Divisi, Nama Institusi/Bank, Segmen Institusi (10 opsi), Email Kantor, WhatsApp Aktif, Checkbox persetujuan UU PDP, dan tombol submit `Request Tema & Silabus`.
     - *State Sukses*: Menampilkan kode referensi tiket (`requestCode`), ringkasan, dan tombol kirim langsung ke WhatsApp.
   - **Kanan (`4 kol`) — Aside**:
     - Kartu **Alur Penyusunan Tema Kustom** dengan foto header + 4 langkah bernomor (`01`–`04`).
     - Kartu **Konsultasi Cepat** dengan SLA respons `< 15 menit jam kerja`, tombol `Konsultasi via WhatsApp` & `Lihat Referensi 306 Program →`.
4. **SiteFooter**.

---

### Halaman 12 — Tentang RTI Institute
- **Route**: `/tentang` · **File**: `src/app/(public)/tentang/page.tsx`
- **Dimensi Capture**: `1440 × 1772 px` · **Screenshot**: [12-tentang-kami.png](./screenshots/12-tentang-kami.png)
- **Tujuan**: Membangun kredibilitas institusional, menjelaskan metodologi 4 tahap, tata kelola mutu, dan standar keluaran per kelas.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Editorial About Hero (`438 px`, 7 + 5 kol)** — Breadcrumb, kicker legal name, H1 positioning, tagline, strip 4 metrik (`12 Academy`, `306 Program 2027`, `15 Flagship`, `10 Segmen`) di kiri; foto workshop eksekutif berbingkai di kanan.
3. **Metodologi Pembelajaran 4 Tahap** — Kartu penuh dengan 4 box langkah (`01 Diagnose`, `02 Learn`, `03 Apply`, `04 Review`).
4. **3 Pilar Tata Kelola + Keluaran Kelas & CTA Sidebar (`8 + 4` kol)**:
   - **Kiri (`8 kol`)**: 3 kartu nilai inti (`Transparansi Rate Card`, `Integritas Terverifikasi`, `Kepatuhan UU PDP`) + kartu horizontal berfoto `Keluaran Nyata per Kelas` (Workbook, Template Kertas Kerja & Laporan Evaluasi HRD).
   - **Kanan (`4 kol`)**: Kartu `Mulai Perencanaan SDM 2027` dengan 3 CTA bertumpuk (`Buka 306 Program Explorer`, `Lihat Harga & Paket Tahunan`, `Hubungi Tim RTI Institute`).
5. **SiteFooter**.

---

### Halaman 13 — Kontak & Konsultasi
- **Route**: `/kontak` · **File**: `src/app/(public)/kontak/page.tsx`
- **Dimensi Capture**: `1440 × 1356 px` · **Screenshot**: [13-kontak-konsultasi.png](./screenshots/13-kontak-konsultasi.png)
- **Tujuan**: Menyediakan akses saluran komunikasi resmi tercepat (telepon, WhatsApp, email, alamat, dan QR code) dengan SLA respons transparan.

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Contact Hero Aura (`279 px`)** — Breadcrumb, badge SLA `SLA Respons < 15 Menit Jam Kerja`, H1 `Hubungi Tim Business & Training Consultation`, dan deskripsi layanan.
3. **Saluran Resmi & QR Card (`528 px`, 7 + 5 kol)**:
   - **Kiri (`7 kol`)**: Daftar 5 saluran resmi berikon (Telepon, WhatsApp Resmi, Email Resmi, Jam Operasional, Alamat) + tombol primer `Chat WhatsApp Sekarang` (`#0F766E`).
   - **Kanan (`5 kol`)**: Kartu terpusat `Pindai QR untuk Konsultasi Cepat` dengan 2 QR Code besar (`140×140 px`) untuk WhatsApp Resmi RTI dan katalog `rtiinstitute.id`.
4. **SiteFooter**.

---

### Halaman 14 — Kebijakan Privasi (UU PDP)
- **Route**: `/privasi` · **File**: `src/app/(public)/privasi/page.tsx`
- **Dimensi Capture**: `1440 × 1265 px` · **Screenshot**: [14-kebijakan-privasi.png](./screenshots/14-kebijakan-privasi.png)
- **Tujuan**: Halaman kepatuhan hukum terhadap **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi** dengan struktur bacaan terfokus (`max-w-4xl`).

**Susunan Section (Atas → Bawah):**
1. **SiteHeader** (`70 px`).
2. **Single-Column Legal Document Card (`max-w-4xl`)**:
   - Breadcrumb (`Beranda > Kebijakan Privasi (UU PDP)`).
   - Badge versi kebijakan (`Versi Kebijakan 2027.1 · Kepatuhan UU No. 27 Tahun 2022`) + H1 `Kebijakan Pelindungan Data Pribadi`.
   - 3 Pasal Utama: `1. Tujuan & Dasar Pemrosesan Data`, `2. Hak Subjek Data Pribadi`, `3. Retensi & Keamanan Data` (retensi 730 hari, notifikasi insiden ≤ 3 × 24 jam).
   - Box kontak resmi **Pejabat Pelindungan Data Pribadi (DPO)** dengan tautan email `privacy@rtiinstitute.id`.
3. **SiteFooter**.
