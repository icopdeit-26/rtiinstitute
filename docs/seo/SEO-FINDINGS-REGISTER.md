# Register temuan SEO

P0 Critical, P1 High, P2 Medium, P3 Enhancement. "PR P1" adalah PR dari branch `seo/p1-commercial-authority`.

| Finding ID | URL | Category | Finding | Evidence | Severity | Business Impact | Recommendation | Owner | Status | Retest Result |
|---|---|---|---|---|---|---|---|---|---|---|
| SEO-001 | https://www.rtiinstitute.id/* | Crawlability | www menyajikan salinan penuh situs dengan HTTP 200 | Peramban 25 Des; uji lokal | P0 | Sinyal terbagi ke dua host | 301 ke host kanonis | Engineering | FIXED PR #26 | PASS lokal; produksi menunggu merge |
| SEO-002 | https://www.rtiinstitute.id/api/requests/* | Conversion | Formulir dari www ditolak | HTTP 403 Asal permintaan tidak diizinkan | P0 | Prospek hilang | Selesai oleh SEO-001 | Engineering | FIXED PR #26 | PASS: www ke prospek tersimpan (201) |
| SEO-003 | /insight/program-audit-internal-berbasis-risiko-dan-icofr-bank | Links | CTA menuju academy yang tidak ada | HTTP 404 | P0 | CTA artikel buntu | Perbaiki slug | Content | FIXED PR #26 | PASS LINK-01 |
| SEO-004 | /program/iac-14 dan kode lain | Duplicate | Kode singkat menampilkan halaman yang sama | HTTP 200 | P1 | URL ganda | 308 ke slug | Engineering | FIXED PR #26 | PASS |
| SEO-005 | /flagship/flg-04, /program/grc-r11 | On-page | H1 sama dengan halaman lain | CONT-05 | P1 | Kanibalisasi | Beri pembeda pada H1 | Content | FIXED PR #26 | PASS CONT-05 |
| SEO-006 | /trust-center | Structured data | BreadcrumbList tidak ada | DATA-03 | P1 | Konteks navigasi hilang | Tambahkan | Engineering | FIXED PR #26 | PASS DATA-03 |
| SEO-007 | 318 halaman program | Content | Teks berulang antarhalaman | 46% boilerplate, 24% khas | P1 | Nilai halaman rendah | Isi dari data program | Content | IMPROVED PR P1 | 35% boilerplate, 31% khas; lanjut lewat silabus |
| SEO-008 | Pendampingan ICoFR, SRIA, APU PPT, anti-fraud, treasury, kredit | Keyword | Kata kunci P0 dan P1 tanpa landing page | Peta kata kunci | P1 | Kehilangan permintaan komersial | Enam landing page | Content | FIXED PR P1 | PASS; isi menunggu persetujuan RTI |
| SEO-009 | /request-tema, /hrd-planner | Analytics | generate_lead tidak terkirim | Pembacaan kode | P1 | Konversi kurang tercatat | Kirim setelah HTTP 201 | Engineering | FIXED PR P1 | PASS |
| SEO-010 | Seluruh landing page | Analytics | Path disamarkan menjadi /detail | events.ts | P1 | Konversi per halaman tidak terbaca | Teruskan slug publik | Engineering | FIXED PR P1 | PASS uji unit |
| SEO-011 | rtiinstitute.id | Indexability | Situs tidak muncul di halaman pertama DuckDuckGo untuk nama domainnya; status indeks Google dan Bing belum diketahui | Pencarian 26 Des 2026 | P1 | Trafik organik mungkin sangat rendah | Verifikasi GSC dan Bing, kirim sitemap | Pemilik | BLOCKED | NOT VERIFIED |
| SEO-012 | Produksi | Measurement | GSC, GA4, dan Bing belum terhubung | Variabel Hostinger | P1 | Tidak ada baseline | Isi variabel lingkungan | Pemilik | BLOCKED | NOT VERIFIED |
| SEO-013 | Formulir publik | Conversion | Notifikasi prospek baru belum pasti sampai | Deskripsi PR #23 | P0 | Prospek terlambat ditangani | Selesaikan dan merge PR #23 | Pemilik | OPEN | NOT VERIFIED |
| SEO-014 | 72 halaman | On-page | Judul lebih dari 70 karakter | META-03 | P2 | Judul terpotong | Susun ulang | Engineering | FIXED PR #26 | PASS |
| SEO-015 | 93 halaman | On-page | Deskripsi di luar 70-170 karakter | META-06 | P2 | Cuplikan terpotong | Potong di akhir kalimat | Engineering | FIXED PR #26 | PASS |
| SEO-016 | /harga | Accessibility | Heading melompat H1 ke H3 | CONT-02 | P2 | Struktur kurang jelas | Naikkan heading | Engineering | FIXED PR #26 | PASS |
| SEO-017 | /sitemap.xml | Crawlability | lastmod halaman statis mengikuti perubahan katalog | Kode sitemap | P2 | lastmod tidak dipercaya | Isi hanya bila diketahui | Engineering | FIXED PR #26 | PASS |
| SEO-018 | Program dan flagship | Structured data | Offer tanpa harga ditandai InStock; lokasi umum | structured-data.ts | P2 | Data menyesatkan | Hapus klaim | Engineering | FIXED PR #26 | PASS |
| SEO-019 | 318 halaman program | Structured data | FAQPage dengan pertanyaan yang sama | DATA-04 | P2 | Bobot HTML tanpa manfaat | Lepas FAQPage | Engineering | FIXED PR #26 | PASS |
| SEO-020 | Monitoring produksi | Monitoring | Gagal koneksi dilaporkan sebagai 28 kegagalan SEO | Run 51804369305 | P2 | Alarm palsu | Coba ulang dan catat sebabnya | Engineering | FIXED PR #26 | PASS uji lokal |
| SEO-021 | 22 program | Content | Rujukan regulasi perlu ditinjau | CONTENT-GAP-REGISTER.md | P1 | Risiko kepercayaan | Perbarui lewat admin | Kurikulum | OPEN | NOT VERIFIED |
| SEO-022 | 317 program | Content | Silabus per sesi kosong | Dashboard SEO | P1 | Isi kurang mendalam | Lengkapi bertahap | Kurikulum | OPEN | FAIL |
| SEO-023 | 12 artikel | E-E-A-T | Tidak ada peninjau bernama | insights-2027.ts | P1 | Keahlian tidak terlihat | Tetapkan peninjau berizin | Pemilik | OPEN | FAIL |
| SEO-024 | /kontak, /privasi | Content | Isi kurang dari 200 kata | CONT-04 | P3 | Informasi terbatas | Lengkapi kebijakan privasi bersama DPO | Legal | OPEN | FAIL |
| SEO-025 | 8 segmen | Content | Halaman solusi masih draf | Tabel Segment | P2 | Long-tail per institusi belum tergarap | Tinjau lalu terbitkan di admin | Pemilik | OPEN | FAIL |
