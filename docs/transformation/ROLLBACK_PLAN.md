# Rollback

PR #19 tidak mengubah skema database, dependensi, environment, atau DNS.

1. Revert merge commit PR #19 lewat pull request; auto-deploy membangun versi sebelumnya.
2. Bila mendesak, deploy ulang build terakhir yang sehat dari hPanel.
3. Prospek yang sudah masuk tetap tersimpan. Prospek tanpa email tetap terbaca pada versi lama, tetapi tombol "Kirim email" kosong; gunakan tombol WhatsApp.
4. Pastikan `/api/health` menjawab ok dan kirim satu konsultasi uji.

Setelah rollback, URL `/pelatihan/*` dan `/layanan/*` menjadi 404. Bila sudah terindeks, tambahkan redirect ke `/training-perbankan`.
