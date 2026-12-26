# Register data terstruktur

| Schema | Halaman | Status | Catatan |
|---|---|---|---|
| Organization, EducationalOrganization | Semua | Aktif | `@id` tetap `https://rtiinstitute.id/#organization` |
| WebSite, SearchAction | Semua | Aktif | Mengarah ke pencarian katalog |
| BreadcrumbList | Semua kecuali beranda | Aktif | |
| Course | Program, flagship | Aktif | Harga hanya bila tampil di halaman |
| CourseInstance | Program, flagship | Aktif sebagian | Tanpa lokasi atau tanggal sampai ada jadwal nyata |
| ItemList, CollectionPage | Katalog, academy, landing page | Aktif | |
| Service | Landing page, harga, in-house | Aktif | |
| Article | Insight | Aktif | Penulis masih organisasi |
| FAQPage | Beranda dan landing page | Aktif | Pertanyaannya khas per halaman; dilepas dari program |
| ContactPage, AboutPage | Kontak, tentang | Aktif | |
| Event | Kelas publik | Menunggu data | Belum ada jadwal |
| Person | Trainer, peninjau | Menunggu data | Memerlukan izin dan kredensial terverifikasi |
| VideoObject | Video | Menunggu data | Belum ada video |
| LocalBusiness | Kantor | Tidak dipakai | Perlu konfirmasi bahwa kantor menerima kunjungan |
| Review, AggregateRating | Tidak ada | Dilarang tanpa ulasan sah | |

## Kelayakan rich result Google
Diperiksa di dokumentasi Google, 25 Desember 2026:
- **FAQ:** tidak lagi tampil di Google Search sejak 7 Mei 2026. Markup dipertahankan hanya di halaman yang pertanyaannya khas.
- **Course list:** tersedia dalam bahasa Inggris. Halaman berbahasa Indonesia tidak diharapkan memperoleh tampilan ini.
- Markup khusus dan `llms.txt` tidak diperlukan untuk AI Overviews maupun AI Mode.

Sumber: https://developers.google.com/search/docs/appearance/structured-data/faqpage, https://developers.google.com/search/docs/appearance/structured-data/course, https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

## Validasi
Aturan DATA-01 sampai DATA-05 lulus di 423 halaman. Schema Markup Validator dan Rich Results Test: NOT VERIFIED, dijalankan setelah deployment.
