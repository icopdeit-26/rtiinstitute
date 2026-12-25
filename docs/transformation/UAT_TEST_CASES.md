# Kasus uji

Prasyarat T-01 sampai T-14: build produksi, PostgreSQL 16 atau 17 dengan katalog awal, ingress HTTPS uji. Bukti ada di UAT_EVIDENCE_REGISTER.

| ID | Acuan | Kasus | Langkah | Hasil diharapkan | Status |
|---|---|---|---|---|---|
| T-01 | WS04 | Tidak ada overflow pada 15 lebar | Buka setiap rute, ubah lebar | scrollWidth sama dengan lebar layar | PASS |
| T-02 | WS12 | WCAG A dan AA otomatis | Jalankan axe pada dua lebar | 0 pelanggaran | PASS |
| T-03 | WS14 | Login admin dan MFA | Kata sandi salah, benar, lalu kode | Hanya kode benar yang masuk | PASS |
| T-04 | WS05 | Tautan internal | Ambil semua tautan beranda, menu, footer | Semua HTTP 200 | PASS |
| T-05 | WS03 | Isi beranda | Periksa judul dan bagian inti | Semua terlihat | PASS |
| T-06 | WS14 | Pencari program | Pilih level, isi kata kunci | Katalog terfilter | PASS |
| T-07 | WS04 | Navigasi dan target sentuh | Buka menu, tekan Escape, ukur tombol | Minimal 44 px | PASS |
| T-08 | WS07 | Pesan WhatsApp kontekstual | Buka program lalu pindah halaman | Topik mengikuti halaman | PASS |
| T-09 | WS07 | Konsultasi dengan nomor WhatsApp | Isi kontak salah, lalu benar | Galat jelas, lalu nomor referensi | PASS |
| T-10 | WS14 | RFQ, TNA, tema khusus | `test:production` | Tersimpan sekali walau dikirim ulang | PASS |
| T-11 | WS07 | Bot dan kontak tidak valid | Isi kolom jebakan; kontak acak | HTTP 400 | PASS |
| T-12 | WS08 | Metadata 13 landing page | Ambil HTML | Judul unik, canonical, JSON-LD valid | PASS |
| T-13 | WS10 | Taksonomi peristiwa | Uji unit | Tanpa data pribadi; klik terpisah dari lead | PASS |
| T-14 | WS14 | RBAC tujuh peran | `test:production` | Akses sesuai peran | PASS |
| T-15 | WS17 | Formulir di produksi | Kirim satu konsultasi nyata | Muncul di Admin > Prospek dan notifikasi terkirim | NOT VERIFIED |
| T-16 | WS17 | Reset kata sandi dan SMTP produksi | Minta tautan, buka, masuk dengan MFA | Berhasil | NOT VERIFIED |
| T-17 | WS05 | Googlebot asli | URL Inspection | Halaman dapat diambil | PASS untuk beranda |
| T-18 | WS10 | Peristiwa di GA4 | DebugView | Peristiwa diterima | BLOCKED |
