# Design system

Sumber: `src/app/globals.css` dan `design-sheets/`. Kelas `fx-*` adalah lapisan yang dipakai untuk halaman baru.

- **Warna.** Navy `#0B1F3A`, royal `#1B4B8A`, emas `#D4B474` dan `#7E5F22` untuk teks. Palet biru muda yang diusulkan dievaluasi dan tidak dipakai: logo resmi berwarna jingga dan kuning, sehingga navy dengan emas lebih dekat dengan logo dan sudah aktif di produksi.
- **Tipografi.** Fraunces untuk judul, Plus Jakarta Sans untuk isi. Teks isi halaman baru 16 px.
- **Bentuk.** `fx-hero`, `fx-photo`, dan `fx-panel` memakai lengkung asimetris; `fx-hex` memakai heksagon dari logo.
- **Daftar.** `fx-row` (garis tipis) menggantikan kartu untuk daftar tautan.
- **Tombol.** `PillLink`: satu tombol utama per bagian (`gold` di atas navy, `navy` di atas terang), selebihnya `outline` atau tautan teks.
- **Formulir.** `fx-field`, tinggi 48 px, teks 16 px agar iOS tidak memperbesar halaman.
- **Aksesibilitas.** Fokus terlihat, target sentuh 44 px, dan `prefers-reduced-motion` dihormati.

Sisa pekerjaan: halaman lama seperti `/harga`, `/tentang`, dan `/in-house-training-perbankan` masih memakai kartu dan teks 12 px.
