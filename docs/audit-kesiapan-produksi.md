# Audit Kesiapan Produksi — RTI Institute Platform

Tanggal audit: 22 November 2026
Lingkup: seluruh repositori di `C:\Users\THINKPAD\Downloads\RTIInstitute` (Next.js 16.4.6, React 19, Prisma 6.19.3 / PostgreSQL, 60 rute, 49 model, 14 enum).

**Putusan awal: BELUM siap dieksekusi di level produksi.** Mutu kode dan rancangan keamanannya tinggi dan sebagian besar kontrol produksi sudah terpasang, tetapi ada 5 penghambat rilis yang harus diselesaikan lebih dahulu. Tidak satu pun penghambat itu bersifat arsitektural — semuanya soal konfigurasi, bukti verifikasi, dan satu uji yang basi.

---

## Verifikasi lanjutan 23 November 2026

Staging lokal menggunakan Node.js 24.22.3 dan PostgreSQL 17.12. Ketiga migrasi diterapkan pada database kosong. `prisma migrate diff --exit-code` tidak menemukan perbedaan skema. Inisialisasi menghasilkan 306 program terbit. Cadangan PostgreSQL dipulihkan ke database terpisah dan menghasilkan jumlah program serta riwayat migrasi yang sama.

Instalasi bersih dari lockfile, lint, typecheck, build, dan 36 tes unit serta integrasi lulus. Audit npm melaporkan nol kerentanan. Instalasi melaporkan deprekasi pada ESLint 9 dan sejumlah paket Otplib 12.

Uji HTTP pada build produksi lulus untuk 27 jenis halaman publik dan akses panel tujuh peran. Alurnya meliputi login 2FA, pembatasan menu dan API, perubahan katalog dan rollback, harga dan unduhan berpagar, formulir dan pencabutan persetujuan, retry relay simulasi, serta unggah dan pembatasan akses aset perangkat training. Uji Chromium lulus untuk menu CMS di situs publik, navigasi desktop dan mobile, pencarian dan fokus, pengiriman RFQ, perbandingan, keranjang, dialog harga, penyimpanan program, serta login 2FA dengan tautan tujuan admin.

Sesi audit belum terhubung ke VPS Hostinger. Domain `rtiinstitute.id` tidak terurai dari lingkungan audit. HTTP 404 dari GitHub tanpa kredensial menyatakan remote tidak dapat dibaca publik dari sesi ini, tetapi visibilitasnya masih perlu dikonfirmasi lewat akun pemilik. Persetujuan go-live tetap membutuhkan validasi HTTPS dan ingress VPS, runtime dan konfigurasi PostgreSQL produksi, akun Super Admin 2FA, relay notifikasi, serta uji beban. Ikuti [runbook Hostinger VPS](../deploy/hostinger/README.md).

Pembayaran daring, chatbot AI, dan portal peserta belum memiliki alur aplikasi. Pengajuan komersial fase ini melalui formulir, tim prospek, dan WhatsApp.

## B-6 Repositori publik membatalkan seluruh pagar harga (23 November 2026)

**Penghambat rilis baru, belum terselesaikan. Jangan jalankan push pertama sebelum ini diputuskan.**

Remote `origin` mengarah ke `https://github.com/serayamg/RTIInstitute.git` dan repositori itu dinyatakan **publik**. Isi repositori yang terlacak membuat status publik tidak dapat dipertemukan dengan mekanisme pagar harga aplikasi:

| Berkas terlacak | Isi |
|---|---|
| `prisma/catalog-data.ts` | matriks harga 18 tier lengkap: `inhousePrice`, `publicPrice`, `rangeLow`, `rangeHigh`, serta `basePrice`/`addonPrice` Flagship |
| `prisma/data/master-catalog-2027.json` | 949 KB sumber katalog master 2027 dengan field harga yang sama |
| `storage/catalog-price-documents/` | keenam dokumen investasi berpagar + `Template_Import_Katalog_RTI_2027.xlsx` |

Konsekuensinya: `visibilityMode`, `PRICE_ACCESS_SECRET`, `/api/pricing/unlock`, daftar putih `PRICING_DOCUMENTS`, dan rute berizin `/downloads/[filename]` semuanya dapat dilewati hanya dengan membuka repositori. Kebocoran lewat `prisma/catalog-data.ts` justru lebih lengkap daripada lewat PDF-nya, karena berkas itu adalah sumber kebenaran yang terbaca mesin.

