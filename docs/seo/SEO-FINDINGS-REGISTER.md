# Register temuan SEO

P0 Critical, P1 High, P2 Medium, P3 Enhancement. SEO-026 sampai SEO-030 berasal dari review independen 26 Desember 2026.

| Finding ID | URL | Category | Finding | Evidence | Severity | Business Impact | Recommendation | Owner | Status | Retest Result |
|---|---|---|---|---|---|---|---|---|---|---|
| SEO-001 | https://www.rtiinstitute.id/* | Crawlability | www menyajikan salinan penuh situs dengan HTTP 200 | Peramban 25 Des; uji lokal | P0 | Sinyal terbagi ke dua host | 301 ke host kanonis | Engineering | FIXED PR #26 | PASS produksi 26 Des 2026: www berakhir di host kanonis |
| SEO-002 | https://www.rtiinstitute.id/api/requests/* | Conversion | Formulir dari www ditolak | HTTP 403 Asal permintaan tidak diizinkan | P0 | Prospek hilang | Selesai oleh SEO-001 | Engineering | FIXED PR #26 | PASS: www ke prospek tersimpan (201) |
| SEO-003 | /insight/program-audit-internal-berbasis-risiko-dan-icofr-bank | Links | CTA menuju academy yang tidak ada | HTTP 404 | P0 | CTA artikel buntu | Perbaiki slug | Content | FIXED PR #26 | PASS LINK-01 |
| SEO-004 | /program/iac-14 dan kode lain | Duplicate | Kode singkat menampilkan halaman yang sama | HTTP 200 | P1 | URL ganda | 308 ke slug | Engineering | FIXED PR #26 | PASS |
| SEO-005 | /flagship/flg-04, /program/grc-r11 | On-page | H1 sama dengan halaman lain | CONT-05 | P1 | Kanibalisasi | Beri pembeda pada H1 | Content | FIXED PR #26 | PASS CONT-05 |
| SEO-006 | /trust-center | Structured data | BreadcrumbList tidak ada | DATA-03 | P1 | Konteks navigasi hilang | Tambahkan | Engineering | FIXED PR #26 | PASS DATA-03 |
| SEO-007 | 318 halaman program | Content | Teks berulang antarhalaman | 46% boilerplate, 24% khas | P1 | Nilai halaman rendah | Isi dari data program | Content | IMPROVED PR #27 | 35% boilerplate, 31% khas; lanjut lewat silabus |
| SEO-008 | Pendampingan ICoFR, SRIA, APU PPT, anti-fraud, treasury, kredit | Keyword | Kata kunci P0 dan P1 tanpa landing page | Peta kata kunci | P1 | Kehilangan permintaan komersial | Enam landing page | Content | FIXED PR #27 | PASS; isi menunggu persetujuan RTI |
| SEO-009 | /request-tema, /hrd-planner | Analytics | generate_lead tidak terkirim | Pembacaan kode | P1 | Konversi kurang tercatat | Kirim setelah HTTP 201 | Engineering | FIXED PR #27 | PASS |
| SEO-010 | Seluruh landing page | Analytics | Path disamarkan menjadi /detail | events.ts | P1 | Konversi per halaman tidak terbaca | Teruskan slug publik | Engineering | FIXED PR #27 | PASS uji unit |
| SEO-011 | rtiinstitute.id | Indexability | Situs tidak muncul di halaman pertama DuckDuckGo untuk nama domainnya; status indeks Google dan Bing belum diketahui | Pencarian 26 Des 2026 | P1 | Trafik organik mungkin sangat rendah | Verifikasi GSC dan Bing, kirim sitemap | Pemilik | IN PROGRESS | Search Console 26 Des: sitemap Success, 403 halaman ditemukan, terakhir dibaca 17 Des. Bing: tidak ada hasil untuk site:rtiinstitute.id pada 25 Des |
| SEO-012 | Produksi | Measurement | GSC, GA4, dan Bing belum terhubung | Variabel Hostinger | P1 | Tidak ada baseline | Isi variabel lingkungan | Pemilik | IN PROGRESS | Search Console terverifikasi lewat DNS; GA4 dan Bing belum terhubung |
| SEO-013 | Formulir publik | Conversion | Notifikasi prospek baru belum pasti sampai | Deskripsi PR #23 | P0 | Prospek terlambat ditangani | Selesaikan dan merge PR #23 | Pemilik | OPEN | NOT VERIFIED |
| SEO-014 | 72 halaman | On-page | Judul lebih dari 70 karakter | META-03 | P2 | Judul terpotong | Susun ulang | Engineering | FIXED PR #26 | PASS |
| SEO-015 | 93 halaman | On-page | Deskripsi di luar 70-170 karakter | META-06 | P2 | Cuplikan terpotong | Potong di akhir kalimat | Engineering | FIXED PR #26 | PASS |
| SEO-016 | /harga | Accessibility | Heading melompat H1 ke H3 | CONT-02 | P2 | Struktur kurang jelas | Naikkan heading | Engineering | FIXED PR #26 | PASS |
| SEO-017 | /sitemap.xml | Crawlability | lastmod halaman statis mengikuti perubahan katalog | Kode sitemap | P2 | lastmod tidak dipercaya | Isi hanya bila diketahui | Engineering | FIXED PR #26 | PASS |
| SEO-018 | Program dan flagship | Structured data | Offer tanpa harga ditandai InStock; lokasi umum | structured-data.ts | P2 | Data menyesatkan | Hapus klaim | Engineering | FIXED PR #26 | PASS |
| SEO-019 | 318 halaman program | Structured data | FAQPage dengan pertanyaan yang sama | DATA-04 | P2 | Bobot HTML tanpa manfaat | Lepas FAQPage | Engineering | FIXED PR #26 | PASS |
| SEO-020 | Monitoring produksi | Monitoring | Gagal koneksi dilaporkan sebagai 28 kegagalan SEO | Run 51804369305 | P2 | Alarm palsu | Coba ulang dan catat sebabnya | Engineering | FIXED PR #26 | PASS uji lokal |
| SEO-021 | 22 program | Content | Rujukan regulasi perlu ditinjau | CONTENT-GAP-REGISTER.md | P1 | Risiko kepercayaan | Perbarui lewat admin | Kurikulum | OPEN | NOT VERIFIED |
| SEO-022 | 317 program | Content | Silabus per sesi kosong | Dashboard SEO | P1 | Isi kurang mendalam | Lengkapi bertahap | Kurikulum | IN PROGRESS PR #30 | Silabus ada di repositori, tetapi belum tampil di produksi (/program/iac-14 dicek 26 Des). `npm run db:content` belum dijalankan |
| SEO-023 | 12 artikel | E-E-A-T | Tidak ada peninjau bernama | insights-2027.ts | P1 | Keahlian tidak terlihat | Tetapkan peninjau berizin | Pemilik | OPEN | FAIL |
| SEO-024 | /kontak, /privasi | Content | Isi kurang dari 200 kata | CONT-04 | P3 | Informasi terbatas | Lengkapi kebijakan privasi bersama DPO | Legal | OPEN | FAIL |
| SEO-025 | 8 segmen | Content | Halaman solusi masih draf | Tabel Segment | P2 | Long-tail per institusi belum tergarap | Tinjau lalu terbitkan di admin | Pemilik | OPEN | FAIL |
| SEO-026 | scripts/seo/audit.mjs | Monitoring | Audit lulus walau sitemap atau beranda mati | Review independen, server tiruan | P1 | Kerusakan lolos dari CI | Aturan TECH-09 | Engineering | FIXED PR #26 | PASS: audit gagal saat sitemap 500 |
| SEO-027 | /admin/seo | Measurement | RFQ dan TNA baru langsung terhitung terkualifikasi | Review independen | P1 | Laporan konversi terlalu tinggi | Hitung mulai tahap penawaran | Engineering | FIXED PR #27 | PASS di dashboard lokal: tahap Memenuhi kriteria tidak dihitung |
| SEO-028 | /layanan/pendampingan-sria | Content | Risiko disebut sepenuhnya di nasabah | Pasal 20 ayat (5) PADK 14/2026 | P1 | Pernyataan hukum tidak lengkap | Sebutkan tanggung jawab bank atas kelalaian | Content | FIXED PR #27 | PASS; tinjauan ahli masih diperlukan |
| SEO-029 | /program/iac-14 | Content | FAQ menyebut COSO sebagai acuan utama, berbeda dari landing page | Review independen | P1 | Isi saling bertentangan | Ubah kalimat; lengkapi katalog | Kurikulum | IMPROVED PR #27 | Kalimat PASS; data katalog masih OPEN (REG-B) |
| SEO-030 | /kebijakan-editorial | E-E-A-T | Kebijakan berlaku surut tanpa bukti tinjauan | Review independen | P1 | Janji yang tidak terpenuhi | Batasi pada isi setelah kebijakan | Pemilik | FIXED PR #27 | Menunggu persetujuan pemilik |
| SEO-031 | Seluruh halaman | Performance | Ikon situs 298 KB | Ukuran berkas | P2 | Unduhan berlebih | Ikon 192 px, 14 KB, dari PR #28 | Engineering | FIXED PR #27 | PASS |
| SEO-032 | 12 academy, 8 topik | On-page | Judul pencarian berbahasa Inggris | Pembacaan metadata | P2 | Tidak cocok dengan kueri Indonesia | Judul Indonesia, gagasan dari PR #28 | Content | FIXED PR #27 | PASS META-02 dan META-03 |
| SEO-033 | /sitemaps/* | Crawlability | lastmod tetap 24 November setelah judul, FAQ, dan tautan diperbarui di kode | Sitemap produksi 26 Des 2026 | P1 | Mesin pencari menunda perayapan ulang | Pakai tanggal revisi kode bila lebih baru | Engineering | FIXED | PASS uji unit; produksi menunggu merge |
| SEO-034 | Bing dan Copilot | Indexability | Halaman belum ditemukan di Bing | Pencarian site: 25 Des 2026 | P2 | Tidak tampil di Bing dan mesin yang memakai indeksnya | Workflow IndexNow, dijalankan manual | Pemilik | READY | NOT VERIFIED sampai dijalankan |
