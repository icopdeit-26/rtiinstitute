# Rencana perbaikan berkelanjutan

## Pemantauan
| Irama | Pemeriksaan | Cara | Status |
|---|---|---|---|
| Setiap jam | Ketersediaan, header keamanan, batas admin | `verify-live-seo.yml` | Aktif |
| Empat kali sehari | robots, sitemap, canonical, pengindeksan, pengalihan www | `verify-live-seo.yml` | Aktif; www dan sitemap baru berlaku setelah merge |
| Setiap PR | Perayapan penuh, Lighthouse, Playwright | `ui-acceptance.yml` | Aktif setelah merge |
| Mingguan | Kueri, cakupan indeks, konversi per halaman | Search Console, GA4, `/admin/seo` | BLOCKED: akses |
| Bulanan | Skor kematangan, pesaing, efektivitas artikel, visibilitas AI | Tim digital | Manual |

Tidak ada automasi yang menerbitkan konten atau mengubah layanan luar.

## Backlog
| Prioritas | Pekerjaan | Pemilik | Ketergantungan |
|---|---|---|---|
| P0 | Search Console, Bing Webmaster, dan kirim sitemap | Pemilik | Akses DNS atau variabel lingkungan |
| P0 | Selesaikan konflik dan merge PR #23 | Pemilik, Engineering | Persetujuan |
| P0 | Tutup PR #28 setelah PR #26 dan #27 digabung | Pemilik | Bagian yang berguna sudah ada di PR #27 |
| P1 | GA4 | Pemilik | ID aliran web |
| P1 | Tinjau tiga draf ICoFR dan enam landing page baru | Kurikulum | Ahli bernama |
| P1 | Perbarui regulasi pada 22 program | Kurikulum | |
| P1 | Silabus per sesi, 25 program prioritas | Kurikulum | |
| P1 | Terbitkan segmen Bank Syariah, BPR, dan BUMN | Pemilik | Tinjauan isi |
| P2 | Profil trainer dan schema Person | Pemilik | Izin tertulis |
| P2 | Jadwal kelas publik dan schema Event | Operasional | Jadwal nyata |
| P2 | Google Business Profile | Pemilik | Verifikasi alamat |
| P2 | Artikel AI, SRIA, dan operasional perbankan | Kurikulum | Peninjau |
| P3 | IndexNow untuk Bing | Engineering | Setelah Bing Webmaster aktif |

## Protokol visibilitas AI
Setiap awal bulan, ajukan pertanyaan yang sama di ChatGPT Search, Gemini, Copilot, Perplexity, dan Google AI Mode dari jendela privat berlokasi Indonesia. Catat tanggal, apakah RTI Institute disebut, URL yang dikutip, dan pesaing yang muncul.

1. Lembaga pelatihan perbankan di Indonesia untuk in-house training
2. Pelatihan ICoFR untuk bank
3. Konsultan implementasi ICoFR sesuai POJK 15/2024
4. Pelatihan CRMS OJK untuk bank
5. Pelatihan APU PPT tahunan untuk bank
6. Pelatihan anti-fraud POJK 12/2024
7. Pendampingan SRIA bank syariah POJK 4/2026
8. Pelatihan risk based internal audit bank
9. Branch manager development program bank
10. Cara menyusun risk control matrix ICoFR

Baseline: NOT VERIFIED.

## Target bisnis
Pertumbuhan trafik, impresi, dan CTR pada penugasan ditetapkan ulang setelah tersedia 28 hari data Search Console. Trafik bermerek dan tidak bermerek dilaporkan terpisah.