**Belum ada kebocoran.** Verifikasi pada 23 November 2026: nol remote branch, tidak ada upstream pada `main`, dan setiap percobaan push gagal pada autentikasi (`could not read Username for 'https://github.com'`). Seluruh riwayat masih lokal.

**Publikasi akan terjadi otomatis, bukan atas perintah eksplisit.** Terpasang hook `.git/hooks/post-commit` (22 November 2026 19:14) yang menjalankan `git push -u origin <branch>` setelah **setiap** commit, dengan prompt dimatikan sehingga kegagalannya hanya tampil sebagai satu baris peringatan. Sementara itu `credential.helper` sudah disetel ke `manager`. Jadi satu-satunya penahan saat ini adalah belum adanya kredensial GitHub yang tersimpan: begitu autentikasi berhasil sekali, commit berikutnya langsung mempublikasikan matriks harga dan dokumen berpagar tanpa tindakan lain. Selesaikan B-6 **sebelum** melakukan autentikasi GitHub di mesin ini, atau nonaktifkan hook dan daemon lebih dahulu (`npm run git:autosync:stop`, lalu pindahkan `.git/hooks/post-commit`).

Catatan tentang daemon `scripts/git-auto-sync.mjs`: berkas `.git/auto-sync.pid` menyimpan PID 23092 yang prosesnya sudah mati, sehingga `npm run git:autosync:status` melaporkan AKTIF secara keliru. Perlindungan terhadap rahasia pada daemon itu bergantung pada `.gitignore` (yang memadai, `.env*` tertutup), bukan pada daftar `IGNORED_SEGMENTS` di skrip — daftar itu hanya menyaring event pengawas, sedangkan isi commit ditentukan `git add -A`.

### Keadaan per 23 November 2026

Keputusan yang diambil: **jadikan repositori privat** (jalur 1 di bawah).

Verifikasi ulang pada 23 November 2026:

- Visibilitas **masih PUBLIK**. `HEAD https://api.github.com/repos/serayamg/RTIInstitute` tanpa kredensial menjawab HTTP 200, yang hanya mungkin untuk repositori publik.
- Masih **nol remote branch**, tanpa upstream pada `main`. Sebelas commit lokal, belum ada yang terdorong.
- Hook `.git/hooks/post-commit` sudah dinonaktifkan menjadi `post-commit.disabled`, sehingga commit tidak lagi memicu push otomatis.
- Berkas PID basi `.git/auto-sync.pid` (PID 23092, prosesnya mati) dihapus agar `npm run git:autosync:status` tidak lagi melaporkan AKTIF secara keliru.

Perubahan visibilitas sendiri **belum dilakukan dan harus dikerjakan operator**: `gh` tidak terpasang pada host ini dan konektor MCP GitHub gagal tersambung (`Authorization header is badly formatted`), sehingga tidak ada jalur terautentikasi dari sesi ini. Langkahnya:

1. Buka `https://github.com/serayamg/RTIInstitute/settings`.
2. Pada **Danger Zone** → **Change repository visibility** → **Change to private**, konfirmasi dengan mengetik nama repositori.
3. Verifikasi dengan permintaan tanpa kredensial; jawaban HTTP 404 menandakan repositori sudah tidak terbaca publik.

Bila `gh` dipasang nanti, satu perintah menggantikan langkah 1–2: `gh repo edit serayamg/RTIInstitute --visibility private --accept-visibility-change-consequences`.

Sampai langkah itu selesai, jangan mengaktifkan kembali `post-commit.disabled` maupun `npm run git:autosync:bg`, dan jangan melakukan autentikasi GitHub pada mesin ini. Setelah repositori privat, keduanya aman dipulihkan (`Move-Item .git\hooks\post-commit.disabled .git\hooks\post-commit`).

### Dua jalur penyelesaian

1. **Jadikan repositori privat** — direkomendasikan. Satu perubahan setelan, tidak ada kode atau riwayat yang perlu disentuh, dan jalur provisioning tetap utuh.
2. **Pertahankan publik dan keluarkan data komersial dari repositori** — ini perubahan desain, bukan pembersihan. `prisma/catalog-data.ts` dan `prisma/data/master-catalog-2027.json` dipakai `db:initialize`, importir katalog, dan ambang kesiapan 306 program; menghapusnya memutus jalur provisioning yang didokumentasikan, sehingga keduanya harus diganti sumber data yang disediakan di luar repositori. `storage/catalog-price-documents/` juga harus tetap ikut artefak aplikasi menurut dokumen operasi, jadi penyediaannya pindah ke luar git. Karena ketujuh berkas dokumen dan kedua berkas data sudah ada pada commit `d523f0b`, menghentikan pelacakan saja tidak cukup — blob-nya tetap terdorong bersama riwayat, sehingga riwayat harus ditulis ulang lebih dahulu.

