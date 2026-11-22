# RTI Institute — Baseline Audit, Arsitektur SEO & 90-Day Growth Roadmap

**Tanggal Audit:** 22 November 2026  
**Target Domain Produksi:** `https://rtiinstitute.id`  
**Status Lingkungan:** Pengembangan lokal (`localhost`) dengan arsitektur siap produksi  
**Pendekatan:** SEO-First, Conversion-First, HRD-Centric, UU PDP Compliant, Zero Fabricated Claims

---

## 1. Existing Architecture Inventory (P0 Baseline)

| Lapisan | Teknologi & Versi Aktual | Catatan Audit |
|---|---|---|
| Framework | Next.js `16.4.6` (App Router, Turbopack) | Menggunakan `src/proxy.ts` (konvensi middleware Next.js 16) |
| Runtime & UI | React `19.1.0`, Tailwind CSS `4.1.8`, Framer Motion `12.15.0`, Lucide Icons | Responsive, dark/light theme, font `Plus Jakarta Sans` & `Fraunces` |
| Database & ORM | PostgreSQL + Prisma `6.19.3` | 30+ model (Catalog 12 Academy / 306 Program / 15 Flagship / 15 Pathway, Pricing Engine, CRM `Lead`, `PublicLeadSubmission`, `TnaSubmission`, `ConsentRecord`, `AuditLog`, `LeadNotificationOutbox`) |
| Keamanan & Privasi | CSP nonce ketat (`proxy.ts`), TOTP 2FA admin (`otplib`), RBAC 7 role, rate limit DB, UU PDP consent banner + cookie gating | `verify-production.ts` memvalidasi CSP nonce, `no-store`, consent, idempotency, dan outbox relay |
| Testing | Vitest `4.1.12`, ESLint `9.28.0`, TypeScript `5.8.3` | Unit tests + integration catalog consistency tests |

---

## 2. Existing Page & Route Inventory

### Rute Publik Awal (Sebelum P1–P3)
- `/` — Beranda modular (Hero, Segmen, Statistik Katalog, 12 Academy, 15 Flagship, 8 Hot Topics, Kemitraan, Deliverable Terverifikasi, CTA)
- `/program` & `/program/[codeSlug]` — Direktori & detail 306 program
- `/academy/[slug]` — 12 halaman Academy spesialis
- `/flagship` & `/flagship/[code]` — 15 Program Flagship (4-stage learning journey, Opsi A/B/C)
- `/solusi/[segmen]` — Solusi per segmen LJK (Bank Umum, BPD, Syariah, BPR, dll.)
- `/pathway` & `/pathway/[slug]` — Competency Matrix 13 Fungsi × 4 Level & 15 Learning Pathway
- `/harga` — Rate card, Kalkulator Breakeven, 5 Annual Learning Partnership, 9 Bundel Konsultasi
- `/kalender` — Kalender pelatihan 12 bulan 2027
- `/regulasi` & `/topik/[slug]` — Radar Regulasi 2027, 30 acuan OJK/BI, 8 Hot Topics
- `/tna` — Formulir TNA & RFQ 2027 + template Word
- `/request-tema` — Permintaan tema kustom (< 24 jam kerja)
- `/dokumen` — Pusat unduhan paket katalog resmi 2027
- `/tentang`, `/kontak`, `/privasi`

### Rute Admin & API
- Admin: `/admin`, `/admin/katalog`, `/admin/harga`, `/admin/prospek`, `/admin/prospek/[id]`, `/admin/halaman`, `/admin/segmen`, `/admin/perangkat-training`, `/admin/pengaturan`, `/admin/audit`, `/admin/login`
- Public Lead APIs: `/api/requests/tna`, `/api/requests/topic`, `/api/pricing/unlock`, `/api/pricing/calculate`, `/api/consent`, `/api/catalog/programs`, `/api/health`

---

## 3. Gap Analysis (Audit Temuan Awal)

