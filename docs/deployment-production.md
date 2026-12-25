# Operasi produksi RTI Institute

Jalankan rilis Next.js dari direktori utama dengan PostgreSQL. Catat versi Node, commit sumber, hash artefak, hasil CI, serta penanggung jawab database, ingress, dan relay. Gunakan Node.js seri 24 LTS minimal 24.22.3 atau seri 26 minimal 26.13.1 dengan patch keamanan terbaru pada seri yang dipilih. `npm run start` memvalidasi konfigurasi produksi sebelum menerima trafik.

## Build, konfigurasi, dan ingress

1. Jalankan `npm ci --ignore-scripts --engine-strict` dan `npm run db:generate`. Jalankan `npm run security:deps`, `npm run lint`, `npm run typecheck`, `npm test`, dan `npm run build` pada salinan staging dengan PostgreSQL terisolasi. Uji otomatis `npm run test:production` memakai database verifikasi lokal yang dimigrasi dan diisi, dengan `RTI_VERIFY_TEST_DB=1` dan nama database `rti_verify`. Untuk instalasi SheetJS, izinkan akses ke CDN resmi yang tercatat bersama integritas tarball di lockfile.
2. Gunakan `NEXT_PUBLIC_SITE_URL` yang berisi origin HTTPS resmi saat build dan runtime. Arahkan `DATABASE_URL` runtime ke akun PostgreSQL berizin minimum. Untuk database jarak jauh, sertakan satu `sslmode=require` dan satu `sslaccept=strict`, serta siapkan CA server jika diperlukan. Runtime menolak `NODE_TLS_REJECT_UNAUTHORIZED=0`. Sediakan kredensial langsung terpisah untuk migrasi, provisioning, dan operasi data. Simpan rahasia di pengelola rahasia deployment. [Konfigurasi TLS Prisma 6](https://www.prisma.io/docs/orm/v6/overview/databases/postgresql#configuring-an-ssl-connection)
3. Buat kunci 32 byte independen untuk `TOTP_ENCRYPTION_KEY`, `PRICE_ACCESS_SECRET`, `AUTH_RATE_LIMIT_SECRET`, dan `RTI_INGRESS_SHARED_SECRET`. Gunakan representasi hex atau base64url. Hasilkan masing-masing dengan satu pemanggilan terpisah, misalnya `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`, lalu masukkan ke secret manager; runtime menolak boot bila ada dua nilai yang sama. Tetapkan `TOTP_ENCRYPTION_KEY` **sebelum** autentikator didaftarkan: kunci cipher diturunkan dari nilai mentahnya, sehingga penggantian kunci membuat seluruh faktor yang sudah tersimpan tidak dapat didekripsi. Simpan kunci TOTP dalam penyimpanan rahasia terpisah dari cadangan database. Gunakan token worker dan rahasia relay yang terpisah.
4. Tempatkan server di belakang ingress HTTPS. Ganti input klien untuk `RTI_TRUST_IP_HEADER` dan `x-rti-ingress-key` dengan IP klien yang sudah divalidasi dan `RTI_INGRESS_SHARED_SECRET`. Batasi origin dari jaringan publik. Redaksi header ingress, header otorisasi, cookie, dan isi formulir dari log ingress serta tracing. Terapkan batas ukuran dan waktu permintaan yang kompatibel dengan impor Excel dan upload aset. Batasi konkurensi unggahan aset per instans: satu berkas 25 MB tertahan beberapa kali di memori selama penguraian multipart sebelum disimpan sebagai `bytea`. Pastikan CDN menghormati `private, no-store` untuk admin, API, serta HTML yang mengandung nonce CSP.
5. Rute aplikasi seperti `GET /api/health` membutuhkan header ingress yang sah. Pantau rute tersebut melalui HTTPS publik agar Nginx menyisipkan header internal. Gunakan `GET /_rti/ingress-health` dari template Hostinger sebagai pemeriksaan HTTPS Nginx yang independen. Koordinasikan rotasi `RTI_INGRESS_SHARED_SECRET` pada Nginx dan runtime di jendela pemeliharaan, lalu periksa kedua endpoint setelah reload dan restart.
6. Mulai dengan satu instans Node apabila cache Next.js masih lokal. Bila menambah replika, buktikan pengaturan cache terkoordinasi, publikasi CMS terlihat antarreplika, dan hasil uji beban memenuhi target respons. Seluruh rute bersifat dinamis dan setiap respons HTML membawa `private, no-store`, sehingga tidak ada cache halaman di CDN maupun di browser: setiap kunjungan publik menjadi render server dengan kueri database. Ukur kapasitas atas dasar itu, bukan atas asumsi cache tepi, dan skalakan melalui replika serta penyetelan pool koneksi database.
7. Sertakan `storage/catalog-price-documents` bersama artefak aplikasi agar dokumen katalog tersedia melalui rute berizin. Pisahkan `storage/training-kits`, `public/uploads`, database pengembangan, arsip lama, dan berkas `.env` dari paket distribusi. Direktori kerja juga dapat memuat sisa rilis sebelumnya seperti `.rti-production-stage/` dan `.rti-release-backup-*/`; keduanya sudah ada pada `.gitignore`, tetapi pastikan keduanya dikecualikan dari paket, rsync, dan konteks build container.

## Migrasi PostgreSQL

- Untuk database kosong, jalankan `npm run db:deploy` dengan `DATABASE_URL` yang mengarah ke koneksi langsung milik akun migrasi. Setelah meninjau katalog, harga, dan konten awal yang disertakan, jalankan `RTI_APPROVE_INITIAL_CATALOG=1 npm run db:initialize` pada database baru. Proses mengunci tabel dan berhenti jika menemukan data yang sudah tersimpan. Lanjutkan ke provisioning staf.
- Untuk database lama yang disiapkan dengan `db:push`, ambil cadangan konsisten dan restore ke staging. Bandingkan skema restore dengan baseline `20261122000000_baseline`. Jalankan baseline SQL pada database pembanding kosong, lalu gunakan `prisma migrate diff` dengan dua koneksi baca untuk memastikan skema identik. Jika kedua skema identik, tandai migration tersebut dengan `npm exec -- prisma migrate resolve --applied 20261122000000_baseline`, lalu `npm run db:deploy`. Jika ditemukan perbedaan, rekonsiliasi skema dan ulangi uji migrasi pada restore. Terapkan rangkaian terverifikasi pada target setelah penulisan dihentikan.
- Periksa `npm exec -- prisma migrate status`. Bandingkan jumlah program terbit, program detail, harga, jadwal, lead, serta dokumen yang diizinkan terhadap inventaris sebelum rilis. Untuk aset unggahan terdahulu, siapkan salinan penyimpanan privat dengan `RTI_LEGACY_ASSET_ROOT`. Tinjau hasil `npm run db:import:training-assets`, lalu jalankan `npm run db:import:training-assets -- --execute`. Setelah verifikasi akses, bersihkan salinan publik di host lama dan cache yang dikelola operator. Aset yang disimpan di PostgreSQL ikut dalam cadangan.

Runtime membutuhkan koneksi database tanpa hak pembuatan skema, serta izin tabel sesuai operasi aplikasi. Pada tabel `AuditLog`, beri izin SELECT dan INSERT. Beri akses ke riwayat `_prisma_migrations` kepada operator migrasi. Reviu kembali grant dan default privileges setelah setiap migrasi.

## Akun staf dan autentikator

Masukkan `RTI_ADMIN_EMAIL`, `RTI_ADMIN_NAME`, `RTI_ADMIN_ROLE`, dan `RTI_ADMIN_PASSWORD` melalui shell privat atau secret manager. Kata sandi memerlukan minimal 16 karakter dan maksimal 72 byte UTF-8. Tetapkan `TOTP_ENCRYPTION_KEY` dengan nilai runtime. Siapkan `RTI_ADMIN_ENROLLMENT_FILE` sebagai jalur absolut baru dalam direktori privat di luar aplikasi. Pada POSIX gunakan mode direktori 0700. Pada Windows batasi ACL NTFS untuk operator.

Jalankan `npm run db:provision-admin` untuk akun baru. Distribusikan kunci pendaftaran dari berkas tersebut melalui jalur yang disetujui, daftarkan autentikator, dan konfirmasi login MFA. Selama faktor belum aktif, layar login juga menampilkan QR Code dan setup key yang sama setelah kata sandi benar. QR Code berhenti ditampilkan setelah kode pertama terverifikasi. Pemegang kata sandi akun yang belum aktif dapat mendaftarkan faktornya, jadi minta staf menyelesaikan aktivasi segera setelah akun dibuat. Hapus berkas pendaftaran serta variabel kredensial dari sesi operator setelah konfirmasi. Untuk akun aktif yang sudah ada, gunakan `npm run db:provision-admin -- --rotate` dengan peran yang sama setelah verifikasi identitas. Rotasi mengganti kata sandi dan faktor, lalu mencabut sesi akun. Tinjau dan cabut akses ke kredensial bootstrap lama sebelum membuka trafik.

## Notifikasi dan pemantauan

Siapkan endpoint HTTPS relay melalui `RTI_NOTIFICATION_WEBHOOK_URL`, rahasia tanda tangan melalui `RTI_NOTIFICATION_WEBHOOK_SECRET`, dan token terpisah `RTI_NOTIFICATION_WORKER_TOKEN`. Jadwalkan `POST /api/internal/notifications/process` setiap menit melalui ingress dengan `Authorization: Bearer` dari secret manager. Satu pemanggilan memproses hingga 10 pekerjaan. Tinjau kapasitas itu sesuai volume dan target waktu penanganan lead.

Relay menerima objek JSON `reference_code` dan `kind`. Verifikasi `X-RTI-Timestamp` sebagai detik Unix dan `X-RTI-Signature` dalam format `sha256=<hex>` untuk HMAC-SHA256 atas `<timestamp>.<byte JSON mentah>`. Batasi usia tanda tangan dan simpan `Idempotency-Key` bersama pekerjaan relay secara atomik sebelum menjawab sukses. Verifikasi pengajuan sintetis dari formulir hingga kotak masuk, retry setelah kegagalan relay, deduplikasi, dan bounce.

### Email ke tim

Selama WhatsApp belum aktif, setiap TNA, RFQ, konsultasi singkat, dan tema khusus dikirim ke email resmi pada pengaturan kontak CMS memakai konfigurasi `SMTP_*` yang sama dengan reset kata sandi. Email hanya memuat jenis formulir, nomor referensi, dan tautan panel. Email juga mengambil alih bila Meta menolak pesan WhatsApp secara permanen.

### WhatsApp untuk TNA dan RFQ

Isi `RTI_WHATSAPP_ACCESS_TOKEN` (token System User permanen dengan izin `whatsapp_business_messaging`) dan `RTI_WHATSAPP_PHONE_NUMBER_ID` untuk mengaktifkan pesan otomatis. Buat templat kategori Utility bernama `rti_formulir_baru`, bahasa Indonesia, dengan isi berikut, lalu tunggu persetujuan Meta.

> Formulir {{1}} baru masuk di situs RTI Institute dengan nomor referensi {{2}}. Buka panel admin untuk melihat detail dan menindaklanjuti.

Penerima adalah nomor WhatsApp pada pengaturan kontak CMS dan harus berbeda dari nomor pengirim. Pesan hanya memuat jenis formulir dan nomor referensi. Pengiriman berjalan sesudah respons formulir; saat aktif, WhatsApp menggantikan relay untuk TNA dan RFQ. Kegagalan sementara dicoba ulang, dan pekerjaan `DEAD` dapat dijadwalkan ulang dari detail prospek. Penjadwal di atas tetap disarankan untuk percobaan ulang jangka panjang.

Pasang monitor `GET /api/health`. HTTP 200 berarti database merespons, jumlah program publik mencapai ambang `RTI_MIN_PUBLISHED_PROGRAMS`, dan tersedia Super Admin aktif yang sudah mengaktifkan faktor. Monitor penjadwal dan relay secara terpisah. Konfigurasikan alert untuk respons 5xx, 429 login, usia antrean, terminal delivery failures, latensi database, ruang penyimpanan, cadangan gagal, dan checkout aset yang gagal. Ekspor jejak audit minimum ke penyimpanan terbatas dengan retensi sesuai kebijakan RTI.

## Pengelolaan prospek dan persetujuan

Staf dengan izin `crm:manage` membuka `/admin/prospek`, mencari nomor referensi, dan memilih pengajuan. Verifikasi identitas pemohon serta kanal kontak yang dimasukkan sebelum tindak lanjut. Detail pengajuan menampilkan status, formulir, dan catatan versi persetujuan. Perbarui tahapan prospek dari detail. Jadwalkan ulang notifikasi berstatus `DEAD` setelah penyebabnya ditangani dan persetujuan masih berlaku.

Untuk permintaan pencabutan, verifikasi identitas dan catat permintaan melalui proses internal RTI. Gunakan tindakan pencabutan pada detail prospek. Tindakan ini mencatat waktu pencabutan dan menghentikan pekerjaan notifikasi yang masih ada dalam antrean. Koordinasikan penghentian di relay dan sistem lain jika pengiriman sudah dimulai. Peninjauan detail, perubahan tahap, penjadwalan ulang, dan pencabutan tercatat pada audit log.

## Cadangan, pemulihan, dan retensi

Tetapkan target kehilangan data (RPO) dan waktu pemulihan (RTO). Jadwalkan cadangan terenkripsi dan PostgreSQL PITR sesuai target. Simpan cadangan di penyimpanan terpisah dengan akses terbatas. Gunakan konfigurasi PostgreSQL client seperti `PGSERVICE` dan pengelola rahasia untuk menghindari kata sandi dalam argumen perintah. Pastikan versi `pg_dump` kompatibel dengan server.

Contoh untuk koneksi yang diberi alias `rti-backup` dan database pemulihan kosong `rti-restore` pada host terisolasi.

```bash
umask 077
test -n "$BACKUP_PATH" && test ! -e "$BACKUP_PATH" || exit 1
pg_dump --dbname='service=rti-backup' --format=custom --file="$BACKUP_PATH"
pg_restore --list "$BACKUP_PATH"
pg_restore --dbname='service=rti-restore' --single-transaction --exit-on-error --no-owner --no-privileges "$BACKUP_PATH"
```

Terapkan lagi grant akun terbatas setelah restore. Uji pemulihan dengan katalog, akun MFA sintetis, jumlah lead, antrean, izin, serta pembacaan aset internal. Gunakan relay staging. Sebelum membuka trafik ke hasil restore produksi, cabut sesi tersimpan di `AdminSession`, terapkan lagi perubahan izin staf dan rotasi faktor, lalu rekonsiliasi penghapusan data, pencabutan persetujuan, dan notifikasi sejak waktu cadangan. Jika rollback diperlukan, hentikan penulisan dan penjadwal, lalu gunakan versi aplikasi dan snapshot skema yang sudah diuji bersama. Perlakukan cadangan dan hasil restore sebagai data sensitif.

Atur `RTI_PUBLIC_FORM_RETENTION_DAYS` sesuai kebijakan data yang disahkan. Halaman privasi menampilkan nilai retensi tersebut. Preferensi analitik di browser berlaku paling lama 180 hari, atau berakhir lebih cepat jika pengaturan retensi bernilai lebih rendah. Jalankan `npm run db:retention` untuk meninjau hasil, lalu gunakan `npm run db:retention -- --execute` saat sesuai dengan jadwal. Operasi mencakup pengajuan kedaluwarsa pada tahapan `WON`, `LOST`, atau `DELIVERED` tanpa notifikasi yang masih diproses. Tinjau jumlah `awaitingReview` untuk pengajuan lain. Tetapkan kebijakan retensi cadangan dan prosedur rekonsiliasi untuk permintaan hak subjek data.

## Bukti sebelum membuka trafik

Verifikasi artefak yang sama dengan CI pada staging HTTPS. Rekam hasil readiness, login MFA, isolasi peran, publikasi katalog, perhitungan harga, pengajuan consent, pengiriman relay, pembatasan akses aset, restore, dan target beban. Pengindeksan publik dinonaktifkan secara bawaan. Aktifkan `RTI_PUBLIC_INDEXING=1` setelah domain HTTPS, kanal kontak, dan konten resmi RTI disetujui dan mode pemeliharaan dimatikan. Perlu dicatat bahwa `maintenanceMode` pada pengaturan situs hanya menahan pengindeksan; mode itu tidak menyajikan halaman pemeliharaan dan tidak menghentikan trafik, sehingga penghentian layanan terencana dilakukan pada lapis ingress.

Mode visibilitas harga menentukan dokumen mana yang dapat diunduh publik. Bila pengaturan `pricing` belum tersimpan, produksi memakai `REQUEST_ONLY`. Pengunjung menghubungi tim RTI untuk keenam dokumen investasi, lalu tim menyalurkan dokumen melalui kanal yang disetujui. Mode `GATED` memberi akses otomatis setelah formulir dan persetujuan dikirim. Gunakan `REQUEST_ONLY` untuk materi yang memerlukan pemeriksaan identitas atau persetujuan staf. Tetapkan `visibilityMode` secara eksplisit sebelum membuka trafik. Setelah pengujian lulus, catat persetujuan go-live serta jalur eskalasi operator.
