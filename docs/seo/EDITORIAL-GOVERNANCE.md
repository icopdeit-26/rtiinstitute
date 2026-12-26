# Tata kelola editorial

Versi publik: `/kebijakan-editorial`.

## Alur
| Tahap | Penanggung jawab | Syarat lanjut |
|---|---|---|
| Draf | Penulis | Sumber primer dicantumkan |
| Tinjauan ahli | Praktisi bidang | Istilah, contoh, dan langkah benar |
| Tinjauan kepatuhan | Kepatuhan atau legal | Wajib bila menafsirkan regulasi |
| Tinjauan SEO | Tim digital | Judul menjawab maksud pencarian, tautan relevan |
| Persetujuan | Penanggung jawab konten | Nama dan tanggal dicatat di PR |
| Publikasi | Engineering | Uji dan audit lulus |
| Peninjauan berkala | Peninjau semula | Paling lambat 180 hari, atau saat regulasi berubah |

## Cara kerja di repositori
1. Draf ditulis di `src/data/insight-drafts.ts` dan dibaca di `/admin/seo`. Draf tidak masuk sitemap maupun halaman publik; ini dijaga uji otomatis.
2. Setelah disetujui, artikel dipindah ke `src/data/insights-2027.ts` dengan nama peninjau sebenarnya dan status `PUBLISHED`.
3. Dashboard menampilkan tanggal tinjauan berikutnya.

## Standar isi
- Jawaban langsung di ringkasan, lalu penjelasan, contoh, rujukan resmi, dan satu ajakan bertindak.
- Nomor regulasi, tanggal berlaku, dan pasal diperiksa di situs penerbitnya pada hari publikasi.
- Contoh rekaan ditandai ilustratif.
- Paling banyak 30 artikel per bulan, dibatasi kapasitas peninjau. Kuota bukan alasan untuk menerbitkan.

## Standar bahasa RTI Institute

- Gunakan Bahasa Indonesia profesional, hangat, dan sederhana. Sapa pembaca dengan "Anda"; gunakan "kami" untuk layanan yang benar-benar disediakan RTI.
- Mulai dari kebutuhan atau manfaat bagi pembaca. Kalimat pendek dan satu gagasan utama per paragraf; pecah daftar panjang.
- Pertahankan nama program, istilah resmi regulasi, akronim teknis, angka, biaya, dan kondisi penawaran. Jelaskan istilah asing jika perlu, bukan mengganti arti teknisnya.
- Gunakan CTA yang mengundang dan spesifik, misalnya "Diskusikan kebutuhan Anda", "Lihat program", atau "Minta proposal". Hindari tekanan, jaminan hasil, urgensi yang tidak terverifikasi, dan klaim tanpa bukti.
- Formulir: beri tahu apa yang perlu diisi, mengapa diperlukan, dan langkah setelah dikirim. Jangan menyalahkan pengguna saat terjadi kesalahan.
- Jangan mengubah URL, canonical, tautan rujukan, persetujuan PDP, atau data program hanya demi gaya bahasa.
- Periksa teks dari CMS/database, silabus, artikel yang sudah terbit, dan dokumen unduhan secara terpisah. Untuk perubahan data produksi, lakukan tinjauan pemilik konten, pencadangan, dan persetujuan sebelum publikasi.
- Tinjau judul, ringkasan, CTA, pesan formulir, dan keterbacaan di desktop, tablet, serta ponsel; jalankan pemeriksaan CI dan verifikasi setelah deploy.

## Belum terpenuhi
- Dua belas artikel terbit masih atas nama "Tim Kurikulum RTI Institute". Tetapkan peninjau bernama yang mengizinkan namanya tampil.
- Sebagian artikel hanya merujuk katalog RTI. Tambahkan sumber resmi pada pembaruan berikutnya.
