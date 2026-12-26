# Audit baseline SEO

Tanggal 25 Desember 2026. Commit produksi `794b005` (PR #25), deployment Hostinger `01a2abde-c5eb-7d9d-b7ae-f9120a000010`, selesai 06.25 UTC.

## Lingkungan terverifikasi
| Komponen | Hasil |
|---|---|
| Framework dan runtime | Next.js 16.5.2, React 19, Node.js 24 |
| Database | PostgreSQL (Neon) lewat Prisma 6.19.3 |
| Hosting | Hostinger, deploy otomatis dari `main`, CDN aktif, SSL berlaku sampai 22 Februari 2027, HTTPS dipaksa |
| Katalog | 318 program, 12 academy, 15 flagship, 15 learning pathway |
| Perlindungan `main` | PR wajib, satu persetujuan, pemeriksaan `verify`, branch harus mutakhir |

## Metode
1. Perayapan penuh build produksi commit yang sama di server lokal dengan katalog resmi: 477 URL, 416 halaman dapat diindeks. Produksi tidak dirayapi penuh.
2. Pembacaan sampel produksi di peramban dan PageSpeed Insights untuk beranda dan satu halaman program.
3. Pemeriksaan pengaturan Hostinger, log build, dan riwayat monitoring GitHub Actions.
4. Pengukuran kemiripan teks antar 318 halaman program (potongan lima kata).

## Hasil
**Yang sudah baik.** Canonical, metadata unik, Open Graph, 404, proteksi admin, dan tidak ada halaman yatim. PageSpeed produksi mobile: beranda 100/100/100/100, halaman program 99/100/100/100.

**Cacat utama.**
- `www.rtiinstitute.id` menyajikan seluruh situs tanpa pengalihan, dan API formulir menolak pengirimannya dengan 403.
- Satu tautan internal rusak ke academy audit internal.
- Halaman program: median 46% teks sama di seluruh katalog dan hanya 24% yang khas.
- Formulir request tema tidak mengirim peristiwa apa pun, dan HRD Planner tidak mengirim `generate_lead`.
- Analitik menyamarkan semua landing page menjadi `/pelatihan/detail`, sehingga konversi per halaman tidak akan terbaca.

## Belum dapat diverifikasi
| Area | Alasan |
|---|---|
| Search Console, GA4, Bing Webmaster | Variabel lingkungannya belum ada di Hostinger |
| Core Web Vitals lapangan | PageSpeed Insights: No Data |
| Backlink dan volume kata kunci | Memerlukan alat atau akun pemilik |
| Google Business Profile | Memerlukan akses pemilik |
