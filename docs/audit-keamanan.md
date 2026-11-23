# Audit keamanan RTI Institute

**Tanggal audit 23 November 2026.** Lingkup mencakup aplikasi Next.js, 25 endpoint API, unduhan katalog, PostgreSQL, dependensi, riwayat Git lokal, dan template Hostinger VPS. Pengujian aplikasi memakai katalog staging dan akun sintetis. Persetujuan go-live masih menunggu verifikasi VPS, visibilitas repositori, dan keputusan akses untuk dokumen komersial.

## Temuan yang diperbaiki

| Risiko | Temuan | Perbaikan |
| --- | --- | --- |
| Tinggi | Pengaturan situs yang dikirim ke browser memuat baseline harga dan ambang persetujuan diskon internal. | Layout publik mengirim hanya bidang yang dipakai komponen klien. Skema pengaturan menolak bidang tambahan saat penulisan dan menyaring data lama saat pembacaan. |
| Sedang | Pemeriksaan asal permintaan bisa menerima mutasi tanpa bukti asal, dan beberapa handler CMS bergantung pada pemeriksaan di proxy. | Mutasi dengan cookie memerlukan origin yang sesuai. Handler CMS memeriksa asal dan membatasi ukuran serta tipe isi. Validasi sesi staf produksi memeriksa ingress, dan login menerapkan batas bcrypt 72 byte UTF-8. |
| Sedang | Staf Training Ops dapat mengubah atau menghapus aset yang sudah berstatus pratinjau publik tanpa izin publikasi. | PATCH dan DELETE mensyaratkan izin publikasi untuk perubahan pada aset publik. Kondisi izin melekat pada kueri mutasi. Kontrol admin mengikuti izin yang sama. |
| Sedang | Cookie analitik lama memakai hash kebijakan tanpa tanda tangan. Preferensi lama bisa tetap dipakai setelah persetujuan diperbarui. | Cookie persetujuan ditandatangani dan memiliki masa berlaku. Penggunaan atribusi memerlukan catatan persetujuan aktif dan versi kebijakan yang berlaku. Parameter kampanye dibatasi sebelum disimpan. |
| Sedang | Konfigurasi default GA4 bisa mengambil URL dan referrer browser. | Aplikasi menetapkan konteks URL ke origin resmi dan memuat skrip tanpa referrer HTTP. Pengaturan Enhanced Measurement dan lalu lintas GA4 nyata masih perlu diverifikasi sebelum fitur diaktifkan. |
| Sedang | Audit mutasi pengaturan, blok beranda, segmen, dan tier harga dapat terpisah dari perubahan datanya. | Mutasi tersebut menyimpan perubahan dan catatan audit dalam transaksi yang sama. Trigger PostgreSQL untuk mencegah perubahan maupun truncate pada tabel audit tetap aktif. |
| Sedang | Ringkasan prospek membaca seluruh baris ke proses Node. | PostgreSQL menghitung ringkasan per tahap dan jenis. Aplikasi mengambil lima sumber atribusi teratas dan daftar prospek berhalaman. |
| Sedang | Konfigurasi HTTPS menerima parameter TLS PostgreSQL yang ambigu. Template ingress membolehkan badan permintaan besar pada semua rute dan memakai format log akses bawaan. | Runtime menolak parameter TLS ganda serta konfigurasi yang menonaktifkan verifikasi sertifikat Node. Template Nginx menetapkan host upstream, membatasi request per rute, menyediakan worker khusus loopback, dan menghapus query string dari log akses. Unit systemd membatasi penulisan proses aplikasi ke cache dan direktori sementara privat. |