Cadangan seluruh riwayat sebelum keputusan ini tersedia sebagai git bundle 49 MB di direktori sementara sesi audit; buat ulang dengan `git bundle create <tujuan>.bundle --all` bila diperlukan lagi.

## Status perbaikan (22 November 2026, commit `d523f0b`)

| Temuan | Status |
|---|---|
| B-1 Node di bawah ambang minimum | **Tindakan operator** — perlu pemasangan Node di host |
| B-2 Uji integrasi gagal | **Selesai** — suite 24/24 lulus |
| B-3 Tidak ada repositori git | **Sebagian** — repositori diinisialisasi dan di-commit; workflow CI masih menunggu push ke GitHub |
| B-4 Environment produksi belum dikonfigurasi | **Sebagian** — `.env` dibersihkan dari tiga kunci basi; nilai rahasia produksi tetap tindakan operator |
| B-5 Migrasi belum diterapkan | **Selesai pada database lokal** — ketiga migrasi tercatat, tanpa drift; database produksi tetap tindakan operator |
| B-6 Repositori publik membatalkan pagar harga | **BELUM SELESAI** — keputusan diambil (jadikan privat); auto-push dinonaktifkan, perubahan visibilitas menunggu operator |
| H-1 `/api/pricing/calculate` tanpa kontrol permintaan | **Selesai** |
| H-2 Sembilan titik log mencatat galat mentah | **Selesai** |
| H-3 Dokumen berpagar di `/dokumen` | **Dikoreksi** — temuan awal keliru; lihat catatan di bawah |
| M-1 Tidak ada cache halaman | **Didokumentasikan** — catatan kapasitas di dokumen operasi |
| M-2 Gerbang ingress titik kegagalan tunggal | **Didokumentasikan** |
| M-3 Unggahan 25 MB di-buffer berlipat | **Didokumentasikan** — batas konkurensi di ingress |
| M-4 `ContentVersion` nomor versi ganda | **Selesai** — alokasi atomik + unique constraint + migrasi |
| M-5 Cakupan `maintenanceMode` | **Didokumentasikan** |
| M-6 Direktori sisa rilis | **Didokumentasikan** — dikecualikan dari paket; direktori tidak dihapus |

---

## 1. Hasil gerbang mutu yang dijalankan

| Perintah | Hasil |
|---|---|
| `npm run typecheck` | **LULUS** — bersih |
| `npm run lint` | **LULUS** — bersih |
| `npm run security:deps` (`npm audit --audit-level=high`) | **LULUS** — 0 kerentanan |
| `npm run build` | **LULUS** — exit 0, 60 rute terbangun |
| `npm test` | semula **GAGAL** 22/23; setelah perbaikan B-2: **LULUS** 24/24 |
| `npm run test:production` | **TIDAK DIJALANKAN** — butuh database `rti_verify` lokal + `RTI_VERIFY_TEST_DB=1` |
| `prisma migrate status` | semula **2 migrasi belum diterapkan**; setelah B-5: **"Database schema is up to date!"**, `migrate diff --exit-code` = 0 |
| `assertProductionEnvironment()` dengan `.env` saat ini | **DITOLAK** — "Gunakan Node.js 24.22.3+ pada seri 24 atau 26.13.1+ pada seri 26." |

Kesetaraan skema diverifikasi secara statis: 49/49 model punya `CREATE TABLE` dan 14/14 enum punya `CREATE TYPE` di dua berkas migrasi. `prisma migrate diff` penuh tidak dapat dijalankan karena memerlukan pembuatan shadow database (izin ditolak di sesi ini) — gerbang itu ada di CI dan masih harus dibuktikan di sana.

---

## 2. Penghambat rilis

### B-1 Node.js di host ini di bawah ambang minimum
`node -v` = **26.13.0**, sedangkan `engines` menuntut `^24.22.3 || ^26.13.1`. Gerbang runtime di `src/lib/config/runtime-environment.ts:26-29` menolak boot, jadi `npm run start` **tidak akan menerima trafik** di host ini, dan `npm ci --engine-strict` juga akan gagal. Naikkan ke 26.13.1+ (atau 24 LTS ≥ 24.22.3) di host build dan host runtime.

