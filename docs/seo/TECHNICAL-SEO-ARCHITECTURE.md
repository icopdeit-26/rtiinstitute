# Arsitektur teknis SEO

## Alur permintaan
1. CDN Hostinger meneruskan permintaan ke Next.js.
2. `src/proxy.ts` mengalihkan `www` ke host kanonis (301, GET dan HEAD, `no-store`), lalu memasang CSP dan proteksi admin.
3. `next.config.ts` menangani pengalihan alamat umum dan versi Markdown beranda.
4. Halaman dirender di server. Seluruh konten penting ada di HTML awal.

## Komponen
| Berkas | Tugas |
|---|---|
| `src/lib/seo/metadata.ts` | Judul, deskripsi, canonical, Open Graph; memotong teks di batas kalimat |
| `src/lib/seo/program-copy.ts` | Judul, deskripsi, dan FAQ dari data program |
| `src/lib/seo/structured-data.ts` | JSON-LD |
| `src/lib/seo/sitemap.ts` | Indeks dan lima sitemap |
| `src/lib/seo/related.ts` | Halaman terkait |
| `src/lib/seo/publication.ts` | Izin pengindeksan |
| `src/lib/seo/admin-report.ts` | Data dashboard `/admin/seo` |
| `scripts/seo/audit.mjs`, `rules.mjs` | Perayap dan aturan audit |

## Keputusan
- **Sitemap dipecah per jenis halaman** agar cakupan pengindeksan program terbaca terpisah di Search Console. `changefreq` dan `priority` dihapus.
- **lastmod** hanya diisi dari `updatedAt` database atau tanggal artikel. Halaman yang isinya ada di kode tidak mencantumkannya.
- **URL dipertahankan.** Struktur konseptual `/training/`, `/consulting/`, dan `/insights/` disediakan sebagai pengalihan permanen, bukan pemindahan URL.
- **Tetap server-rendered per permintaan.** CSP memakai nonce unik sehingga HTML tidak dapat di-cache. Dengan LCP laboratorium 1,0-1,7 detik, mengubahnya belum sebanding dengan risikonya.
- **robots.txt bukan pengaman.** Admin dan API tetap dilindungi sesi dan RBAC.

## Pengalihan
| Dari | Ke |
|---|---|
| `www.rtiinstitute.id/*` | `rtiinstitute.id/*` |
| `/training`, `/pelatihan`, `/academy` | `/training-perbankan` |
| `/training/:slug` | `/pelatihan/:slug` |
| `/layanan`, `/solusi` | `/solusi-hrd-bank` |
| `/consulting` | `/layanan/consulting-advisory` |
| `/consulting/implementasi-icofr` | `/layanan/pendampingan-icofr` |
| `/insights`, `/insights/regulatory-radar` | `/insight`, `/regulasi` |
| `/learning-pathway`, `/jadwal-training`, `/topik` | `/pathway`, `/kalender`, `/regulasi` |
| `/program/{kode}`, `/flagship/{kode}` | Slug lengkap |

## Menjalankan audit
```bash
npm run test:seo -- --base http://127.0.0.1:3000 --origin https://rtiinstitute.id \
  --header "x-real-ip: 203.0.113.7" --json laporan.json --markdown laporan.md
```
Terhadap produksi, audit otomatis dibatasi 40 URL, satu permintaan pada satu waktu, dengan jeda 0,5 detik.
