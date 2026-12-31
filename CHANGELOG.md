# Changelog

Semua perubahan penting pada dokumentasi ini dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [3.5.1] — 2026-12-31

### Diperbaiki

- **E-Voting**: aturan firewall server LAN tidak lagi meminta profil Wi-Fi Private.

## [3.5.0] — 2026-12-31

### Diubah

- **E-Voting**: perintah kendali dan pemeriksaan server LAN, gladi di project staging, dan rujukan ke panduan serah terima kepengurusan.

## [3.4.0] — 2026-12-31

### Diubah

- **E-Voting** disesuaikan dengan PR #4 di repository `evoting-musykom`: deployment LAN dengan HTTPS (menggantikan pilihan Vercel dan HTTP), migrasi `0005`, pembatasan percobaan, log audit, batas foto 4 MB, statistik token, tes otomatis, backup, gangguan internet, gladi, dan troubleshooting.

## [3.3.0] — 2026-12-31

### Ditambahkan

- **Dokumentasi E-Voting**: kategori baru berisi 12 halaman tentang aplikasi pemungutan suara Musykom, disusun dari `main` `fecb4ac` di repository `evoting-musykom`. Isinya gambaran, panduan pemilih, panduan panitia, fitur, arsitektur, database, API, keamanan, pengembangan, deployment, pemeliharaan, serta keputusan dan riwayat.
- Beranda, README, dan panduan kontribusi menautkan dokumentasi E-Voting.

### Diubah

- Portal: sidebar desktop otomatis bergeser ke halaman aktif bila posisinya di luar layar.

## [3.2.0] — 2026-12-30

### Diubah

- Log aktivitas disesuaikan dengan Audit Logging Fase 1 dan 2 di aplikasi (merge `6fa703e`): log pengelolaan akun dan login, akses baca per role, sifat append-only, retensi 12 bulan, hash IP, dan endpoint ekspor CSV. Halaman: Database, ERD, API, Fitur, Fitur dashboard, Keamanan.

## [3.1.1] — 2026-12-30

### Dihapus

- Informasi operasional Production dari portal publik: kondisi backup dan ukuran data, angka batas login, status fitur keamanan yang belum aktif, status konfigurasi hosting dan Preview, status migrasi dan bucket di Production, status domain, dan daftar Pull Request terbuka.

### Diubah

- Backup & Recovery menjadi panduan umum tanpa kondisi Production.
- Status Verifikasi menjelaskan metode dan arti label, serta jenis informasi yang sengaja tidak dimuat di portal publik.
- Keputusan Proyek hanya memuat keputusan teknis yang aman dibahas publik.

## [3.1.0] — 2026-12-30

### Ditambahkan

- **ERD Database**: diagram keseluruhan dan per domain dari skema dan migrasi. Menampilkan foreign key aktual, relasi logis, rujukan Storage, kolom per tabel, dan RLS per tabel.
- **Backup & Recovery**: panduan backup database dan Storage, perbandingan strategi (biaya, RPO, RTO), prosedur pemulihan, dan validasi.
- **Panduan Administrator**: langkah kerja pengurus di dashboard, termasuk aturan unggah file per bucket.
- **Panduan Menulis Dokumentasi**: contoh hidup blok kode berbagai bahasa, diagram Mermaid, label status, dan komponen.
- Arsitektur: diagram deployment, diagram status data, dan alur administrator.
- Portal: tombol buka/tutup sidebar desktop, salin tautan judul, konten yang bisa dibuka, nomor baris dan sorotan baris kode, sumber diagram yang bisa disalin, dan pesan error diagram.
- Deploy otomatis ke GitHub Pages dari `main`, serta unit test plugin portal di CI.

### Diubah

- Hosting portal: GitHub Pages di `https://pk-imm-kaizen.github.io/Kaizen-company-Docs/`. Domain khusus masih menunggu keputusan.

## [3.0.0] — 2026-12-30

### Ditambahkan

- Portal dokumentasi interaktif berbasis Astro Starlight: pencarian global, mode gelap/terang, breadcrumb, daftar isi yang mengikuti scroll, dokumentasi terkait, umpan balik per halaman, dan halaman 404.
- Komponen interaktif: diagram Mermaid dengan zoom, checklist dengan progres tersimpan, tab, langkah bertahap, galeri tangkapan layar dengan zoom, dan badge label status.
- CI GitHub Actions: pemindaian secret dan data pribadi, cek tipe, serta build dengan validasi tautan dan anchor.
- Deployment §8: kebutuhan hosting portal. Portal belum dipublikasikan.

### Diubah

- Isi dipindahkan dari `docs/NN-topik/README.md` ke `src/content/docs/<topik>/`. Tautan antarhalaman memakai path portal.
- Dokumentasi diselaraskan dengan `main` aplikasi commit `ab7cb8b`: PR #5, #6, #7, dan #8 sudah di-merge. CSP kini ditegakkan, dan penghapusan berita, produk, atau pengurus ikut menghapus gambarnya di Storage.
- Keputusan §2: `SECURITY.md` organisasi dan *Private vulnerability reporting* ternyata sudah aktif. Draf `SECURITY.md` dihapus.
- Arti label status dipindah ke CONTRIBUTING.

## [2.1.0] — 2026-12-30

### Ditambahkan

- `docs/11-user-guide`: panduan pengunjung langkah demi langkah dengan 9 tangkapan layar Production. Nama orang disamarkan.
- `docs/12-ui-ux-design-system`: design system dari audit tampilan aktual, berisi token, komponen, pola, 15 inkonsistensi, dan rekomendasi.
- `docs/13-seo`: implementasi SEO dan panduan Google Search Console.
- `docs/14-project-decisions`: analisis dan rekomendasi untuk keputusan yang menunggu, ditambah draf `SECURITY.md` dan workflow CI (belum diterapkan).
- `docs/15-verification-status`: hasil verifikasi beserta bukti, akses yang tidak tersedia, dan status PR aplikasi #3–#8.

### Diubah

- Status "Belum terverifikasi" diperbarui berdasarkan pemeriksaan baca-saja 30 Des 2026:
  - Node.js 24.x;
  - dua kolom database tidak dipakai;
  - format twibbon.
- 05 Database dan 06 API: perubahan dari PR yang belum di-merge ditandai sebagai menunggu.

## [2.0.0] — 2026-12-29

Dokumentasi disusun ulang dari nol dan dicocokkan dengan implementasi aktual.

### Acuan

- Repository aplikasi `PK-IMM-Kaizen/Kaizen-company-App`, branch `main`, commit `3b9a6b2`.
- Pemeriksaan read-only database Production, 29 Desember 2026.

### Ditambahkan

- Struktur baru `docs/01-project-overview` sampai `docs/10-maintenance`.
- Dokumentasi fitur publik dan dashboard, matriks hak akses, daftar migrasi beserta status penerapannya.
- Dokumentasi 5 Route Handler API.
- Panduan keamanan tingkat arsitektur dan panduan mengubah database.
- `CONTRIBUTING.md` dan label status (Terkonfirmasi, Belum terverifikasi, Direncanakan, Perlu keputusan).

### Dihapus

- Folder `technical/` (PRD, Product Discovery, TSS, spesifikasi API, spesifikasi UI/UX, desain database, laporan audit SQL, dokumentasi hak akses database). Isinya tidak lagi sesuai implementasi atau memuat detail yang tidak layak dipublikasikan. Isi lama tetap tersedia di riwayat Git.

## [1.x] — sebelum 2026-12-29

Dokumentasi awal di folder `technical/`. Lihat riwayat Git.