### B-2 Satu uji integrasi gagal — gerbang CI merah
`tests/integration/catalog-consistency.test.ts:189-195` memeriksa bahwa **seluruh** 13 entri `CATALOG_DOWNLOADS_2027` ada di `public/`. Kenyataannya dokumen sudah dipisah: 5 dokumen publik di `public/downloads/`, sedangkan 6 dokumen berpagar (`01`, `02`, `03`, `04`, `07`, `08`) berada di `storage/catalog-price-documents/` dan dilayani rute berizin `src/app/downloads/[filename]/route.ts`. Asersinya basi terhadap pemisahan itu.

Masalah kedua pada uji yang sama: baris 193-195 menuntut `storage/training-kits/Bank_Kalteng_Collateral_Valuation_Masterclass.pptx` ada di disk, padahal `storage/training-kits/` ada di `.gitignore` — pada checkout bersih di CI berkas itu tidak pernah ada. Uji ini tidak bisa hijau di CI dalam bentuk sekarang.

Perbaikan: pisahkan asersi berdasarkan `isPricingDocument()` (`src/lib/catalog/documents.ts`) — berkas berpagar diperiksa di `storage/catalog-price-documents`, berkas publik di `public/downloads` — dan buang atau jadikan kondisional asersi berkas yang di-gitignore.

### B-3 Tidak ada repositori git — tidak ada bukti CI dan tidak ada ketertelusuran artefak
Direktori kerja bukan repositori git. Akibatnya `.github/workflows/verify.yml` **belum pernah dijalankan satu kali pun**, sehingga semua bukti yang diwajibkan `docs/deployment-production.md` belum ada: hasil CI, `prisma migrate diff --exit-code`, uji restore PostgreSQL, dan `npm run test:production`. Tidak ada commit sumber atau hash artefak untuk dicatat pada rilis, padahal dokumen operasi mewajibkan pencatatan itu. Inisialisasi repositori, commit, jalankan workflow sampai hijau, baru simpan buktinya.

### B-4 Environment produksi belum dikonfigurasi
`.env` saat ini hanya memuat 6 kunci dan isinya lingkungan pengembangan:

- `NEXT_PUBLIC_SITE_URL="http://localhost:3000"` — produksi wajib origin HTTPS.
- `TOTP_ENCRYPTION_KEY` panjang 47 karakter — bukan hex 64 maupun base64url 43, jadi `decodeAuthSecret()` menolaknya di produksi.
- **Belum ada**: `PRICE_ACCESS_SECRET`, `AUTH_RATE_LIMIT_SECRET`, `RTI_INGRESS_SHARED_SECRET`, `RTI_TRUST_IP_HEADER`, `RTI_NOTIFICATION_WEBHOOK_URL`, `RTI_NOTIFICATION_WEBHOOK_SECRET`, `RTI_NOTIFICATION_WORKER_TOKEN`, `RTI_MIN_PUBLISHED_PROGRAMS`.
- **Kunci basi yang sudah tidak dipakai kode mana pun** (diverifikasi dengan pencarian menyeluruh): `SESSION_SECRET`, `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`. Hapus — `ADMIN_BOOTSTRAP_PASSWORD` adalah kredensial yang tersimpan tanpa guna.

Catatan migrasi kunci: `src/lib/auth/totp.ts:10-12` menurunkan kunci cipher dari `sha256(nilai mentah TOTP_ENCRYPTION_KEY)`. Mengganti nilai kunci membuat seluruh faktor TOTP yang sudah terdaftar tidak dapat didekripsi. Tetapkan kunci produksi **sebelum** pendaftaran autentikator, bukan sesudah.

### B-5 Migrasi belum diterapkan pada database target
`prisma migrate status` melaporkan `20261122000000_baseline` dan `20261122001000_production_controls` belum diterapkan pada database kerja — database itu dibuat lewat `db:push`. Ikuti jalur yang sudah didokumentasikan: untuk database kosong `npm run db:deploy`; untuk database `db:push` lama, bandingkan skema restore dengan baseline lalu `prisma migrate resolve --applied 20261122000000_baseline` sebelum `db:deploy`.

---

## 3. Temuan prioritas tinggi

