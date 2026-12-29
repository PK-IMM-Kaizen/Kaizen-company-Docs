# 13 — SEO dan Google Search Console

← [12 UI/UX dan Design System](../12-ui-ux-design-system/README.md) · Berikutnya: [14 Keputusan Proyek](../14-project-decisions/README.md)

Acuan:

- Kode `main` aplikasi commit `3b9a6b2`.
- Pemeriksaan HTML halaman Production, `robots.txt`, dan `sitemap.xml` pada 30 Des 2026.

## 1. Lokasi implementasi

| File | Isi |
|---|---|
| `src/lib/seo.ts` | konstanta situs (`SITE_URL`, nama, template judul, deskripsi, kata kunci), `buildMetadata()`, data terstruktur organisasi, breadcrumb |
| `src/app/layout.tsx` | metadata default: `metadataBase`, template judul, robots, ikon, meta verifikasi Google |
| `src/app/robots.ts` | `robots.txt` |
| `src/app/sitemap.ts` | `sitemap.xml` (revalidasi 3600 detik) |
| `src/app/opengraph-image.tsx` | gambar Open Graph default 1200 × 630 |
| `layout.tsx` atau `page.tsx` tiap halaman | memanggil `buildMetadata({ title, description, path, … })` |
| `src/components/common/JsonLd.tsx` | menyisipkan JSON-LD |

## 2. Metadata

**Terkonfirmasi** dari kode dan HTML Production:

| Elemen | Aturan |
|---|---|
| Domain kanonik | `https://www.imm-kaizen.org`. `https://imm-kaizen.org` dialihkan dengan status 308. |
| Title | Template `%s \| PK IMM Kaizen`. Beranda memakai judul default "Website Resmi PK IMM Kaizen - Fakultas Teknik UMSURA". Detail berita memakai judul artikel. |
| Description | Per halaman. Detail berita memakai ringkasan artikel. |
| Canonical | `alternates.canonical` = path halaman, diubah menjadi URL absolut oleh `metadataBase`. Detail berita memakai slug kanonik. |
| Open Graph | `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale` `id_ID`. `og:type` bernilai `website`, atau `article` untuk detail berita. Gambar default `/opengraph-image`; detail berita memakai gambar artikel. |
| Twitter | `summary_large_image` |
| Robots | default `index, follow`, dengan `max-image-preview: large` |
| `noindex` | `/login` dan seluruh area dashboard (`buildMetadata({ noIndex: true })`). `/dashboard` tanpa sesi dialihkan ke `/login` (307). Halaman 404 diberi `noindex`. |
| Bahasa | `<html lang="id">` |

Contoh halaman baru:

```ts
// src/app/(public)/contoh/layout.tsx
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
    title: 'Judul Halaman',
    description: 'Deskripsi 120–160 karakter yang menjelaskan isi halaman.',
    path: '/contoh',
})
```

## 3. robots.txt dan sitemap

`robots.txt` di Production (**Terkonfirmasi**):

```text
User-Agent: *
Allow: /
Disallow: /dashboard/
Disallow: /api/
Disallow: /login

Host: https://www.imm-kaizen.org
Sitemap: https://www.imm-kaizen.org/sitemap.xml
```

`sitemap.xml` berisi:

- 11 halaman statis: `/`, `/profil`, `/berita`, `/bidang`, `/kepengurusan`, `/kaizen-company`, `/daftar-dad`, `/alumni`, `/kontak`, `/aspirasi`, `/twibbon`.
- Semua berita berstatus `published` (`/berita/<slug>`), dengan `lastModified` dari tanggal asli berita.
- Total 18 URL pada 30 Des 2026.

Bila environment Supabase tidak tersedia saat build, sitemap hanya berisi halaman statis.

## 4. Data terstruktur (JSON-LD)

**Terkonfirmasi** di kode. Setiap halaman publik yang diperiksa memuat `application/ld+json`.

| Tipe schema.org | Dipakai untuk |
|---|---|
| `Organization` (`@id` `…/#organization`) | identitas organisasi, logo, alamat, `sameAs` Instagram |
| `WebSite` (`@id` `…/#website`) | situs |
| `BreadcrumbList` | jejak halaman |
| `NewsArticle` | detail berita |
| `CollectionPage`, `ItemList` | daftar berita |
| `AboutPage` | profil |
| `FAQPage` | pertanyaan umum |
| `WebPage`, `Person` | halaman lain dan penulis |

Data kontak organisasi di JSON-LD diambil dari `src/lib/seo.ts`. Bila kontak resmi berubah, perbarui file itu.

## 5. URL dan slug

