# Associate trainer

Situs ini memegang pendaftaran, profil, dan persetujuan trainer. RTICORE memegang penugasan dan honor. Data mengalir satu arah lewat API, tanpa koneksi langsung antardatabase.

## Alur
1. Praktisi mengisi `/trainer/daftar`. Isiannya mengikuti Formulir B. CV bersifat opsional, hanya PDF, paling besar 3 MB.
2. Staf dengan peran Super Admin atau Training Ops membuka `/admin/trainer`, lalu menyetujui atau menolak dengan alasan.
3. Trainer yang disetujui terkirim ke RTICORE. Pengiriman yang gagal dicoba lagi pada perubahan berikutnya atau lewat tombol Kirim ulang.
4. Profil tampil di `/trainer` hanya bila trainer aktif, memberi izin publikasi, bukti sertifikasinya sudah diperiksa, dan staf memilih Tampilkan di situs. Aturan status dan izin juga dijaga di database.

Mengubah daftar sertifikasi menurunkan profil sampai buktinya diperiksa lagi. Mencatat penarikan izin langsung menurunkan profil.

## Data pribadi
- Persetujuan pemrosesan data dan izin publikasi terpisah. Izin publikasi tidak wajib dan tidak dicentang otomatis.
- RTICORE menerima nama, peran, bidang, cara mengajar, kota, email, dan WhatsApp. CV, pengalaman, dan catatan tidak dikirim.
- Hapus data pribadi mengosongkan profil, kontak, dan CV, lalu meminta RTICORE mengosongkan kontaknya. Catatan penugasan dan honor tetap ada di RTICORE sebagai bukti keuangan.
- `npm run db:retention` juga menghapus data pelamar yang ditolak setelah melewati `RTI_PUBLIC_FORM_RETENTION_DAYS`.
- Audit log hanya mencatat tindakan dan nomor, bukan isi profil.

## Mengaktifkan di produksi
Selama tabelnya belum ada, `/trainer` tetap tampil seperti biasa dan halaman pendaftaran menampilkan pesan bahwa pendaftaran belum dibuka.

1. Buat cadangan database dan pastikan dapat dipulihkan.
2. Jalankan `npm run db:deploy` dengan akun migrasi. Migrasi `20261226000000_associate_trainer` hanya menambah tabel baru.
3. Beri akun runtime izin SELECT, INSERT, UPDATE pada `AssociateTrainer` dan SELECT, INSERT, DELETE pada `TrainerCv`, bila hak bawaannya belum mencakup tabel baru.
4. Muat ulang `/trainer/daftar`. Formulirnya langsung terbuka.

Untuk menyambungkan RTICORE setelah migrasi 0095 di sana diterapkan:

1. Buat token acak: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
2. Isi token yang sama sebagai `RTICORE_TRAINER_SYNC_TOKEN` di situs ini dan `RTI_TRAINER_SYNC_TOKEN` di RTICORE. Jangan menulisnya di repositori atau chat.
3. Isi `RTICORE_TRAINER_SYNC_URL=https://rticore.store/api/erp/trainer-sync` di situs ini, lalu jalankan ulang kedua aplikasi.
4. Buka satu trainer aktif, pilih Kirim ulang, dan pastikan kartu RTICORE berubah menjadi Terkirim.

Mengosongkan salah satu variabel mematikan sambungan tanpa mengubah data.

## Menerima pendaftaran dari trainer.rtiinstitute.id
Form di trainer.rtiinstitute.id meneruskan isian ke `POST /api/requests/trainer` dari servernya. Situs itu tidak menyimpan data trainer.

1. Terapkan migrasi trainer lebih dulu seperti di atas.
2. Buat token acak dengan perintah yang sama, lalu isi nilai yang sama sebagai `RTI_TRAINER_INTAKE_TOKEN` di kedua situs.
3. Isi `RTI_TRAINER_INTAKE_URL=https://rtiinstitute.id/api/requests/trainer` di situs trainer, lalu jalankan ulang keduanya.

Permintaan dari browser di subdomain itu tetap ditolak. Mengosongkan token menutup jalur ini tanpa memengaruhi `/trainer/daftar`.
