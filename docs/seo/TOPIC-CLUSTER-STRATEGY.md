# Strategi klaster topik

Pola setiap klaster: halaman pilar, artikel pendukung, halaman komersial, lalu formulir. Tautan antarhalaman dihitung dari data (`src/lib/seo/related.ts`), bukan ditempel manual.

| No | Klaster | Pilar | Komersial | Artikel pendukung | Kekurangan |
|---|---|---|---|---|---|
| 1 | Banking Internal Audit | Belum | `/pelatihan/audit-internal-bank` | 1 terbit | Pilar, artikel RBIA |
| 2 | ICoFR | Draf | `/pelatihan/icofr`, `/layanan/pendampingan-icofr` | 1 terbit, 2 draf | Tinjauan ahli, templat RCM, video |
| 3 | Enterprise Risk Management | Belum | `/pelatihan/manajemen-risiko-bank` | 1 terbit | Pilar |
| 4 | Cybersecurity | Belum | `/pelatihan/cybersecurity-perbankan`, `/pelatihan/iso-27001` | 1 terbit | Pilar |
| 5 | Data Protection | Belum | `/pelatihan/uu-pdp` | 1 terbit | Artikel khusus |
| 6 | Artificial Intelligence | Belum | `/pelatihan/ai-untuk-perbankan` | 0 | Artikel tata kelola AI |
| 7 | Climate dan Sustainable Finance | Belum | `/pelatihan/climate-risk-management` | 1 terbit | Pilar |
| 8 | CRMS | Belum | `/pelatihan/crms` | 1 terbit | Artikel metodologi |
| 9 | SRIA | Belum | `/layanan/pendampingan-sria` | 0 | Artikel POJK 4/2026 |
| 10 | BCM dan BCP | Belum | `/pelatihan/iso-22301` | 1 terbit | Pilar |
| 11 | Banking Operations | Belum | `/academy/banking-operations-operational-excellence` | 0 | Landing page dan artikel |
| 12 | Leadership dan Human Capital | Belum | `/pelatihan/branch-manager-development-program` | 5 terbit | Pilar TNA |

Tambahan di luar daftar awal: APU PPT, anti-fraud, treasury, dan analisis kredit.

## Klaster ICoFR
| Isi | Status |
|---|---|
| Panduan ICoFR untuk bank (pilar) | Draf, `/admin/seo` |
| Perbedaan ELC, PLC, dan ITGC | Draf, `/admin/seo` |
| Cara menyusun Risk Control Matrix | Draf, `/admin/seo` |
| ToD dan ToE; penilaian defisiensi | Belum ditulis; sebagian dibahas di pilar |
| Templat RCM | Memerlukan berkas dari tim kurikulum |
| Video | Memerlukan produksi oleh RTI |

## Aturan
- Terbitkan pilar setelah paling sedikit dua artikel pendukung disetujui.
- Satu artikel menjawab satu pertanyaan dan menautkan satu halaman komersial utama.
- Jangan membuat halaman per tahun, kota, atau jabatan tanpa isi yang berbeda.
