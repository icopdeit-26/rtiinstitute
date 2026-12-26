# Optimasi konversi

Alur: pencarian organik, landing page, konsultasi, prospek terkualifikasi, proposal, negosiasi, klien.

| Langkah | Halaman | Pengukuran |
|---|---|---|
| Masuk | Landing page, program, artikel | `page_view` per slug |
| Minat | FAQ, program terkait, WhatsApp | `whatsapp_click` |
| Konsultasi | Formulir singkat empat isian di setiap landing page | `consultation_request`, `formSource` |
| Proposal | `/tna?tab=rfq` | `rfq_submit` |
| Kualifikasi | `/admin/prospek` | Tahap prospek |

## Diperbaiki
- Formulir dari `www` yang sebelumnya selalu ditolak.
- Prospek tercatat per landing page di dashboard, tanpa bergantung pada persetujuan cookie.
- Peristiwa prospek dari request tema dan HRD Planner.
- Enam landing page dengan formulir dan pesan WhatsApp sesuai topik.

## Terbuka
| Hal | Dampak | Pemilik |
|---|---|---|
| Notifikasi prospek ke tim (PR #23, saat ini konflik dengan `main`) | Prospek dapat terlambat dijawab | Pemilik |
| Janji waktu respons belum seragam di beberapa halaman | Ditangani PR #23 | Pemilik |
| Uji A/B | Belum bermakna sebelum ada trafik | Tim digital |

Tidak ada pop-up tambahan, penghitung mundur, atau isian wajib baru.