### H-1 `/api/pricing/calculate` adalah satu-satunya POST publik tanpa kontrol permintaan
`src/app/api/pricing/calculate/route.ts:118-123` memakai `request.json()` langsung, sementara setiap endpoint publik lain melewati `readPublicForm()` (`src/lib/leads/public-submissions.ts:28-33`) yang memasang same-origin + rate limit + batas ukuran. Yang hilang di sini:

- tanpa `requireSameOrigin` → situs mana pun bisa memanggilnya lintas origin dan menyedot struktur harga;
- tanpa `checkRateLimit` → tiap permintaan menjalankan sampai 4 `findMany` plus pembacaan pengaturan, hingga 50 item, tanpa batas;
- tanpa `readJsonBody` → tidak ada pemeriksaan `Content-Type` dan tidak ada batas byte, sehingga badan permintaan sampai 26 MB (`proxyClientMaxBodySize`) diurai di memori.

Lewatkan rute ini melalui `readPublicForm()` dengan namespace tersendiri.

### H-2 Sembilan titik log mencatat objek galat mentah
`docs/deployment-production.md` mewajibkan redaksi log. Pola teredaksi sudah dipakai benar di `auth/login`, `auth/verify-2fa`, `internal/notifications/process`, dan `public-submissions`, tetapi sembilan titik lain mencatat `err` utuh:

`api/admin/import/excel/template/route.ts:205`, `api/admin/pages/home/route.ts:78`, `api/admin/pricing/route.ts:54` dan `:154`, `api/admin/programs/route.ts:99` dan `:159`, `api/admin/settings/route.ts:152`, `api/catalog/programs/route.ts:37`, `api/pricing/calculate/route.ts:196`, `lib/audit/logger.ts:39`.

Galat Prisma membawa teks kueri dan — pada `PrismaClientValidationError` — seluruh objek argumen, sehingga konten yang dikirim operator bisa jatuh ke log. Seragamkan menjadi `error instanceof Error ? error.name : "Unknown"`.

### H-3 ~~Enam dokumen di halaman unduhan publik mengembalikan 403~~ — KOREKSI: temuan awal keliru

Rumusan awal temuan ini salah dan ditarik. Pemeriksaan lanjutan atas `src/components/shared/CatalogDownloadLink.tsx` menunjukkan gating **sudah** tertangani: komponen itu memanggil `isPricingDocument()` dan, ketika mode harga bukan `exact`, mengganti tautan unduh dengan tombol berikon kunci yang membuka modal permintaan akses ("Minta dokumen resmi" / "Buka akses dokumen"). Pengunjung tidak pernah mendapat halaman 403 telanjang dari jalur normal. Rumusan awal dibuat setelah membaca badan halaman tanpa menelusuri komponen tombolnya — kekeliruan pembacaan, bukan cacat produk.

Yang tersisa hanyalah perbaikan kecil yang sudah diterapkan: kartu dokumen kini membawa lencana **Berpagar** (`src/components/shared/CatalogDownloadGateBadge.tsx`) sehingga statusnya terlihat sebelum pengunjung mengeklik, dengan kondisi yang persis mencerminkan `CatalogDownloadLink` agar lencana dan tombol tidak pernah berselisih. Satu-satunya tindakan yang tetap relevan: tetapkan `visibilityMode` secara eksplisit sebelum membuka trafik, karena bawaan produksi `REQUEST_ONLY` (`src/lib/cms/settings.ts:196`) mengunci keenam dokumen itu.

---

## 4. Temuan menengah dan catatan operasional