### 3.1 Technical & On-Page SEO Gaps
1. **Duplikasi Title Brand**: 9 halaman sebelumnya menulis `— RTI Institute` padahal `layout.tsx` menerapkan template `%s | RTI Institute`.
2. **Canonical & OpenGraph Belum Lengkap**: `/solusi/[segmen]`, `/topik/[slug]`, dan `/privasi` sebelumnya tanpa canonical; sub-halaman tidak memiliki OG/Twitter card dan tidak ada gambar OpenGraph 1200×630 (krusial untuk share WhatsApp/LinkedIn HRD).
3. **Faceted Crawl Bloat**: `/program?q=...&level=...&page=2` belum memiliki `noindex, follow` sehingga berisiko memboroskan crawl budget.
4. **Structured Data Terbatas**: Hanya `Organization` dasar & `Course` minimal. Belum ada `WebSite SearchAction`, `hasCourseInstance`, `ItemList`, `FAQPage`, `Service`, `Article`, `ContactPage`, `AboutPage`.
5. **Tautan Internal & Footer**: Footer sebelumnya memuat tautan sosial generik (`linkedin.com`, `youtube.com`, `instagram.com`) dan hanya menautkan 4 halaman; tab switcher `/solusi/[segmen]` menautkan segmen `DRAFT` yang berpotensi 404.
6. **Pilar Commercial & Authority Belum Tersedia**: Belum ada halaman khusus `/training-perbankan`, `/in-house-training-perbankan`, `/solusi-hrd-bank`, `/hrd-planner`, `/insight`, `/trainer`, `/terms`, `/manifest.webmanifest`, dan custom `not-found.tsx`.

### 3.2 UX, Conversion & Analytics Gaps
1. Beberapa halaman landing SEO (`/academy/[slug]`, `/topik/[slug]`, `/pathway/[slug]`, `/kalender`, `/regulasi`) berakhir tanpa CTA konversi kontekstual.
2. Belum ada **HRD Training Planner** multi-step yang memetakan kebutuhan → rekomendasi katalog secara interaktif sebelum pengajuan proposal.
3. Belum ada lapisan **Analytics GA4 consent-gated & PII-free** beserta taksonomi event konversi.
4. Dashboard `/admin/prospek` belum menampilkan ringkasan KPI funnel (total leads, stage breakdown, jenis pengajuan, dan atribusi UTM).

### 3.3 Security & Privacy Strengths (Wajib Dipertahankan)
- CSP berbasis nonce per request di `src/proxy.ts` dan header `Cache-Control: private, no-store` untuk rute HTML/API.
- Validasi ketat `RTI_PUBLIC_INDEXING=1` + origin HTTPS untuk mencegah staging terindeks Google.
- Kepatuhan UU PDP No. 27/2022: consent eksplisit sebelum UTM/analytics aktif, idempotency key, outbox relay, dan pencatatan `ConsentRecord`.
- Zero fabricated trust signals (diverifikasi oleh `catalog-consistency.test.ts`).

---

## 4. SEO Keyword Strategy & Priority Scoring Framework

Rumus prioritas: `SEO Priority Score = Weighted Intent (40%) + Business Relevance (30%) + Opportunity (15%) + Content Readiness (15%)`.  
*Catatan: Volume pencarian & tingkat kesulitan wajib divalidasi dengan data aktual Google Search Console & Google Keyword Planner setelah domain produksi terhubung (tidak ada angka volume fiktif).*

| Klaster Intent | Target Kata Kunci Utama | Halaman Target | Prioritas |
|---|---|---|---|
| Commercial Core | training perbankan, pelatihan perbankan, vendor training perbankan, jasa pelatihan karyawan bank | `/training-perbankan`, `/` | P1 (Tertinggi) |
| Commercial In-House | in house training perbankan, corporate training bank, pelatihan custom bank | `/in-house-training-perbankan` | P1 (Tertinggi) |
| HRD & Procurement | solusi HRD bank, training needs analysis bank, annual training plan bank, biaya training perbankan | `/solusi-hrd-bank`, `/hrd-planner`, `/harga`, `/tna` | P1 (Tertinggi) |
| Catalog & Specialized | katalog training perbankan 2027, pelatihan analisis kredit, penilaian agunan, manajemen risiko, audit internal, APU PPT, anti fraud, RCSA, ICAAP, ALCO, cybersecurity, CRMS, ESG | `/program`, `/academy/[slug]`, `/flagship/[code]`, `/program/[codeSlug]` | P1–P2 |
| Segment Specific | pelatihan Bank Umum, BPD, Bank Syariah, BPR, Multifinance | `/solusi/[segmen]` | P2 |
| Informational / Authority | cara menyusun TNA bank, evaluasi Kirkpatrick training bank, memilih vendor training bank, kompetensi credit analyst | `/insight`, `/insight/[slug]`, `/regulasi`, `/pathway` | P3 |

---

## 5. Prioritized Remediation Backlog (P0–P5)

