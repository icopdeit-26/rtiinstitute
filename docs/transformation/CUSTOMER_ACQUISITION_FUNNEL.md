# Funnel akuisisi

| Tahap | Aset | Ukuran |
|---|---|---|
| Awareness | Insight, regulasi, media sosial | Impresi dan klik Search Console |
| Interest | 13 landing page, academy | `view_academy`, `page_view` |
| Consideration | Program, flagship, planner | `view_program`, `search_program`, `download_catalog` |
| Lead | Konsultasi singkat, RFQ, WhatsApp | `start_inquiry`, `submit_inquiry`, `submit_rfq`, `generate_lead` |
| Proposal sampai retensi | Admin > Prospek | Tahap NEW, CONTACTED, QUALIFIED, QUOTE_SENT, NEGOTIATION, WON atau LOST, DELIVERED, RENEWAL_UPSELL |

Klik WhatsApp adalah niat, bukan lead. `generate_lead` hanya dikirim setelah server menerima formulir.

Konvensi UTM: `utm_source` (linkedin, instagram, youtube, tiktok, email), `utm_medium` (organic, video, newsletter, paid), `utm_campaign` (`2027-01-icofr`). Atribusi disimpan hanya setelah pengunjung menyetujui analitik.

**RTICORE:** belum diintegrasikan. Pemetaan yang disiapkan: referensi, sumber, jenis kebutuhan, institusi, kontak, tahap. Aktivasi memerlukan kontrak API dan otorisasi.
