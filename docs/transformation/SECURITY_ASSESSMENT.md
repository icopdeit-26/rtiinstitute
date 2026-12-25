# Keamanan

Pengerasan autentikasi, ingress, dan pemindaian otomatis dikerjakan pada PR #10 dan #11. Rincian temuan disimpan terpisah karena repositori ini publik.

| Pemeriksaan | Hasil |
|---|---|
| Pemindaian rahasia, npm audit, OSV, SBOM, Semgrep, permukaan produksi | PASS di CI pada PR #19 |
| Login, MFA, RBAC tujuh peran, sesi, pembatasan akses harga | PASS (`test:production`) |
| Formulir: origin, pembatasan laju, idempotensi, ukuran permintaan, persetujuan | PASS |
| Kolom baru: panjang dibatasi, jenis kebutuhan memakai daftar tetap, honeypot | PASS |
| Data pribadi pada analitik | Tidak dikirim; dijaga uji unit |
| Penetration test independen | NOT VERIFIED |
| Pemulihan cadangan database produksi | NOT VERIFIED; pemulihan pada database CI PASS |
