# Rilis RTI Institute pada Hostinger VPS

Template ini mengasumsikan VPS Linux dengan systemd, Nginx yang langsung menerima HTTPS, dan satu instans aplikasi. Pasang Node.js 24 LTS minimal 24.22.3. Sesuaikan jalur absolut Node dalam unit layanan. Jika ada CDN di depan Nginx, konfigurasikan sumber IP tepercaya sesuai jaringan CDN sebelum mengandalkan pembatasan laju per klien.

## Siapkan staging

1. Transfer arsip secara privat lewat SCP atau SFTP. Verifikasi SHA-256, ekstrak ke direktori rilis di bawah `/srv/rti`, dan gunakan akun layanan `rti`. Jaga direktori aplikasi di luar web root. Sertakan dokumen dalam `storage/catalog-price-documents` untuk diakses melalui rute berizin.
2. Pasang PostgreSQL dan alat `pg_dump` serta `pg_restore`. Buat database dengan encoding UTF8 karena katalog memakai karakter Unicode. Periksa dengan `SHOW server_encoding;`. Jika database berada di VPS yang sama, dengarkan pada loopback dan batasi akses lewat `pg_hba.conf`. Jika database terpisah, gunakan TLS ketat sebagaimana dijelaskan di [runbook produksi](../../docs/deployment-production.md). Pisahkan akun pemilik migrasi dari akun aplikasi.
3. Jalankan `npm ci --ignore-scripts --engine-strict` dan `npm run db:generate` di Linux. Siapkan database staging dan database PostgreSQL sekali pakai bernama `rti_verify`. Pada database yang baru, jalankan `npm run db:deploy` dan inisialisasi katalog yang sudah disetujui. Untuk membawa database lama, ikuti jalur cadangan dan restore di runbook.
4. Jalankan lint, typecheck, audit dependensi, dan uji aplikasi. Uji akseptansi memerlukan build dengan `NEXT_PUBLIC_SITE_URL=https://rti.example.invalid` dan `DATABASE_URL` menuju database `rti_verify` yang dimigrasi dan diinisialisasi. Jalankan `RTI_VERIFY_TEST_DB=1 npm run test:production` pada database tersebut. Build ulang dengan origin staging atau produksi sebelum memasang artefak yang sesuai.
5. Isi `/etc/rti/runtime.env` dengan origin HTTPS resmi, URL PostgreSQL berizin minimum, kunci TOTP, pricing, rate limit dan ingress, serta URL, kunci dan token notifikasi. Batasi akses ke berkas ini. Biarkan `NEXT_PUBLIC_GA_MEASUREMENT_ID` kosong saat build sampai lalu lintas jaringan browser telah diperiksa pada kondisi tolak, setuju, dan cabut.
6. Pasang `rti.service` dan arahkan `/srv/rti/current` ke direktori rilis. Siapkan sertifikat domain, ganti semua kemunculan domain contoh di `nginx.conf.example`, lalu pasang konfigurasi di dalam konteks `http` Nginx. Isi `/etc/nginx/rti-ingress.secret.conf` dengan direktif `proxy_set_header X-RTI-Ingress-Key "<nilai RTI_INGRESS_SHARED_SECRET>";` dan batasi akses ke root. Template mengizinkan dua unggahan admin serentak per VPS. Jalankan `nginx -t` sebelum reload dan pastikan port 3000 serta 5432 tidak terbuka ke publik.
7. Buat `/etc/rti/relay.curl` yang hanya dapat dibaca root dengan dua baris berikut. Pasang timer setelah relay HTTPS dan token siap.

   ```text
   url = "https://rti.example.invalid/api/internal/notifications/process"
   header = "Authorization: Bearer <RTI_NOTIFICATION_WORKER_TOKEN>"
   ```

8. Jalankan `systemctl daemon-reload` lalu `systemctl enable --now rti.service rti-notifications.timer`. Provision admin dengan kunci TOTP runtime dan konfirmasi login MFA agar readiness dapat mencapai 200.

## Persetujuan go-live

- Periksa HTTPS, `/api/health`, katalog, HRD Planner, login MFA, RBAC, harga, dan unduhan melalui ingress. Pastikan monitor dapat membedakan kegagalan ingress dan kegagalan aplikasi.
- Kirim lead sintetis. Verifikasi scheduler, relay, retry, deduplikasi, dan pencabutan persetujuan.
- Ambil cadangan dan lakukan restore ke database terpisah. Verifikasi skema, izin minimum, jumlah program, antrean, dan aset internal.
- Ukur beban render publik serta beberapa unggahan serentak. Pantau latensi, penggunaan memori, disk, PostgreSQL, usia antrean, dan restart proses.
- Catat hash arsip, versi Node dan PostgreSQL, hasil uji penerimaan, serta rilis dan titik pemulihan untuk rollback. Riwayat Git yang memuat aset berpagar harus tetap privat.
