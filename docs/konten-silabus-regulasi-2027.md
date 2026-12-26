# Silabus, regulasi, peninjau, trainer, dan studi kasus

## Menerapkan ke database produksi
Merge ke `main` hanya memperbarui kode. Isi halaman program dibaca dari database, jadi jalankan perintah ini satu kali setelah deployment selesai dan cadangan database tersedia:

```bash
npm run db:content                                  # pratinjau, tidak menulis
npm run db:content -- --execute --only=regulasi     # regulasi untuk 23 program
npm run db:content -- --execute --only=silabus --academy=IAC,GRC   # silabus academy yang sudah ditinjau
npm run db:content -- --execute                     # semuanya
```

Perintah hanya mengisi silabus yang kosong dan teks regulasi yang masih sama dengan versi lama. Program yang sudah disunting editor dilewati dan dilaporkan. Setiap perubahan tercatat di riwayat versi dan audit log. Tidak ada baris yang dihapus, dan perintah aman diulang.

## Silabus
`prisma/data/syllabi-2027.json` memuat 1.911 sesi untuk 317 program. SBG-L13 sudah memiliki silabus sendiri. Judul sesi mengikuti pokok bahasan resmi; durasi, studi kasus, dan keluaran mengikuti katalog. Subtopik dan pembagian jam adalah draf yang perlu dibaca tim kurikulum. Setelah diterapkan, silabus disunting lewat Admin > Perangkat Training.

## Dasar pembaruan regulasi
Diperiksa 26 Desember 2026.

| Program | Perubahan | Dasar |
|---|---|---|
| TFB-11 | Ditambah POJK 19/2024 | Mengubah POJK 42/POJK.03/2015, berlaku 8 November 2024 |
| TFB-12 | Ditambah POJK 20/2024 | Mengubah POJK 50/POJK.03/2017, berlaku 8 November 2024 |
| IAC-14 | Ditambah POJK 15/2024 | Kewajiban pengendalian internal pelaporan keuangan, berlaku 9 Oktober 2024 |
| IAC-15 s.d. IAC-18 | Ditambah POJK 15/2024 dan POJK 17/2023 | Kontrol yang menopang ICoFR |
| IAC-03, 05, 06, 10, 11, 12, 13, 20, 21, 22 | Ditambah POJK 17/2023 | Pasal 83 POJK 17/2023 merujuk ke POJK audit intern |
| GRC-C03 | Ditambah POJK 17/2023 | Pasal 82 POJK 17/2023 merujuk ke POJK fungsi kepatuhan |
| GRC-C04 s.d. GRC-C07 | Teks tetap, tautan regulasi dilengkapi | Teks sudah tepat |
| GRC-C14 | POJK 46/POJK.03/2017 diganti POJK 12/2024 | Investigasi adalah pilar strategi anti fraud |

POJK 1/POJK.03/2019 dan POJK 46/POJK.03/2017 **tidak dicabut** oleh POJK 17/2023. Pasal 142 hanya mencabut POJK 55/POJK.03/2016, dan FAQ OJK nomor 36 dan 40 menyatakan POJK acuan lain tetap berlaku sepanjang tidak bertentangan.

Sumber: [naskah POJK 17/2023](https://jdih.ojk.go.id/Web/ViewPeraturan/PreviewDokumen/5743b55e-7e2b-4246-5379-d624a9d9a877), [FAQ POJK 17/2023](https://jdih.ojk.go.id/Web/ViewPeraturan/PreviewDokumen/a5a0ebe2-c403-9778-9144-de4ba4dea48f), [POJK 15/2024](https://ojk.go.id/id/regulasi/Pages/POJK-15-Tahun-2024-Integritas-Pelaporan-Keuangan-Bank.aspx), [POJK 19/2024](https://peraturan.go.id/filespengundangan/peraturan-ojk-no-19-tahun-2024.pdf), [POJK 20/2024](https://peraturan.go.id/filespengundangan/peraturan-ojk-no-20-tahun-2024.pdf).

## Kasus industri dari sumber publik
`src/data/industry-cases.ts` memuat 17 kasus nyata, sebagian besar dari 2024 sampai 2026, yang tertaut ke 192 program di seluruh academy. Uraian lengkapnya tampil di `/studi-kasus` dan ringkasannya di halaman program terkait. Isinya ada di kode, jadi langsung tampil setelah deployment tanpa menjalankan `db:content`.

- Fakta hanya boleh berasal dari sumber yang ditautkan. Pelajaran dan pertanyaan diskusi adalah analisis RTI dan perlu dibaca peninjau.
- Nama perorangan tidak ditulis. Bank domestik dalam perkara hukum atau insiden disebut secara umum, walaupun artikel sumbernya menyebut nama.
- Tinjau tiap enam bulan, atau lebih cepat bila ada putusan atau aturan baru. Perbarui `checkedOn` hanya setelah sumbernya dibuka kembali.
- Kasus pengadaan iklan di sebuah bank daerah belum dimuat karena masih dalam penyidikan. Kasus pencabutan izin BPR belum dimuat karena tautan sumbernya perlu dilengkapi.

## Menambah peninjau, trainer, dan studi kasus klien
Ketiganya masih kosong karena nama dan izin harus berasal dari RTI. Selama kosong, halaman tampil seperti sebelumnya.

- Peninjau: tambahkan ke `EXPERTS` di `src/data/experts.ts`, lengkap dengan tanggal dan nomor arsip persetujuan.
- Trainer: kelola lewat Admin > Associate Trainer. Lihat [associate-trainer.md](associate-trainer.md).
- Artikel: isi `reviewedBy` dengan slug peninjau, setelah ia benar-benar membaca artikelnya, lalu perbarui `updatedAt`.
- Studi kasus klien: tambahkan ke `CASE_STUDIES` di `src/data/case-studies.ts`. Studi kasus tampil di halaman program terkait.

Uji otomatis menolak entri tanpa persetujuan, peninjau di luar bidangnya, dan kontak pribadi. Simpan surat persetujuan di arsip internal, bukan di repositori publik ini.