- Detail berita: `/berita/<slug>`. Slug diisi pengurus di dashboard Berita.
- Bila tidak ada berita dengan slug itu dan parameternya berupa angka, halaman mencari berita berdasarkan `id`. Canonical tetap ke slug.
- Hanya berita `published` yang bisa diakses. Draft memberi status 404 sungguhan, bukan soft 404.
- Path statis memakai huruf kecil dan tanda hubung. Format slug berita bergantung pada isian pengurus; gunakan huruf kecil dan tanda hubung.

## 6. Indexability

| Halaman | Status |
|---|---|
| Halaman publik di sitemap | `index, follow`, canonical sesuai path. **Terkonfirmasi** untuk `/`, `/berita`, `/profil`, `/daftar-dad`, `/twibbon`, dan satu detail berita. |
| `/login` | `noindex, nofollow` |
| `/dashboard/*`, `/api/*` | diblokir di robots.txt; dashboard butuh login |
| 404 | `noindex` |

Temuan kecil:

- Halaman 404 memuat dua tag robots, yaitu `index, follow` dari layout dan `noindex` dari Next.js. Google memakai yang paling ketat (`noindex`), jadi dampaknya kecil. **Terkonfirmasi**.
- Domain `www.imm-kaizen.or.id` terdaftar di project Vercel, tetapi tidak merespons saat diperiksa 30 Des 2026. **Belum terverifikasi**: penyebabnya mungkin DNS. **Perlu keputusan:** pakai, alihkan, atau lepas domain itu.

## 7. Google Search Console

| Hal | Status |
|---|---|
| Meta `google-site-verification` | **Terkonfirmasi** terpasang di semua halaman (nilai tidak dicantumkan di sini) |
| Properti terdaftar dan terverifikasi | **Belum terverifikasi**. Akses Search Console tidak tersedia saat audit. Adanya meta tag belum membuktikan verifikasi berhasil. |
| Sitemap sudah dikirim | **Belum terverifikasi** |
| Status indeks dan Core Web Vitals | **Belum terverifikasi** |

### 7.1 Memverifikasi kepemilikan

Lakukan oleh pemilik domain. Perubahan DNS butuh persetujuan pemilik proyek.

**Cara A: properti domain (disarankan, mencakup `www` dan non-`www`).**

1. Buka Google Search Console, pilih **Tambahkan properti**, lalu **Domain**, dan isi `imm-kaizen.org`.
2. Salin record TXT yang diberikan Google.
3. Tambahkan record TXT itu di pengelola DNS domain.
4. Tunggu propagasi DNS (bisa beberapa jam), lalu klik **Verifikasi**.

**Cara B: properti awalan URL.**

1. Pilih **Awalan URL** dan isi `https://www.imm-kaizen.org/`.
2. Pilih metode **Tag HTML**. Bila kode di meta yang sudah terpasang sama dengan yang diberikan Google, klik **Verifikasi**.
3. Bila berbeda, ganti nilai `verification.google` di `src/app/layout.tsx` lewat Pull Request, lalu tunggu deploy Production.

### 7.2 Mengirim sitemap

1. Di properti yang sudah terverifikasi, buka **Sitemaps**.
2. Isi `sitemap.xml` (URL lengkap `https://www.imm-kaizen.org/sitemap.xml`), lalu klik **Kirim**.
3. Pastikan statusnya **Berhasil** dan jumlah URL yang ditemukan sesuai, yaitu sekitar 11 ditambah jumlah berita terbit.

### 7.3 Pemantauan rutin (bulanan)

1. **Halaman / Pengindeksan**: halaman yang tidak diindeks beserta alasannya.
2. **Core Web Vitals**: data lapangan HP dan desktop.
3. **Pemeriksaan URL**: untuk berita baru yang penting, minta pengindeksan.
4. **Tindakan manual** dan **Masalah keamanan**: pastikan kosong.

## 8. Pemeliharaan SEO

| Kejadian | Tindakan |
|---|---|
| Halaman publik baru | Pakai `buildMetadata()`, tambahkan ke `staticRoutes` di `src/app/sitemap.ts`, dan beri JSON-LD bila relevan |
| Halaman privat baru | Pakai `noIndex: true` dan tambahkan ke `disallow` di `robots.ts` bila perlu |
| Berita baru | Isi slug yang jelas, ringkasan, dan gambar. Sitemap otomatis diperbarui (maksimal 1 jam). |
| Mengganti slug berita | URL lama menjadi 404. Hindari mengganti slug berita yang sudah terindeks. |
| Domain berubah | Ubah `SITE_URL` di `src/lib/seo.ts`, tambahkan properti Search Console baru, dan kirim ulang sitemap |
