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

## Belum terpenuhi
- Dua belas artikel terbit masih atas nama "Tim Kurikulum RTI Institute". Tetapkan peninjau bernama yang mengizinkan namanya tampil.
- Sebagian artikel hanya merujuk katalog RTI. Tambahkan sumber resmi pada pembaruan berikutnya.
