# Audit Kesiapan Produksi — RTI Institute Platform

Tanggal audit: 22 November 2026
Lingkup: seluruh repositori di `C:\Users\THINKPAD\Downloads\RTIInstitute` (Next.js 16.4.6, React 19, Prisma 6.19.3 / PostgreSQL, 60 rute, 49 model, 14 enum).

**Putusan: BELUM siap dieksekusi di level produksi.** Mutu kode dan rancangan keamanannya tinggi dan sebagian besar kontrol produksi sudah terpasang, tetapi ada 5 penghambat rilis yang harus diselesaikan lebih dahulu. Tidak satu pun penghambat itu bersifat arsitektural — semuanya soal konfigurasi, bukti verifikasi, dan satu uji yang basi.

---

## 1. Hasil gerbang mutu yang dijalankan

| Perintah | Hasil |
|---|---|
| `npm run typecheck` | **LULUS** — bersih |
| `npm run lint` | **LULUS** — bersih |
| `npm run security:deps` (`npm audit --audit-level=high`) | **LULUS** — 0 kerentanan |
| `npm run build` | **LULUS** — exit 0, 60 rute terbangun |
| `npm test` | **GAGAL** — 22/23 lulus, 1 gagal (lihat B-2) |
| `npm run test:production` | **TIDAK DIJALANKAN** — butuh database `rti_verify` lokal + `RTI_VERIFY_TEST_DB=1` |
| `prisma migrate status` | **2 migrasi belum diterapkan** pada database kerja |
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

### H-3 Enam dokumen di halaman unduhan publik mengembalikan 403 pada konfigurasi bawaan produksi
`src/lib/cms/settings.ts:196` menetapkan `visibilityMode = "REQUEST_ONLY"` di produksi bila baris pengaturan `pricing` belum ada, sehingga `getPublicPriceMode()` mengembalikan `locked`. Rute `/downloads/[filename]` lalu menjawab 403 teks biasa untuk keenam dokumen berpagar — sementara `src/app/(public)/dokumen/page.tsx:99-130` menampilkan ketiga belas dokumen sebagai kartu unduhan yang identik, tanpa penanda pagar sama sekali. Pengunjung mengeklik DOC-01 sampai DOC-04, DOC-07, DOC-08 dan mendapat halaman galat telanjang. Tandai dokumen berpagar di UI dan arahkan ke alur permintaan, atau tetapkan `visibilityMode` secara eksplisit sebelum membuka trafik.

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

## 6. Urutan tindakan sebelum membuka trafik

1. Naikkan Node ke 26.13.1+ atau 24.22.3+ di host build dan runtime (B-1).
2. Perbaiki asersi berkas pada `tests/integration/catalog-consistency.test.ts` sehingga memisahkan dokumen berpagar dari dokumen publik dan tidak menuntut artefak yang di-gitignore (B-2).
3. Inisialisasi git, commit, jalankan `.github/workflows/verify.yml` sampai hijau, simpan hasil CI, hash artefak, dan commit sumber (B-3).
4. Susun environment produksi dari `.env.example`: empat kunci 32 byte yang berbeda, konfigurasi ingress, rahasia relay, `NEXT_PUBLIC_SITE_URL` HTTPS, `RTI_MIN_PUBLISHED_PROGRAMS`; buang tiga kunci basi (B-4).
5. Terapkan migrasi pada database target lewat jalur yang sesuai, lalu `db:initialize` dan `db:provision-admin` (B-5).
6. Lewatkan `/api/pricing/calculate` melalui `readPublicForm()` (H-1), seragamkan sembilan titik log (H-2), dan selesaikan tampilan dokumen berpagar di `/dokumen` (H-3).
7. Jalankan `npm run test:production` pada staging dengan `rti_verify`, lalu uji beban, uji restore, dan latihan rotasi kredensial.
8. Baru setelah itu nyalakan `RTI_PUBLIC_INDEXING=1` dan catat persetujuan go-live.