Rujukan kontrol. [Validasi asal OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) · [Konfigurasi konteks GA4](https://developers.google.com/analytics/devguides/collection/ga4/reference/config) · [Pengaturan pengukuran otomatis GA4](https://developers.google.com/analytics/devguides/collection/ga4/views) · [Direktif systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html) · [Direktif Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)

## Kontrol yang ditinjau

- Autentikasi staf memakai MFA TOTP, cookie sesi `HttpOnly` dan `Secure` di produksi, hash token sesi di PostgreSQL, rotasi sesi setelah MFA, dan penolakan penggunaan ulang kode TOTP. Pembatas laju autentikasi menyimpan identitas bucket sebagai HMAC.
- Endpoint admin memeriksa sesi dan izin server. Harga yang disembunyikan mengikuti mode konfigurasi dan grant aktif. Unduhan privat memakai izin staf atau akses harga yang sesuai. Aset lama dari direktori unggah publik diblokir oleh proxy.
- SQL mentah yang diperiksa memakai nilai terparameterisasi atau kueri tetap. Dokumen unggahan tersimpan di PostgreSQL dan dikirim sebagai lampiran dengan `nosniff`. Impor workbook membatasi ukuran, jumlah lembar, baris, dan kolom. Penerapan workbook melibatkan izin publikasi katalog dan penulisan serta publikasi harga.
- Respons produksi menerapkan CSP bernonce pada HTML, larangan framing, dan cache privat pada halaman serta API terkait. Worker memakai token akses terpisah. Relay menerima referensi, jenis pengajuan, tanda tangan HMAC, dan kunci idempotensi. Penyedia relay dan inbox tujuan tetap memerlukan verifikasi staging.
- `npm audit` melaporkan nol advisori untuk dependensi produksi dan untuk keseluruhan lockfile. Gitleaks 8.30.1 memeriksa 13 commit lokal dan salinan file sumber yang dapat didistribusikan. Kedua pemindaian melaporkan nol temuan kredensial. `.env`, database lokal, dan cadangan dikecualikan oleh `.gitignore`. [Gitleaks](https://github.com/gitleaks/gitleaks)

## Risiko yang masih terbuka

| Prioritas | Risiko tersisa | Tindakan sebelum membuka trafik |
| --- | --- | --- |
| Tinggi | Matriks harga, data katalog, dan tujuh berkas di penyimpanan dokumen terbawa oleh riwayat Git. GitHub anonim mengembalikan HTTP 404. Visibilitas remote masih perlu dikonfirmasi melalui akun pemilik. Skrip auto-sync dapat mendorong commit ketika diaktifkan. | Konfirmasi repo dan jalur distribusi privat sebelum push atau unggah artefak. Hook post-commit lokal sudah berstatus nonaktif pada saat pemeriksaan. |
| Tinggi untuk harga rahasia | Mode `GATED` memberi akses setelah formulir dan persetujuan dikirim. Identitas institusi yang diisi sendiri belum diverifikasi dan persetujuan staf belum menjadi syarat. | Gunakan `REQUEST_ONLY` untuk tarif dan dokumen yang memerlukan persetujuan staf. Pastikan seed produksi menetapkan mode yang disetujui. |
| Tinggi untuk go-live | Versi Node bawaan workstation adalah 26.13.0. Gerbang produksi mewajibkan 24.22.3+ atau 26.13.1+ pada seri yang didukung. Versi runtime dan patch OS pada VPS belum terverifikasi. | Gunakan runtime yang memenuhi gerbang pada host build dan VPS. Audit paket OS, Nginx, PostgreSQL, dan aturan firewall pada host tujuan. [Rilis keamanan Node.js November 2026](https://nodejs.org/en/blog/vulnerability/november-2026-security-releases/) |
| Sedang | Pemeriksaan ekstensi dan signature berkas belum mencakup malware atau karantina. Batas ukuran workbook terkompresi belum membatasi seluruh biaya dekompresi. Peran dengan `catalog:read` tetap dapat membaca materi training internal. Tautan HTTPS eksternal mengikuti ACL penyedia penyimpanan. | Tetapkan kelas materi yang boleh diunggah dan pemilik akses tiap kelas. Gunakan pemeriksaan malware pada ingest sebelum distribusi luas. Uji batas sumber daya parser dan tinjau ACL tautan eksternal serta kebutuhan pembatasan akses antarperan. [Kontrol unggahan OWASP](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) |
| Sedang | Login dan sebagian perubahan katalog masih mencatat audit dengan upaya terbaik. Audit log berada di database yang sama dengan aplikasi. | Pastikan akun runtime hanya punya `SELECT` dan `INSERT` pada tabel audit. Verifikasi alarm kegagalan pencatatan dan salinan audit terbatas yang berada di luar akun runtime. |
| Sedang | TLS publik, ingress, PostgreSQL berizin minimum, retensi operasional, dan cadangan terenkripsi memerlukan pengujian pada host tujuan. `rtiinstitute.id` tidak terurai dari lingkungan audit. | Jalankan pemeriksaan Hostinger, termasuk `nginx -t`, `systemd-analyze verify`, `/api/health`, akses relay melalui scheduler lokal, konfigurasi GA4, pemulihan cadangan, dan uji beban. Ikuti [panduan Hostinger VPS](../deploy/hostinger/README.md) dan [runbook operasi](deployment-production.md). |

## Bukti verifikasi lokal

- Node.js 24.22.3 dan PostgreSQL 17.12 menjalankan build produksi, lint, typecheck, dan 42 tes unit serta integrasi dengan hasil lulus.
- Uji HTTP lulus untuk 27 jenis halaman publik dan tujuh peran staf. Pengujian memeriksa redaksi pengaturan internal, penolakan mutasi tanpa bukti origin, login 2FA dan logout, pencabutan persetujuan, pembatasan akses harga, pemrosesan ulang relay simulasi, trigger audit, serta izin unggah dan publikasi aset.
- Chromium lulus untuk login 2FA, navigasi desktop dan mobile, publikasi menu CMS, serta pengajuan RFQ sintetis. Pemeriksaan workbook resmi memvalidasi 306 program tanpa kesalahan dalam mode dry-run.
- Template Nginx dan systemd ditinjau sebagai konfigurasi sumber. Validasi dengan layanan Linux, sertifikat domain, jaringan, serta pengaturan Hostinger dilakukan pada VPS tujuan.
