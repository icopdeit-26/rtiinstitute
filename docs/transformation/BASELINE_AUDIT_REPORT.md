# Baseline audit

Kondisi `main` pada `8674626` (25 Desember 2026, pagi), setelah redesign PR #7 aktif di produksi.

| Tingkat | Temuan | Tindak lanjut |
|---|---|---|
| High | Permintaan dengan User-Agent Googlebot dijawab HTTP 403 oleh lapisan CDN; Bingbot dan OAI-SearchBot 200. Uji ini memakai identitas tiruan, sehingga perlakuan terhadap Googlebot asli belum terbukti. | BLOCKED: periksa lewat URL Inspection di Search Console |
| High | `view_program` dan `click_whatsapp` didefinisikan tetapi tidak pernah dikirim | Diperbaiki |
| High | 13 dari 15 halaman strategis belum ada | Diperbaiki |
| Medium | Formulir awal mewajibkan email dan menolak calon pelanggan yang hanya memberi nomor WhatsApp | Diperbaiki |
| Medium | Angka 306 tertulis langsung di halaman publik, database berisi 318 | Diperbaiki |
| Medium | Lima tombol setara pada bagian penutup beranda, tiga pada hero | Diperbaiki |
| Medium | GA4 dan Search Console belum dikonfigurasi | BLOCKED: memerlukan akun pemilik |
| Low | 269 dari 416 judul halaman lebih dari 70 karakter | Diperbaiki pada templat program, flagship, academy, dan topik |
| Low | Beranda mobile sangat panjang (14.356 px pada lebar 390) | Sebagian: 13.719 px |

Arsitektur: Next.js 16, React 19, Prisma 6, PostgreSQL, Node 24, Hostinger Business dengan auto-deploy dari `main`.
