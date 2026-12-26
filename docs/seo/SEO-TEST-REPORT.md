# Laporan pengujian SEO

Tanggal 25-26 Desember 2026.

## Perayapan penuh
| | Sebelum | PR #26 | PR #27 |
|---|---:|---:|---:|
| Halaman dapat diindeks | 416 | 416 | 423 |
| P0 | 1 | 0 | 0 |
| P1 | 3 | 0 | 0 |
| P2 | 169 | 3 | 2 |

Sisa P2: `/kontak` dan `/privasi` kurang dari 200 kata.

## Pengujian lain
| Uji | Hasil | Tempat |
|---|---|---|
| Unit dan integrasi | 162 lulus | Lokal; CI menjalankan ulang |
| Playwright (Chromium, Firefox, WebKit) | 32 lulus | CI PR #26 dan #27 |
| Typecheck, lint, build, uji produksi, pemulihan database | Lulus | CI PR #26 dan #27 |
| Pemindaian rahasia, dependensi, analisis statis, permukaan produksi | Lulus | CI PR #26 dan #27 |
| Dari `www` ke landing page, kirim konsultasi, prospek tersimpan | Lulus, HTTP 201 | Peramban lokal |
| Audit terhadap server dengan sitemap mati | Gagal sebagaimana mestinya | Lokal |
| Dashboard admin tanpa sesi | Dialihkan ke login | Lokal |

## Lighthouse mobile, laboratorium (CI PR #26, median tiga kali)
| Halaman | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| Beranda | 99 | 100 | 100 | 100 | 1,4 s | 0 | 150 ms |
| Kontak | 100 | 100 | 100 | 100 | 1,0 s | 0 | 70 ms |
| Pelatihan ICoFR | 100 | 100 | 100 | 100 | 1,0 s | 0 | 60 ms |
| Katalog | 98 | 100 | 100 | 100 | 1,7 s | 0 | 160 ms |
| Program IAC-14 | 98 | 100 | 100 | 100 | 1,5 s | 0 | 150 ms |

Angka di atas berasal dari commit `24be15a`. Pada commit `e672c5a` (PR #27), median kelima halaman 100 di keempat kategori; satu dari tiga pengukuran beranda bernilai 90.

## PageSpeed Insights, produksi sebelum perubahan
| Halaman | Performance | LCP | Data pengguna |
|---|---:|---:|---|
| Beranda | 100 | 1,3 s | Tidak ada |
| Program IAC-14 | 99 | 1,7 s | Tidak ada |

## Kemiripan 318 halaman program
| | Sebelum | Sesudah |
|---|---:|---:|
| Teks yang sama di lebih dari separuh halaman, median | 46% | 35% |
| Teks khas, median | 24% | 31% |
| Kemiripan pasangan tertinggi | 0,65 | 0,57 |

## Review independen
Seorang peninjau terpisah membaca diff kedua PR tanpa ikut menulisnya. Tidak ada temuan kritis atau tinggi; lima sedang dan enam rendah. Sepuluh sudah diperbaiki dan diuji ulang. Satu diperbaiki sebagian: rujukan regulasi IAC-14 di database masih perlu dilengkapi editor. Peninjau tidak memeriksa produksi, isi asli regulasi, maupun login secara langsung.

## Batasan
Lingkungan lokal memakai klien Prisma tanpa mesin native dan paket `xlsx` versi lama karena unduhannya tidak dapat diakses. CI memakai dependensi yang sebenarnya.
