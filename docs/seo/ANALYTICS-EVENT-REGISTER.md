# Register peristiwa analitik

GA4: **NOT CONNECTED**. Kode aktif setelah `NEXT_PUBLIC_GA_MEASUREMENT_ID` diisi dan situs dibangun ulang. Tidak ada data yang dikirim sebelum pengunjung menyetujui analitik.

| Peristiwa | Dikirim ketika | Parameter | Konversi |
|---|---|---|---|
| `page_view` | Halaman publik dibuka | path | |
| `view_program`, `view_academy` | Detail dibuka | kode program atau slug academy | |
| `training_search` | Pencarian katalog berhenti diketik | ada kata kunci, jumlah filter | |
| `whatsapp_click` | Tautan wa.me diklik | posisi | Mikro |
| `click_consultation` | Tautan formulir konsultasi diklik | posisi | |
| `catalog_download` | Unduhan katalog diklik | nama berkas | Mikro |
| `start_inquiry`, `start_rfq` | Formulir mulai diisi | sumber | |
| `consultation_request` | Konsultasi diterima server | sumber, kebutuhan | Ya |
| `rfq_submit` | RFQ diterima server | jumlah program, format | Ya |
| `submit_request_proposal` | TNA atau HRD Planner diterima | asal | Ya |
| `submit_topic_request` | Request tema diterima | academy, format | Ya |
| `generate_lead` | Bersama setiap pengajuan yang berhasil | sumber, jenis | Ya, konversi utama |
| `training_registration` | Belum ada | Pendaftaran publik belum tersedia | |
| `video_engagement` | Belum ada | Belum ada video | |

Gunakan `generate_lead` sebagai satu-satunya konversi utama agar satu pengajuan tidak dihitung dua kali.

## Perubahan nama
`search_program`, `click_whatsapp`, `download_catalog`, `submit_inquiry`, dan `submit_rfq` diganti mengikuti daftar pada penugasan. GA4 belum terhubung, jadi tidak ada data lama yang terputus.

## Privasi
- Kunci seperti email, telepon, dan nama dibuang; nilai yang menyerupai email atau nomor telepon juga dibuang.
- Slug halaman publik diteruskan. Segmen URL yang bukan slug disamarkan menjadi `detail`.
- `query string` tidak pernah dikirim. Google Signals dan personalisasi iklan dimatikan.

## Mengaktifkan
1. Buat atau pakai properti GA4 yang ada, salin ID aliran web (`G-...`).
2. Isi `NEXT_PUBLIC_GA_MEASUREMENT_ID` di Hostinger, lalu build ulang.
3. Setujui analitik di situs, kirim satu konsultasi uji, dan periksa DebugView.
