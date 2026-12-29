# Dokumentasi Website PK IMM Kaizen

Dokumentasi resmi untuk website dan dashboard Pimpinan Komisariat IMM Kaizen. Repository ini hanya berisi dokumentasi. Kode aplikasi ada di repository terpisah: [PK-IMM-Kaizen/Kaizen-company-App](https://github.com/PK-IMM-Kaizen/Kaizen-company-App).

> Kondisi yang didokumentasikan: branch `main` repository aplikasi pada commit `3b9a6b2` dan kondisi database Production yang diperiksa read-only pada 29 Desember 2026. Lihat [CHANGELOG](CHANGELOG.md).

## Ringkasan proyek

Satu aplikasi web Next.js yang berisi:

- **Website publik**: profil organisasi, berita, agenda, kepengurusan, bidang, alumni, kontak.
- **Layanan publik**: pendaftaran Darul Arqam Dasar (DAD), kotak aspirasi, twibbon, katalog Kaizen Company (Ekowir).
- **Dashboard pengurus** berbasis role (`admin`, `superadmin`) untuk mengelola konten tanpa bantuan developer.

Teknologi utama: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4, Supabase (Auth, Postgres dengan RLS, Storage), hosting di Vercel.

## Navigasi dokumentasi

| No | Bagian | Untuk siapa | Isi |
|---|---|---|---|
| 01 | [Gambaran Proyek](docs/01-project-overview/README.md) | semua | tujuan, ruang lingkup, pengguna, status fitur |
| 02 | [Memulai](docs/02-getting-started/README.md) | developer baru | prasyarat, instalasi, environment, menjalankan lokal |
| 03 | [Arsitektur](docs/03-architecture/README.md) | developer | arsitektur, struktur repository, alur, integrasi |
| 04 | [Fitur](docs/04-features/README.md) | developer, pengurus | fitur publik, dashboard, hak akses, status |
| 05 | [Database](docs/05-database/README.md) | developer | tabel, relasi, migrasi, RLS, Storage |
| 06 | [API](docs/06-api/README.md) | developer | endpoint server, request, response, error |
| 07 | [Keamanan](docs/07-security/README.md) | developer, superadmin | prinsip dan panduan pengembangan yang aman |
| 08 | [Pengembangan](docs/08-development/README.md) | developer | workflow, konvensi, testing, Git, CI |
| 09 | [Deployment](docs/09-deployment/README.md) | maintainer | persiapan, environment Production, verifikasi |
| 10 | [Pemeliharaan](docs/10-maintenance/README.md) | maintainer, superadmin | troubleshooting, pemeliharaan, backup |
| 11 | [Panduan Pengunjung](docs/11-user-guide/README.md) | pengunjung, pengurus | langkah demi langkah dengan tangkapan layar |
| 12 | [UI/UX dan Design System](docs/12-ui-ux-design-system/README.md) | developer, desainer | token, komponen, pola, inkonsistensi, rekomendasi |
| 13 | [SEO](docs/13-seo/README.md) | developer, maintainer | metadata, sitemap, robots, JSON-LD, Search Console |
| 14 | [Keputusan Proyek](docs/14-project-decisions/README.md) | pemilik proyek | analisis dan rekomendasi untuk keputusan yang menunggu |
| 15 | [Status Verifikasi](docs/15-verification-status/README.md) | semua | apa yang sudah dan belum diverifikasi, status PR aplikasi |

Mulai dari mana:

- **Developer baru**: [01](docs/01-project-overview/README.md) → [02](docs/02-getting-started/README.md) → [03](docs/03-architecture/README.md) → [08](docs/08-development/README.md).
- **Pengurus (Admin/Super Admin)**: [Fitur dashboard](docs/04-features/dashboard.md).
- **Pengunjung**: [Panduan Pengunjung](docs/11-user-guide/README.md).
- **Pemilik proyek**: [Keputusan Proyek](docs/14-project-decisions/README.md) dan [Status Verifikasi](docs/15-verification-status/README.md).
- **Mengubah database**: [05](docs/05-database/README.md) lalu [07](docs/07-security/README.md).

## Label status

Setiap pernyataan penting diberi salah satu label berikut:

| Label | Arti |
|---|---|
| **Terkonfirmasi** | Sudah dicocokkan dengan kode di `main` dan/atau kondisi Production (read-only). |
| **Belum terverifikasi** | Belum ada bukti yang cukup. Jangan dijadikan acuan sebelum dicek. |
| **Direncanakan** | Belum diimplementasikan di `main` (misalnya masih berupa Pull Request terbuka). |
| **Perlu keputusan** | Membutuhkan keputusan pemilik proyek. |

## Batas isi repository ini

Repository ini **publik**. Karena itu repository ini tidak memuat kredensial, isi `.env`, data pribadi, backup, pemetaan objek Storage, laporan audit internal, atau detail kerentanan. Keamanan dijelaskan pada tingkat arsitektur dan panduan. Aturan lengkap ada di [CONTRIBUTING](CONTRIBUTING.md#apa-yang-tidak-boleh-masuk).

## Lisensi dan kontak

**Perlu keputusan:** lisensi dokumentasi belum ditetapkan ([analisis](docs/14-project-decisions/README.md#1-lisensi-dokumentasi)). Pertanyaan tentang dokumentasi diajukan lewat Issue di repository ini.