- **M-1 Tidak ada cache halaman sama sekali.** `src/proxy.ts:71` memasang `Cache-Control: private, no-store` pada setiap respons HTML, dan seluruh 60 rute terbangun sebagai dinamis. Setiap kunjungan halaman publik berarti kueri database. Target beban dalam dokumen operasi wajib dibuktikan sebelum trafik dibuka, dan penskalaan harus lewat replika + koordinasi cache, bukan CDN.
- **M-2 Gerbang ingress adalah titik kegagalan tunggal.** `src/proxy.ts:21-26` menjawab 503 untuk **semua** trafik produksi tanpa `x-rti-ingress-key` yang sah, `/api/health` termasuk. Monitor uptime wajib melewati ingress; satu salah konfigurasi ingress berarti padam total sekaligus kehilangan sinyal kesehatan. Siapkan pemantauan di sisi ingress sebagai lapis kedua.
- **M-3 Unggahan 25 MB di-buffer berlipat di memori.** `src/lib/http/multipart.ts:14-29` mengumpulkan seluruh potongan lalu `Buffer.concat`, kemudian rute aset memanggil `arrayBuffer()` dan menyalin ke `Uint8Array` — sekitar 3× ukuran berkas per unggahan, disimpan sebagai `bytea` di PostgreSQL. Pada satu instans Node, unggahan serentak adalah risiko memori; batasi konkurensi di ingress.
- **M-4 `ContentVersion` bisa menghasilkan nomor versi ganda.** `src/lib/audit/logger.ts:50-56` membaca `versionNo` tertinggi lalu menulis, dan skema (`prisma/schema.prisma:659-670`) hanya punya `@@index`, tanpa unique pada `(entityType, entityId, versionNo)`. Penyuntingan serentak atas entitas yang sama menghasilkan dua baris bernomor sama.
- **M-5 `maintenanceMode` hanya memengaruhi pengindeksan.** Satu-satunya pemakainya adalah `src/lib/seo/publication.ts:16-17`. Mode ini tidak menyajikan halaman pemeliharaan dan tidak menahan trafik — selaraskan ekspektasi operator.
- **M-6 Direktori sisa yang berat di pohon kerja.** `.rti-production-stage/` (19.747 berkas, termasuk `next.config.mjs` dan build `.next` lama) dan `.rti-release-backup-20261121T154955903Z/` (41 berkas). Keduanya sudah di `.gitignore`, tetapi harus dipastikan tidak ikut pada paket distribusi atau rsync.

---

## 5. Yang sudah terverifikasi baik

Bagian ini sengaja dirinci: sebagian besar permukaan produksi memang sudah matang.

**Gerbang konfigurasi** — `assertProductionEnvironment()` menegakkan ambang versi Node, origin HTTPS, TLS wajib untuk database jarak jauh (`sslmode=require&sslaccept=strict`), empat kunci 32 byte yang harus berbeda satu sama lain, serta rahasia relay dan token worker yang terpisah dari kunci autentikasi. Diuji langsung dan memang menolak.

**Autentikasi** — token sesi 32 byte acak yang hanya disimpan sebagai hash SHA-256; alur dua tahap pending→terverifikasi dengan `SELECT … FOR UPDATE`; proteksi replay TOTP lewat `totpLastUsedStep` monoton; cookie `__Host-` + `HttpOnly` + `SameSite=Lax` di produksi; bcrypt cost 12 dengan hash boneka untuk meredam pembedaan waktu; sesi lama dicabut saat login dan saat rotasi kredensial; percobaan gagal masuk audit log.

**Pembatasan laju** — berbasis database sehingga konsisten antarreplika, kunci di-HMAC dengan `AUTH_RATE_LIMIT_SECRET`, upsert atomik dengan jendela bergilir, tiga lapis ember (per sumber, per akun+sumber, per akun), serta `Retry-After` yang benar.

**Otorisasi** — `requireAdminPermission` / `hasPermission` tegak pada seluruh 12 halaman admin dan 13 rute API admin; CSRF ditutup terpusat di `src/proxy.ts:30-38` untuk setiap metode non-GET di `/api/admin/*`; penaikan hak istimewa dicegah terpisah untuk `PUBLIC_PREVIEW`.

**Pengerasan HTTP** — CSP dengan nonce per permintaan + `strict-dynamic`, `object-src 'none'`, `frame-ancestors 'none'`; HSTS setahun; `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy` menutup kamera/mikrofon/lokasi; `poweredByHeader` mati; CSP terkunci penuh untuk `/api/*`; `X-Robots-Tag: noindex` pada rute admin; pengindeksan publik mati secara bawaan dan `robots.txt` menolak segalanya sampai `RTI_PUBLIC_INDEXING=1`.

**Formulir publik dan PDP** — kunci idempotensi UUIDv4 dengan deteksi replay lewat digest muatan (data berbeda pada kunci sama → 409), catatan consent dengan versi kebijakan dan sidik IP yang di-hash, pencabutan consent menghentikan pekerjaan notifikasi, kontak kanonis terlindung dari penimpaan oleh pengajuan anonim, atribusi UTM hanya ditulis setelah persetujuan analitik, dan skrip retensi tersedia dengan mode tinjau sebelum eksekusi.

