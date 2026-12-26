# Penilaian kematangan SEO

Dinilai 26 Desember 2026 pada branch `seo/p1-commercial-authority`, sebelum deployment.

- **Skor terverifikasi: 82,5 dari 100.** Dihitung hanya dari kontrol yang sudah diuji.
- **Cakupan verifikasi: 84,2%** (48 dari 57 kontrol).
- **Skor bila kontrol yang belum diuji dianggap gagal: 69,0.**
- **Baseline dengan kontrol yang sama: 48,1.**

Target 95 dengan cakupan 100% belum terpenuhi. Kontrol disusun pada audit ini, jadi skor sebaiknya dibaca sebagai pembanding antarwaktu, bukan peringkat industri.

| Domain | Bobot | PASS | FAIL | NOT VERIFIED | Skor | Cakupan |
|---|---:|---:|---:|---:|---:|---:|
| Technical SEO | 20% | 9 | 0 | 2 | 100 | 82% |
| On-Page SEO | 15% | 7 | 0 | 1 | 100 | 88% |
| Content Quality | 15% | 3 | 3 | 0 | 50 | 100% |
| Topical Authority | 10% | 2 | 2 | 0 | 50 | 100% |
| E-E-A-T | 10% | 3 | 3 | 1 | 50 | 86% |
| Performance dan Mobile UX | 10% | 5 | 0 | 1 | 100 | 83% |
| Conversion Optimization | 10% | 4 | 0 | 2 | 100 | 67% |
| AEO dan GEO | 5% | 3 | 0 | 1 | 100 | 75% |
| Monitoring dan Governance | 5% | 4 | 0 | 1 | 100 | 80% |

Skor domain adalah PASS dibagi PASS dan FAIL. Skor akhir menjumlahkan skor domain menurut bobot.

## Yang menahan skor
1. Silabus, regulasi program, dan halaman utilitas (Content Quality).
2. Pilar dan artikel klaster (Topical Authority).
3. Peninjau bernama, profil trainer, dan studi kasus berizin (E-E-A-T).

Ketiganya memerlukan data dan persetujuan RTI. Bila semuanya selesai dan akses terhubung, seluruh kontrol dapat dinilai.

## Rincian kontrol

### Technical SEO

| Kontrol | Status | Bukti |
|---|---|---|
| robots.txt valid dan tidak menutup situs | PASS | Audit TECH-01; robots.txt produksi dibaca 25 Des 2026 |
| Sitemap hanya berisi URL kanonis, HTTP 200, dapat diindeks | PASS | TECH-02, 423 dari 423 |
| Canonical tunggal dan absolut | PASS | TECH-06, 423 dari 423 |
| HTTP ke HTTPS | PASS | Job production-surface di CI, PR #26 |
| www ke host kanonis | PASS | Uji peramban lokal dan uji unit; belum di produksi |
| Halaman tidak ada mengembalikan 404 | PASS | TECH-07 |
| Tautan internal tidak rusak, tanpa halaman yatim | PASS | LINK-01 dan LINK-03 |
| Varian berparameter terkendali | PASS | TECH-08 |
| JSON-LD valid menurut aturan internal | PASS | DATA-01 sampai DATA-05 |
| Validasi eksternal Schema Markup Validator dan Rich Results Test | NOT VERIFIED | Perlu dijalankan setelah deployment |
| Status pengindeksan di Google | NOT VERIFIED | Search Console belum terhubung |

### On-Page SEO

| Kontrol | Status | Bukti |
|---|---|---|
| Title unik dan tidak terlalu panjang | PASS | META-01 sampai META-03 |
| Meta description unik dan proporsional | PASS | META-04 sampai META-06 |
| Satu H1 unik per halaman | PASS | CONT-01 dan CONT-05 |
| Tingkat heading tidak melompat | PASS | CONT-02 |
| Open Graph dan kartu sosial | PASS | META-07 |
| Teks alternatif gambar | PASS | CONT-03 |
| Satu maksud pencarian ke satu halaman | PASS | KEYWORD-MAPPING.md |
| Volume dan tingkat kesulitan kata kunci | NOT VERIFIED | Perlu Search Console atau Keyword Planner |

### Content Quality

