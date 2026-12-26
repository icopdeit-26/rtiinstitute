# Penerimaan produksi

Status: **belum di-deploy.** PR menunggu persetujuan kedua yang diwajibkan perlindungan `main`.

| Kriteria | Target | Sebelum deploy | Setelah deploy |
|---|---|---|---|
| Skor terverifikasi | 95 | 82,5 | |
| Cakupan verifikasi | 100% | 84,2% | |
| Lighthouse SEO halaman prioritas | 95 | 100 | |
| Mobile performance | 90 | 98-100 | |
| Accessibility | 95 | 100 | |
| Metadata halaman prioritas | 100% | 100% | |
| Canonical dan sitemap | 100% | 100% | |
| Kesalahan data terstruktur kritis | 0 | 0 | |
| Tautan internal rusak | 0 | 0 | |
| Masalah pengindeksan tidak disengaja | 0 | 0 | |
| Uji CTA | 100% | Lulus | |
| Uji peristiwa konversi | 100% | Lulus di peramban; penerimaan GA4 NOT VERIFIED | |
| Regresi login dan MFA | 0 | Playwright lulus | |
| Regresi lupa kata sandi dan SMTP | 0 | Uji unit lulus; pengiriman email nyata NOT VERIFIED | |
| Rollback | Siap | ROLLBACK-PLAN.md | |

## Langkah setelah merge
1. Pastikan deployment Hostinger berstatus selesai dan commit-nya sama dengan `main`.
2. Buka `https://www.rtiinstitute.id/program`; alamat harus menjadi `https://rtiinstitute.id/program`.
3. Jalankan workflow "Verify live production".
4. Buka `/sitemap.xml`, `/program/iac-14`, `/layanan/pendampingan-icofr`, dan `/admin/seo`.
5. Kirim satu konsultasi uji, periksa di Prospek, lalu hapus.
6. Uji tiga URL di Rich Results Test dan Schema Markup Validator.
7. Kirim ulang `/sitemap.xml` di Search Console dan Bing.