- **P0 (Foundation & Audit)**: Audit baseline, dokumentasi arsitektur, `metadata.ts`, `structured-data.ts`, dynamic OG images, `manifest.ts`, `not-found.tsx`, `robots.ts`, `sitemap.ts`, footer internal linking, dan unit test SEO.
- **P1 (SEO Commercial Pillars)**: Halaman `/training-perbankan`, `/in-house-training-perbankan`, `/solusi-hrd-bank` (10 Solusi HRD), `/terms`, update navigasi & sitemap.
- **P2 (HRD Conversion Engine)**: Aplikasi interaktif multi-step `/hrd-planner` dengan recommendation engine deterministik berbasis katalog 306 program, autosave non-PII, dan integrasi langsung ke `POST /api/requests/tna` + CRM `/admin/prospek`.
- **P3 (Content & Authority Engine)**: `/insight` & `/insight/[slug]` (12 artikel mendalam perbankan + 20 topik editorial backlog + schema `Article`), `/trainer` (standar kualifikasi & permintaan profil trainer terverifikasi tanpa klaim fiktif).
- **P4 (Analytics & CRM Funnel)**: Consent-gated PII-free GA4 event tracker (`view_program`, `download_catalog`, `start_training_planner`, `complete_training_planner`, `submit_request_proposal`, `click_whatsapp`) + peningkatan KPI funnel & atribusi UTM di `/admin` & `/admin/prospek`.
- **P5 (Production Hardening)**: Verifikasi menyeluruh (`typecheck`, `lint`, `vitest`, `next build`), validasi keamanan CSP, dan panduan go-live.

---

## 6. 90-Day Post-Launch SEO Growth Roadmap

### Hari 1–30 — Indexing, Telemetry & Commercial Baseline
1. Aktifkan environment produksi: `NEXT_PUBLIC_SITE_URL="https://rtiinstitute.id"`, `RTI_PUBLIC_INDEXING="1"`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, dan `NEXT_PUBLIC_GA_MEASUREMENT_ID` (opsional, otomatis tunduk pada consent UU PDP).
2. Verifikasi kepemilikan domain di **Google Search Console (GSC)** & **Bing Webmaster Tools**, lalu kirim `https://rtiinstitute.id/sitemap.xml`.
3. Validasi Rich Results (`Course`, `FAQPage`, `Organization`, `WebSite`, `Article`, `BreadcrumbList`) pada 10 URL prioritas.
4. Uji end-to-end funnel lead di produksi: `/hrd-planner`, `/tna`, `/request-tema`, WhatsApp CTA, dan outbox relay ke tim sales.
5. Distribusi katalog 2027 & artikel panduan HRD melalui LinkedIn resmi RTI Institute dengan parameter UTM terstruktur (`utm_source=linkedin&utm_medium=organic`).

### Hari 31–60 — Topical Authority & Conversion Optimization
1. Tinjau laporan **Search Performance GSC** aktual: identifikasi query ber-impresi tinggi dengan CTR rendah untuk menyempurnakan `seoTitle` & `seoDescription` melalui `/admin/katalog`.
2. Terbitkan 8 artikel lanjutan dari backlog 20 topik (melengkapi klaster Credit, Treasury/ALCO, Operational Resilience, dan Leadership) setelah review editorial tim kurikulum.
3. Perkuat internal linking silang antara artikel `/insight/[slug]` dengan program prioritas yang mencatat konversi inquiry tertinggi di `/admin/prospek`.
4. Jalankan kampanye outreach & publikasi riset/kalender 2027 ke asosiasi perbankan, forum HRD/L&D, dan mitra institusi untuk memperoleh backlink editorial berkualitas.

### Hari 61–90 — Revenue Attribution & Scaling
1. Analisis kualitas lead berdasarkan sumber organik vs UTM dan halaman landing di `/admin/prospek` (rasio `NEW → QUALIFIED → QUOTE_SENT → WON`).
2. Optimalkan halaman kategori & segmen dengan trafik tertinggi melalui pembaruan studi kasus, FAQ aktual dari pertanyaan klien, dan penempatan CTA `/hrd-planner`.
3. Audit Core Web Vitals lapangan (CrUX / GSC LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 pada persentil ke-75) dan lakukan tuning gambar/query pada halaman terpadat.
4. Susun laporan kuartalan SEO-to-Pipeline: Organic Clicks → Program Views → Planner/RFQ Submissions → Qualified Leads → Nilai Kontrak.
