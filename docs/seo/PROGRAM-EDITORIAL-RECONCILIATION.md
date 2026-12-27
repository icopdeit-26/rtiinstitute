# Revisi bahasa katalog program 2027
## Cakupan
318 program aktif: tujuan pembelajaran, hasil belajar yang sebelumnya mengulang templat, sebagian prasyarat, aktivitas, evaluasi, dan kualifikasi trainer. Sumber per kode adalah katalog resmi dalam repositori; tidak ada perubahan fakta, harga, durasi, judul, kode, relasi, rujukan regulasi, pokok bahasan, deliverable, maupun silabus teknis. Versi revisi disimpan terpisah agar teks baseline tetap tersedia untuk rekonsiliasi. 
## Publikasi
1. Tinjau proposal per kode dalam `prisma/data/program-editorial-2027.json` bersama pemilik konten.
2. Jalankan seluruh pengujian CI. Pastikan database uji bukan produksi.
3. Buat backup/branch produksi yang terverifikasi terlebih dahulu; uji pada branch terisolasi. Setelah persetujuan pemilik konten, jalankan `npm run db:editorial` untuk pratinjau. Pratinjau tidak menulis data.
4. Jalankan canary setelah backup dikonfirmasi: `npm run db:editorial -- --code=SBG-F01 --execute --backup-confirmed`. Verifikasi tampilan detail dan perubahan versi/audit.
5. Lanjutkan per academy dengan parameter `--academy=SBG`, atau kode tertentu. Kolom yang sudah disunting editor dilewati. Program tidak terbit tidak disentuh. Eksekusi aman diulang.
6. Setelah penerapan, jalankan pratinjau lagi, periksa jumlah program aktif (318), jumlah silabus, harga, serta halaman detail. Pemulihan menggunakan versi konten dan backup yang dibuat sebelum eksekusi.
   
Tidak menjalankan seed produksi untuk menerapkan revisi. Seed hanya digunakan untuk inisialisasi lingkungan baru atau workflow yang telah disetujui.

## Penayangan sementara tanpa penulisan database
Detail program publik dapat menampilkan revisi yang sudah disetujui bila setiap bidang masih sama persis dengan baseline katalog. Query tetap hanya membaca program dan academy aktif; perubahan manual admin, harga, durasi, relasi, silabus, serta status tidak disentuh. Basis data admin dan dokumen yang dihasilkan dari data mentah tetap menggunakan nilai tersimpan sampai rekonsiliasi berjalan. Setelah rekonsiliasi produksi 27 Desember 2026, proyeksi menjadi no-op untuk teks yang sudah sesuai; tidak ada pembaruan otomatis ketika pengunjung membuka halaman. Jalankan rekonsiliasi melalui skrip terkontrol untuk menyamakan sumber data, versi konten, dan audit log.

## Status penerapan produksi — 27 Desember 2026

Rekonsiliasi sumber data selesai dan telah diverifikasi:

- 318 dari 318 program aktif cocok dengan nilai editorial yang disetujui; 1.864 bidang berubah.
- 318 versi konten dan 318 catatan audit terkait tercatat, tanpa duplikasi.
- Backup sebelum perubahan diverifikasi; penerapan canary dan batch pada branch terisolasi lulus sebelum produksi.
- Penerapan menggunakan SQL transaksional yang ekuivalen dengan skrip rekonsiliasi (CLI tidak tersedia dalam sesi tersebut), dengan guard nilai baseline/waktu perubahan, penguncian alokasi versi, serta pembandingan digest bidang yang dilindungi.
- Pemeriksaan ulang produksi menunjukkan nol perubahan bidang terlindungi: harga, durasi, identitas, relasi, silabus teknis, regulasi dan status publikasi.
- Tidak menjalankan seed produksi. Untuk perubahan baru, gunakan alur pratinjau, persetujuan, backup, dan rekonsiliasi sesuai prosedur di atas.

## Dokumen edisi 21 November 2026 — revisi editorial

Dokumen pendukung edisi November memuat 306 program; daftar daring memuat 318. Katalog PDF utama Edisi Umum Desember kini memuat 318 program. Jangan mencampur kedua edisi tanpa proses persetujuan dan rekonsiliasi bisnis. Revisi ini tidak menambah atau mengurangi program cetak dan tidak mengubah fakta komersial, jadwal, atau regulasi.

| Berkas | Perubahan dan pemeriksaan |
|---|---|
| 02 Katalog Editable (Word) | 418 perubahan teks (termasuk label hasil kerja per program dan ajakan konsultasi berulang); struktur 371 tabel tetap; 165 halaman hasil render, diperiksa pada pratinjau semua halaman dan pemeriksaan batas teks. Daftar isi tetap berupa field Word yang dapat diperbarui. |
| 04 Master Program (Excel) | 306 program, 1.836 bidang editorial + dua judul kolom dan satu penjelasan edisi. Seluruh 781 rumus identik; sheet, style, formula, angka, dan entri paket selain dua worksheet yang disunting tetap sama. |
| 12 TNA dan 13 RFQ (Word) | 7 dan 14 penggantian teks; struktur formulir dipertahankan, render tiga halaman per formulir diperiksa. |
| 03, 05, 06, 07, 08, 11 (PDF) | Penyuntingan terbatas pada judul/pengantar halaman pertama, dengan 16 baris penggantian. Halaman lain (42 halaman) teks dan raster sama; area revisi diperiksa secara visual. |
| 01 Katalog PDF utama | File Edisi Umum Desember 2026 dari pemilik konten menggantikan PDF lama melalui PR terpisah, tanpa penyuntingan byte. 48 halaman, 3.612.599 byte; 318 kode program dan 318 tautan unik detail program identik dengan kode/slug master katalog. URL lama dan pengendalian akses harga dipertahankan. |
| Template Import Katalog (Excel) | 9 keterangan pada Panduan Pengisian disederhanakan; kolom keterangan diperlebar. Tiga worksheet yang dibaca importer (Master Program, Pricing Matrix, Flagship) identik biner, termasuk header, contoh data, harga dan kode. Tidak menjalankan impor. |
| Design Sheets (PDF) | Dokumen desain, bukan katalog pemasaran. Belum disunting. |

Pembaruan dokumen pendukung merupakan tahap editorial awal; narasi teknis seluruh halaman dan penyelarasan workbook/Word ke edisi 318 program masih merupakan tindak lanjut. Perubahan menjadi publik hanya setelah PR lulus pemeriksaan, digabung, dan deployment terverifikasi.

## Pengukuran dan tindak lanjut

- Verifikasi unduhan publik dan unduhan yang memerlukan akses sesuai perilaku semula; jangan memperlonggar izin.
- Katalog PDF Edisi Umum Desember 2026 yang diberikan pemilik konten sudah mencakup 318 kode program; verifikasi rilis unduhan. Selaraskan dokumen pendukung 306 program melalui proses terpisah.
- Pantau pembacaan katalog, klik CTA konsultasi/WhatsApp, penyelesaian form RFQ/TNA, dan tingkat konversi sebelum/sesudah (periode pembanding setara). Jangan mengklaim naiknya konversi atau penurunan penolakan membaca sebelum data memadai.
- Pertahankan audit halaman publik, kualitas aksesibilitas, pengujian mobile, dan tata kelola SEO berkala.