**Antrean notifikasi** — outbox dengan `FOR UPDATE SKIP LOCKED`, lease dua menit, backoff eksponensial sampai enam percobaan lalu `DEAD`, penandatanganan HMAC-SHA256 atas `<timestamp>.<body>`, `Idempotency-Key`, `redirect: "error"`, timeout 8 detik, dan perbandingan token worker dengan `timingSafeEqual`.

**Unduhan dan aset** — nama berkas dokumen berpagar dibatasi daftar putih eksplisit (tidak ada jalur yang dibentuk dari masukan pengguna), penolakan separator jalur pada rute berkas warisan, inspeksi angka ajaib yang harus cocok dengan ekstensi, pemeriksaan visibilitas berlapis pada aset dan binari, `Content-Disposition: attachment`, dan jalur `/uploads/training-kits` lama ditutup 404.

**Uji akseptansi** — `scripts/verify-production.ts` berjalan melawan server Next produksi sungguhan dan membuktikan readiness bertahap, provisioning + login MFA, atribut cookie, idempotensi formulir, consent beserta pencabutan, alur CRM, retry relay dan deduplikasi, integritas berkas unggahan 11 MB, serta transisi visibilitas aset. Cakupannya kuat; yang kurang hanyalah bukti bahwa ia pernah dijalankan (B-3).

---

## 6. Tindakan yang masih tersisa sebelum membuka trafik

Seluruh temuan yang dapat diselesaikan di dalam kode sudah diterapkan pada commit `d523f0b`. Yang berikut memerlukan akses host, kredensial, atau database produksi.

1. **Naikkan Node ke 26.13.1+ (seri 26) atau 24.22.3+ (seri 24)** di host build dan host runtime (B-1). Host audit memakai 26.13.0, dan gerbang runtime menolak boot pada versi itu.
2. **Selesaikan B-6 lebih dahulu**, lalu **push ke GitHub dan jalankan `.github/workflows/verify.yml` sampai hijau** (B-3). Push pertama ke repositori publik akan mempublikasikan matriks harga dan dokumen berpagar, jadi urutannya tidak boleh dibalik. Workflow memverifikasi `prisma migrate diff --exit-code`, uji restore PostgreSQL, dan `npm run test:production` — tiga bukti yang diwajibkan dokumen operasi dan belum pernah dihasilkan. Simpan hasilnya bersama commit sumber dan hash artefak.
3. **Susun environment produksi dari `.env.example`** (B-4): empat kunci 32 byte yang masing-masing dihasilkan terpisah, konfigurasi ingress, dua rahasia relay yang berbeda, `NEXT_PUBLIC_SITE_URL` HTTPS, dan `RTI_MIN_PUBLISHED_PROGRAMS`. Tetapkan `TOTP_ENCRYPTION_KEY` sebelum autentikator didaftarkan.
4. **Terapkan migrasi pada database produksi** (B-5), lalu `db:initialize` dan `db:provision-admin`. Rangkaian migrasi kini berisi tiga berkas; `20261122002000_content_version_unique` menyertakan penyesuaian data untuk nomor versi ganda yang mungkin sudah tersimpan.

   Jalur yang sudah dijalankan dan terbukti pada database lokal `db:push`, dan dapat diulang pada target: bandingkan lebih dahulu dengan `prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --script` untuk memastikan perbedaannya tepat sebesar migrasi yang belum diterapkan, lalu `prisma migrate resolve --applied 20261122000000_baseline`, lalu `npm run db:deploy`. Perlu dicatat bahwa `migrate diff` tidak membandingkan fungsi dan trigger; baseline hanya memuat objek yang dimodelkan Prisma sehingga perbandingan itu lengkap untuknya, tetapi `production_controls` memasang `prevent_audit_log_mutation()` beserta dua trigger `AuditLog` yang harus diperiksa terpisah lewat `pg_trigger`. Pada target produksi, ambil cadangan dan uji rangkaian ini pada restore lebih dahulu seperti pada dokumen operasi.
5. **Tetapkan `visibilityMode` harga secara eksplisit** sesuai keputusan komersial RTI, agar perilaku `/dokumen` tidak bergantung pada bawaan `REQUEST_ONLY`.
6. **Jalankan `npm run test:production`** pada staging dengan database `rti_verify`, lalu uji beban (atas dasar nol cache halaman), uji restore, dan latihan rotasi kredensial.
7. **Baru setelah itu** nyalakan `RTI_PUBLIC_INDEXING=1` dan catat persetujuan go-live beserta jalur eskalasi operator.
