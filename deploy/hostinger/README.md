# Rilis RTI Institute pada Hostinger VPS

Template ini mengasumsikan VPS Linux dengan systemd, Nginx yang langsung menerima HTTPS, dan satu instans aplikasi. Pasang Node.js 24 LTS minimal 24.22.3. Sesuaikan jalur absolut Node dalam unit layanan. Jika ada CDN di depan Nginx, konfigurasikan sumber IP tepercaya sesuai jaringan CDN sebelum mengandalkan pembatasan laju per klien.

Template ini membutuhkan kendali atas Nginx, systemd, dan PostgreSQL. Gunakan paket Hostinger VPS untuk topologi tersebut. [Dukungan database Hostinger](https://www.hostinger.com/support/which-databases-and-data-tools-are-supported-at-hostinger/)

## Siapkan staging

1. Transfer arsip secara privat lewat SCP atau SFTP. Verifikasi SHA-256, ekstrak ke direktori rilis di bawah `/srv/rti`, dan gunakan akun layanan `rti`. Jaga direktori aplikasi di luar web root. Sertakan dokumen dalam `storage/catalog-price-documents` untuk diakses melalui rute berizin.
2. Pasang PostgreSQL dan alat `pg_dump` serta `pg_restore`. Buat database dengan encoding UTF8 karena katalog memakai karakter Unicode. Periksa dengan `SHOW server_encoding;`. Jika database berada di VPS yang sama, dengarkan pada loopback dan batasi akses lewat `pg_hba.conf`. Jika database terpisah, gunakan TLS ketat sebagaimana dijelaskan di [runbook produksi](../../docs/deployment-production.md). Pisahkan akun pemilik migrasi dari akun aplikasi.
3. Jalankan `npm ci --ignore-scripts --engine-strict` dan `npm run db:generate` di Linux. Siapkan database staging dan database PostgreSQL sekali pakai bernama `rti_verify`. Pada database yang baru, jalankan `npm run db:deploy` dan inisialisasi katalog yang sudah disetujui. Untuk membawa database lama, ikuti jalur cadangan dan restore di runbook.
4. Jalankan lint, typecheck, audit dependensi, dan uji aplikasi. Uji akseptansi memerlukan build dengan `NEXT_PUBLIC_SITE_URL=https://rti.example.invalid` dan `DATABASE_URL` menuju database `rti_verify` yang dimigrasi dan diinisialisasi. Jalankan `RTI_VERIFY_TEST_DB=1 npm run test:production` pada database tersebut. Build ulang dengan origin staging atau produksi sebelum memasang artefak yang sesuai.
5. Isi `/etc/rti/runtime.env` dengan origin HTTPS resmi, URL PostgreSQL berizin minimum, kunci TOTP, pricing, rate limit dan ingress, serta URL, kunci dan token notifikasi. Tetapkan pemilik `root` dan mode `0600`. Biarkan `NEXT_PUBLIC_GA_MEASUREMENT_ID` kosong saat build sampai lalu lintas jaringan browser telah diperiksa pada kondisi tolak, setuju, dan cabut.
6. Pasang `rti.service` dan arahkan `/srv/rti/current` ke direktori rilis dengan file aplikasi yang hanya dapat ditulis oleh operator deployment. Buat `/srv/rti/current/.next/cache` dan tetapkan akun `rti` sebagai pemilik direktori beserta isinya. Unit memberi aplikasi akses tulis ke direktori cache tersebut. Siapkan sertifikat domain, ganti semua kemunculan domain contoh di `nginx.conf.example`, lalu pasang konfigurasi di dalam konteks `http` Nginx. Isi `/etc/nginx/rti-ingress.secret.conf` dengan direktif `proxy_set_header X-RTI-Ingress-Key "<nilai RTI_INGRESS_SHARED_SECRET>";` dan batasi akses ke root. Nginx membatasi request biasa ke 1 MiB, unggahan yang didukung ke 26 MiB, dan unggahan serentak ke dua. Jalankan `systemd-analyze verify` untuk unit layanan dan `nginx -t` sebelum reload. Pastikan port 3000 serta 5432 hanya dapat diakses melalui jaringan yang dikonfigurasi untuk aplikasi.
7. Buat `/etc/rti/relay.curl` yang hanya dapat dibaca root dengan tiga baris berikut. `resolve` merutekan timer melalui Nginx lokal sambil tetap memvalidasi hostname dan sertifikat HTTPS. Sesuaikan domain dengan `NEXT_PUBLIC_SITE_URL`. Pasang timer setelah relay HTTPS dan token siap.

   ```text
   url = "https://rti.example.invalid/api/internal/notifications/process"
   header = "Authorization: Bearer <RTI_NOTIFICATION_WORKER_TOKEN>"
   resolve = "rti.example.invalid:443:127.0.0.1"
   ```

8. Jalankan `systemctl daemon-reload` lalu `systemctl enable --now rti.service rti-notifications.timer`. Provision admin dengan kunci TOTP runtime dan konfirmasi login MFA agar readiness dapat mencapai 200.

## Persetujuan go-live

- Periksa HTTPS dan pantau dua rute melalui domain resmi. `GET /_rti/ingress-health` harus memberi 204 dari Nginx. `GET /api/health` harus memberi 200 dari aplikasi setelah katalog dan MFA Super Admin siap. Uji katalog, HRD Planner, login MFA, RBAC, harga, dan unduhan lewat ingress yang sama.
- Kirim lead sintetis. Verifikasi scheduler lokal, relay, retry, deduplikasi, dan pencabutan persetujuan. Konfirmasi Nginx menolak akses ke `/api/internal/` dari luar loopback. Log akses RTI menyimpan jalur tanpa query string. Tinjau juga format log error, CDN, serta rotasi log di host.
- Jika mengaktifkan GA4, nonaktifkan Enhanced Measurement pada web data stream untuk memakai kumpulan event aplikasi. Uji request browser pada kondisi tolak, setuju, cabut, dan kedaluwarsa. [Panduan pengukuran GA4](https://developers.google.com/analytics/devguides/collection/ga4/views)
- Ambil cadangan dan lakukan restore ke database terpisah. Verifikasi skema, izin minimum, jumlah program, antrean, dan aset internal.
- Ukur beban render publik serta beberapa unggahan serentak. Pantau latensi, penggunaan memori, disk, PostgreSQL, usia antrean, dan restart proses.
- Catat hash arsip, versi Node dan PostgreSQL, hasil uji penerimaan, serta rilis dan titik pemulihan untuk rollback. Riwayat Git yang memuat aset berpagar harus tetap privat.
