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
Detail program publik dapat menampilkan revisi yang sudah disetujui bila setiap bidang masih sama persis dengan baseline katalog. Query tetap hanya membaca program dan academy aktif; perubahan manual admin, harga, durasi, relasi, silabus, serta status tidak disentuh. Basis data admin dan dokumen yang dihasilkan dari data mentah tetap menggunakan nilai tersimpan sampai rekonsiliasi berjalan. Setelah rekonsiliasi, proyeksi menjadi no-op untuk teks yang sudah sesuai; tidak ada pembaruan otomatis ketika pengunjung membuka halaman. Jalankan rekonsiliasi melalui skrip terkontrol untuk menyamakan sumber data, versi konten, dan audit log.
