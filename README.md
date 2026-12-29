# Dokumentasi Website PK IMM Kaizen

Portal dokumentasi resmi untuk website dan dashboard Pimpinan Komisariat IMM Kaizen. Repository ini hanya berisi dokumentasi. Kode aplikasi ada di repository terpisah: [PK-IMM-Kaizen/Kaizen-company-App](https://github.com/PK-IMM-Kaizen/Kaizen-company-App).

> Kondisi yang didokumentasikan: branch `main` repository aplikasi pada commit `ab7cb8b` (30 Desember 2026) dan kondisi Production yang diperiksa read-only pada 29–30 Desember 2026. Lihat [CHANGELOG](CHANGELOG.md).

## Membaca dokumentasi

Dokumentasi berbentuk portal web (Astro Starlight) dengan pencarian, mode gelap/terang, dan diagram interaktif. Alamat publik portal belum ditetapkan ([Deployment §8](src/content/docs/deployment/index.mdx#8-hosting-portal-dokumentasi)). Sementara itu:

- Baca langsung di GitHub, mulai dari [`src/content/docs/`](src/content/docs/).
- Atau jalankan secara lokal:

  ```bash
  npm ci
  npm run dev   # http://localhost:4321
  ```

## Isi

| Bagian | Untuk siapa | File |
|---|---|---|
| Gambaran Proyek | semua | [overview](src/content/docs/overview/index.md) |
| Memulai | developer baru | [getting-started](src/content/docs/getting-started/index.mdx) |
| Panduan Pengunjung | pengunjung, pengurus | [user-guide](src/content/docs/user-guide/index.mdx) |
| Fitur publik dan dashboard | developer, pengurus | [features](src/content/docs/features/index.md) |
| UI/UX dan Design System | developer, desainer | [design-system](src/content/docs/design-system/index.md) |
| SEO | developer, maintainer | [seo](src/content/docs/seo/index.md) |
| Arsitektur | developer | [architecture](src/content/docs/architecture/index.md) |
| Database | developer | [database](src/content/docs/database/index.md) |
| API | developer | [api](src/content/docs/api/index.md) |
| Keamanan | developer, superadmin | [security](src/content/docs/security/index.md) |
| Pengembangan | developer | [development](src/content/docs/development/index.md) |
| Deployment | maintainer | [deployment](src/content/docs/deployment/index.mdx) |
| Pemeliharaan | maintainer, superadmin | [maintenance](src/content/docs/maintenance/index.md) |
| Keputusan Proyek | pemilik proyek | [decisions](src/content/docs/decisions/index.md) |
| Status Verifikasi | semua | [verification](src/content/docs/verification/index.md) |

Arti label **Terkonfirmasi**, **Belum terverifikasi**, **Direncanakan**, dan **Perlu keputusan**: [CONTRIBUTING](CONTRIBUTING.md#label-status).

## Batas isi repository ini

Repository ini **publik**. Repository ini tidak memuat kredensial, isi `.env`, data pribadi, backup, pemetaan objek Storage, laporan audit internal, atau detail kerentanan. Aturan lengkap: [CONTRIBUTING](CONTRIBUTING.md#apa-yang-tidak-boleh-masuk).

## Lisensi dan kontak

**Perlu keputusan:** lisensi dokumentasi belum ditetapkan ([analisis](src/content/docs/decisions/index.md#1-lisensi-dokumentasi)). Pertanyaan tentang dokumentasi diajukan lewat Issue di repository ini.
