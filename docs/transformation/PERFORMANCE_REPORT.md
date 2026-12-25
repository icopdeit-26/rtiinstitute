# Performa

Pengukuran laboratorium di GitHub Actions, Lighthouse mobile, median tiga kali, commit PR #19 pertama.

| Halaman | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Beranda | 100 | 100 | 100 | 100 | 1,4 s | 0 | 60 ms |
| Program | 97 | 100 | 100 | 100 | 2,5 s | 0 | 110 ms |
| Kontak | 100 | 100 | 100 | 100 | 1,0 s | 0 | 40 ms |

Desktop, beranda, satu kali, mesin lokal: Performance 100.

Pada mesin lokal dua inti yang juga menjalankan server, skor mobile lebih rendah (82–88) karena TBT; angka CI dipakai sebagai acuan. LCP halaman Program tepat di batas 2,5 s dan perlu dipantau.

INP dan Core Web Vitals lapangan: NOT VERIFIED, belum ada data pengguna nyata.
