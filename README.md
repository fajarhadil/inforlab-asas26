# InforLab — MTsN 1 Trenggalek (ASAS Ganjil 2026/2027)

> **Pahami Logika, Kuasai Data, Siap Tuntas ASAS.**

**InforLab** adalah ruang belajar web statis (tanpa login & tanpa proses build) untuk persiapan Asesmen Sumatif Akhir Semester (ASAS) Ganjil Tahun Pelajaran 2026/2027 mata pelajaran Informatika MTsN 1 Trenggalek.

## Cakupan 3 Kelas & Tautan Langsung

- **Kelas VII Reguler:** `#kelas/vii-reguler` (4 modul • 45 indikator kisi-kisi • 26 flashcard • simulator format e-mail & batas 25 MB • 32 soal latihan PG)
- **Kelas VII KBC (Buku Revisi):** `#kelas/vii-kbc` (4 modul • 45 indikator kisi-kisi • 25 flashcard • simulator mini spreadsheet live • 32 soal latihan PG)
- **Kelas VIII (Buku Vania Natali dkk.):** `#kelas/viii` (4 modul • 45 indikator kisi-kisi • 24 flashcard • 3 simulator interaktif: Mesin Fungsi, Lampu Biner & Oktal, Stack vs Queue • 32 soal latihan PG)

## Fitur Utama

1. **Dashboard Kesiapan Belajar (`localStorage`)** — Progres topik selesai & skor latihan tersimpan otomatis di browser tanpa login.
2. **Tabel Kisi-kisi Lengkap 45 Indikator** — Dapat disaring berdasarkan bentuk soal (PG/Uraian), Ranah Kognitif Bloom (C1–C4), maupun pencarian kata kunci.
3. **4 Mode Belajar per Topik** — Materi & Simulasi Interaktif, Peta Konsep vertikal, Kartu Flashcard bolak-balik, dan Panduan Uraian dengan kunci jawaban tersembunyi.
4. **Bank Latihan Analog Bertag Bloom** — 96 soal latihan pilihan ganda A/B/C/D dengan koreksi instan, pembahasan, dan tombol ulangi kuis.

## Struktur Proyek

- `index.html` — Halaman utama aplikasi.
- `assets/theme.css` — Sistem desain *Light Editorial Studio* responsif.
- `assets/registry.js` — Konfigurasi portal & daftar kelas.
- `assets/engine.js` — Routing, filter 45 kisi-kisi, flashcard, 5 simulator, & kuis.
- `data/kelas-7-reguler.js`, `data/kelas-7-kbc.js`, `data/kelas-8.js` — Bank materi & soal tiap kelas.
- `.nojekyll` — Penanda file statis murni untuk GitHub Pages.

## Cara Membuka & Upload ke GitHub Pages

- **Lokal:** klik dua kali `index.html` atau jalankan `python3 -m http.server 8000`.
- **GitHub Pages:** buat repo baru (misalnya `inforlab-asas26`), push seluruh isi folder ini ke branch `main`, lalu aktifkan **Settings → Pages → Branch `main` (`/root`)**.