| Kontrol | Status | Bukti |
|---|---|---|
| Halaman program substantif | PASS | 318 halaman, paling sedikit 680 kata |
| Tidak ada pasangan halaman program yang hampir sama | PASS | Kemiripan Jaccard tertinggi 0,57 |
| Halaman komersial untuk kata kunci P0 dan P1 | PASS | 19 landing page |
| Silabus per sesi pada halaman program | FAIL | 1 dari 318 terisi |
| Rujukan regulasi program mutakhir | FAIL | 22 program perlu ditinjau, lihat CONTENT-GAP-REGISTER.md |
| Halaman utilitas memiliki isi memadai | FAIL | /kontak dan /privasi di bawah 200 kata |

### Topical Authority

| Kontrol | Status | Bukti |
|---|---|---|
| Halaman komersial atau academy untuk 12 klaster | PASS | TOPIC-CLUSTER-STRATEGY.md |
| Tautan kontekstual antara program, landing page, dan artikel | PASS | src/lib/seo/related.ts dan uji unit |
| Halaman pilar terbit untuk klaster prioritas | FAIL | Pilar ICoFR masih draf |
| Artikel pendukung untuk setiap klaster | FAIL | AI, SRIA, dan Banking Operations belum ada |

### E-E-A-T

| Kontrol | Status | Bukti |
|---|---|---|
| Identitas legal dan kontak | PASS | /tentang, /kontak, JSON-LD Organization |
| Kebijakan editorial dan koreksi | PASS | /kebijakan-editorial |
| Privasi, syarat, dan kanal pengaduan | PASS | /privasi, /terms, /kebijakan-editorial |
| Nama dan kualifikasi peninjau artikel | FAIL | 12 artikel ditinjau atas nama tim |
| Profil trainer terverifikasi | FAIL | Belum ada profil berizin |
| Portofolio atau studi kasus berizin | FAIL | Belum ada |
| Google Business Profile dan konsistensi NAP | NOT VERIFIED | Perlu akses pemilik |

### Performance dan Mobile UX

| Kontrol | Status | Bukti |
|---|---|---|
| Lighthouse mobile performance minimal 90 | PASS | CI 98-100; PageSpeed produksi 99-100 |
| Accessibility minimal 95 | PASS | 100 pada lima halaman |
| Best Practices dan SEO minimal 95 | PASS | 100 pada lima halaman |
| LCP dan CLS laboratorium | PASS | LCP 1,0-1,7 s; CLS 0 |
| Uji responsif tiga peramban | PASS | 32 uji Playwright |
| Core Web Vitals lapangan termasuk INP | NOT VERIFIED | CrUX: belum ada data |

### Conversion Optimization

| Kontrol | Status | Bukti |
|---|---|---|
| CTA dan formulir konsultasi berfungsi | PASS | Playwright dan alur www ke prospek tersimpan |
| Pesan WhatsApp sesuai halaman | PASS | Playwright |
| Prospek tercatat per landing page | PASS | formSource di database dan dashboard |
| Peristiwa konversi hanya setelah berhasil | PASS | Peristiwa setelah HTTP 201 |
| Data diterima di GA4 | NOT VERIFIED | GA4 belum terhubung |
| Tim menerima notifikasi prospek baru | NOT VERIFIED | PR #23 menyatakan belum ada yang diberi tahu |

### AEO dan GEO

| Kontrol | Status | Bukti |
|---|---|---|
| Jawaban ringkas dan FAQ yang tampil | PASS | DATA-04 |
| Perayap pencarian AI diizinkan | PASS | robots.txt, OAI-SearchBot |
| Versi Markdown dan llms.txt (eksperimen) | PASS | Monitoring produksi |
| Baseline kutipan di mesin AI | NOT VERIFIED | Protokol tersedia, belum dijalankan |

### Monitoring dan Governance

| Kontrol | Status | Bukti |
|---|---|---|
| Gate SEO di setiap PR | PASS | ui-acceptance.yml |
| Pemeriksaan produksi terjadwal | PASS | verify-live-seo.yml |
| Dashboard SEO dengan RBAC | PASS | /admin/seo |
| Dokumentasi dan rencana rollback | PASS | docs/seo |
| Pemantauan Search Console | NOT VERIFIED | Belum terhubung |
