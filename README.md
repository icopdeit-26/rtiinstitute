# RTI Institute — Learning Commerce & AI Sales Platform

Platform web **RTI Institute (Riset Teknologi Indonesia)** menggunakan Next.js dan PostgreSQL. Rilis katalog dan panel admin mengikuti [panduan operasi produksi](docs/deployment-production.md).

## Fitur Utama Fase 1
- **Storefront Publik (`rtiinstitute.id`)**:
  - Beranda dinamis berbasis Page Builder (Hero Carousel dengan tombol Pause + pencarian autosuggest, 10 Segment Tiles, Angka Faktual Katalog, 12 Academy Carousel dengan latar adaptif, 15 Flagship Carousel dengan expand 4-tahap Learning Journey, 8 Hot Topics 2027, Tangga Kemitraan 4 Tahap, Contoh Deliverable Terverifikasi, Final CTA).
  - **Program Explorer (`/program`)**: pencarian & filter faset (academy, level, format, segmen, regulasi, flagship), URL filter dapat dibagikan, tampilan Grid/List, dan **Bandingkan hingga 3 program berdampingan**.
  - **Detail Program (`/program/[code]-[slug]`)**: seluruh 25 elemen katalog, kalkulator titik impas In-House vs Publik, jalur Pathway, program terkait, redirect 301 otomatis bila slug berubah, serta JSON-LD `Course` + `Offer` + `BreadcrumbList`.
  - **12 Academy**, **15 Flagship (Opsi A/B/C)**, **15 Learning Pathway**, **8 Hot Topics 2027**, **10 Solusi per Industri**, **Harga & Paket (termasuk 5 Paket Annual Learning Partnership dengan efisiensi 6–21%)**, **Tentang**, **Kontak & QR WhatsApp**, dan **Kebijakan Privasi (UU No. 27/2022 PDP)** dengan pencatatan consent granular.
- **Single Source of Truth Pricing Engine (`src/lib/pricing/engine.ts`)**:
  - Satu service `calculatePricing()` dipakai konsisten untuk kartu program, detail, kalkulator, keranjang penawaran, dan API.
- **Panel Admin Inti (`/admin`)**:
  - Login dengan **2FA TOTP wajib**, **RBAC 7 peran**, dan **Audit Log immutable**.
  - Manajemen Katalog 306 program (Draft → Review → Publish, riwayat versi & rollback, duplikasi, 301 redirect otomatis, dan **Importer Excel Idempoten** untuk `04_Master_Program_Pricing_Calendar_2027.xlsx`).
  - Manajemen Harga dengan **Simulasi Dampak Perubahan Harga** sebelum publish.
  - Page Builder Beranda, Manajemen 10 Segmen, dan Editor Parameter Global & Tema (zero hardcoding).
  - Portal `/admin/prospek` untuk mengelola pengajuan publik, status tindak lanjut, pengiriman ulang notifikasi yang gagal, dan pencabutan persetujuan sesuai wewenang.

## Menjalankan Proyek Secara Lokal

1. Gunakan Node.js seri 24 LTS minimal 24.22.3, atau seri 26 minimal 26.13.1. Salin `.env.example` ke `.env` dan gunakan database lokal khusus pengembangan.
2. Pasang dependensi dan buat Prisma Client.
   ```bash
   npm ci --ignore-scripts --engine-strict
   npm run db:generate
   ```
3. Siapkan PostgreSQL lokal. Untuk pengembangan dengan PGlite, jalankan proses ini di terminal terpisah.
   ```bash
   npm run db:local
   ```
4. Jalankan `npm run db:deploy` pada PostgreSQL lokal untuk menggunakan migrasi berversi. Jika memakai PGlite, jalankan `npm run db:push` untuk menyiapkan skema. Isi katalog pengembangan.
   ```bash
   npm run db:seed
   ```
5. Jika perlu menguji admin, siapkan akun dan autentikator dengan `npm run db:provision-admin` mengikuti [langkah provisioning](docs/deployment-production.md#akun-staf-dan-autentikator). Jalankan aplikasi.
   ```bash
   npm run dev
   ```
6. Buka `http://localhost:3000` untuk situs publik atau `http://localhost:3000/admin/login` untuk panel admin.

## Impor File Excel Katalog 2027

Gunakan UI `/admin/katalog` atau CLI untuk memvalidasi `04_Master_Program_Pricing_Calendar_2027.xlsx`. CLI membuat pratinjau secara default. Periksa laporan sebelum menambahkan `--apply`. Kesalahan baris membatalkan transaksi impor.

```bash
npm run db:import:excel -- ./04_Master_Program_Pricing_Calendar_2027.xlsx
npm run db:import:excel -- ./04_Master_Program_Pricing_Calendar_2027.xlsx --apply
```

## Pengujian

Gunakan PostgreSQL lokal yang sudah dimigrasi dan berisi data sintetis atau katalog pengembangan. Workflow [Verify release](.github/workflows/verify.yml) membuat database sementara dan menjalankan seluruh rangkaian.

```bash
npm run security:deps
npm run lint
npm test
npm run typecheck
npm run build
npm run test:production
```
