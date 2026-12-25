# Rencana rollback

Perubahan ini tidak menyentuh skema database, data, dependensi, atau environment variable.

| Keadaan | Tindakan |
|---|---|
| Situs tidak terbuka atau berputar setelah deploy | Revert merge commit PR #26 di GitHub; Hostinger membangun ulang dari `main` |
| Masalah hanya pada halaman baru | Revert merge commit PR P1 |
| Build Hostinger gagal | Versi sebelumnya tetap melayani; perbaiki lewat PR baru |

```bash
git revert -m 1 <merge-commit>
```
Push hasil revert lewat PR sesuai perlindungan branch.

## Dampak sisa
- Peramban dapat mengingat pengalihan 301 dan 308. Seluruh tujuannya tetap berlaku pada versi lama, kecuali `/layanan/pendampingan-icofr` yang baru ada di PR P1.
- Sitemap kembali menjadi satu berkas di alamat yang sama. Sitemap anak yang sudah dikirim ke Search Console perlu dihapus manual.

## Bukti kesiapan
Revert diperiksa dengan `git revert --no-commit` pada kedua commit tanpa konflik. Pemulihan database diuji di setiap CI oleh workflow Verify release.
