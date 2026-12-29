# 15 — Status Verifikasi

← [14 Keputusan Proyek](../14-project-decisions/README.md) · Kembali ke [navigasi](../../README.md)

Ringkasan hal yang sudah dan belum diverifikasi, beserta buktinya.

Semua pemeriksaan bersifat **baca saja**. Tidak ada pengaturan Supabase, database, Storage, Vercel, DNS, atau Search Console yang diubah.

## 1. Hasil verifikasi

| # | Hal | Status | Hasil | Sumber bukti |
|---|---|---|---|---|
| 1 | Unggah foto alumni | **Terkonfirmasi** | Dashboard alumni mengunggah ke bucket `alumni_photos`, tetapi bucket itu **tidak ada** di Production. Tabel `alumni` berisi 0 baris. Unggahan foto alumni gagal sampai bucket dibuat. Tambah/ubah alumni **tanpa** foto tidak terdampak. | kode `src/app/(admin)/dashboard/alumni/page.tsx`; query read-only `storage.buckets` dan `public.alumni` (30 Des 2026) |
| 2 | Pendaftaran akun publik | **Terkonfirmasi** | Pengaturan Auth publik project: `disable_signup: true`. Provider yang aktif hanya email. Aplikasi tidak punya halaman signup; akun dibuat superadmin lewat `/api/users`. | endpoint pengaturan Auth publik (dibaca dengan anon key, tanpa mengubah apa pun); kode `src/app/api/users/route.ts` |
| 3a | Node.js di project (deklarasi) | **Terkonfirmasi** | `package.json` tanpa `engines`; tidak ada `.nvmrc` | repository aplikasi `main` |
| 3b | Node.js di deployment | **Terkonfirmasi** | Pengaturan project Vercel: Node.js `24.x`. Deployment Production terakhir (commit `3b9a6b2`) dibangun dengan Next.js 16.5.1. | pengaturan dan log build Vercel (read-only) |
| 3c | Deployment Protection | **Terkonfirmasi** | *Standard Protection* (`all_except_custom_domains`): Preview dan URL `*.vercel.app` butuh login Vercel. Domain custom publik. Tanpa password protection. | pengaturan project Vercel (read-only) |
| 4 | Jadwal backup Supabase | **Terkonfirmasi** | Halaman Backups: paket Free tidak menyertakan backup project. Tidak ada backup otomatis yang bisa dipulihkan. | dashboard Supabase → Database → Backups (dilihat saja) |
| 5 | Format unduhan twibbon | **Terkonfirmasi** (kode) | Video 1080 × 1350 (4:5), direkam 30 fps dari canvas. MP4 bila browser mendukung, selain itu WebM. Nama file `Twibbon-DAD-IMM-<waktu>.<ext>`. Diproses di browser. | `src/app/twibbon/page.tsx` |
| 5b | Format per browser | **Belum terverifikasi** | Bergantung dukungan `MediaRecorder`; tidak diuji di tiap browser | – |
| 6a | `profiles.superadmin` | **Terkonfirmasi** | Kolom `text not null default 'admin'`. Tidak dirujuk kode aplikasi, policy RLS, atau fungsi database. Hak akses ditentukan kolom `role`. Fungsi bisnis aslinya **tidak diketahui**: tidak ada bukti di migrasi atau kode. | skema dan `pg_policies`/`pg_proc` (read-only); `git grep`; komentar migrasi `20261228000200` |
| 6b | `dad_registrations.status_pembayaran` | **Terkonfirmasi** | Kolom `text not null default 'menunggu'`. Semua baris bernilai default. Tidak dirujuk kode, RLS, atau fungsi. Status pendaftaran memakai kolom `status` (`pending`/`verified`/`rejected`, dengan CHECK constraint). Fungsi bisnis aslinya **tidak diketahui**. | skema (read-only); komentar migrasi `20261210000000` |
| 7 | Pendaftaran DAD di Production | **Terkonfirmasi** | Halaman menampilkan "Pendaftaran belum dibuka" (30 Des 2026) | tangkapan layar [11 §5](../11-user-guide/README.md#5-pendaftaran-dad) |
| 8 | SEO teknis | **Terkonfirmasi** | title, description, canonical, OG, robots, sitemap (18 URL), dan JSON-LD tampil di HTML Production | [13 SEO](../13-seo/README.md) |
| 9 | Google Search Console | **Belum terverifikasi** | Meta verifikasi terpasang. Status properti tidak bisa dicek tanpa akses Search Console. | – |
| 10 | Domain `www.imm-kaizen.or.id` | **Belum terverifikasi** | Terdaftar di Vercel, tetapi tidak merespons | `curl` 30 Des 2026 |
| 11 | Tampilan HP | **Belum terverifikasi** (visual) | Menu berubah ke tombol Menu di bawah 1024 px (dari kode). Tangkapan layar HP tidak bisa diambil. | `src/components/common/Navbar.tsx` |
| 12 | Kanal pelaporan keamanan GitHub | **Belum terverifikasi** | Pengaturan organisasi GitHub tidak diperiksa | – |

## 2. Akses yang tidak tersedia atau sengaja tidak dipakai

| Akses | Akibat |
|---|---|
| Google Search Console | Status verifikasi, indeks, dan Core Web Vitals belum diketahui |
| Pengelola DNS domain | Penyebab `www.imm-kaizen.or.id` tidak merespons belum diketahui |
| Browser di ukuran HP | Tidak ada tangkapan layar tampilan HP |
| Uji kirim formulir di Production | Sengaja tidak dilakukan agar tidak membuat data palsu (DAD tertutup; aspirasi tidak diuji) |
| Dashboard aplikasi (login) | Tidak dipakai. Dokumentasi dashboard berasal dari kode. |
| Pengaturan keamanan organisasi GitHub | Tidak diperiksa |

## 3. Status Pull Request aplikasi #3–#8

Diperiksa 30 Des 2026. **Semua masih OPEN dan belum di-merge ke `main`.** Isinya belum menjadi fitur aktif, kecuali migrasi database PR #5 yang sudah dijalankan manual di Production.

| PR | Branch | Tujuan | Dampak database | Dampak API | Dampak keamanan | Dokumen yang diperbarui setelah merge |
|---|---|---|---|---|---|---|
| #3 docs(security): remediasi V1, audit akhir, penutupan O12/O15 | `docs/o15-closure` | dokumentasi internal remediasi, skrip dan tes penamaan objek Storage DAD | tidak ada migrasi | tidak ada | dokumen internal; perlu ditinjau sebelum masuk repository publik | 08 (daftar PR) |
| #4 fix(security): rate limit bersama lintas instance (O1–O3) | `fix/shared-rate-limit` | pembatasan percobaan login dan pendaftaran DAD berlaku sama di semua instance server | migrasi `20261229000000_shared_rate_limit` (tabel penghitung di schema `private` dan fungsi `rate_limit_*`); **belum diterapkan** di Production | `/api/auth/login` dan `/api/dad/register`: response **429** saat batas tercapai dan **503** saat layanan login bermasalah | memperkuat pembatasan percobaan | [05 §7](../05-database/README.md#7-migrasi), [06](../06-api/README.md), 09 §4 |
| #5 fix(security): hardening DB O6, O7, O8 | `fix/db-hardening-o6-o7-o8` | pelaku di log diambil dari sesi, hak EXECUTE default dicabut, batas ukuran dan tipe bucket konten | migrasi `20261229000100_db_hardening`: **sudah diterapkan** di Production; file belum ada di `main` | tidak ada | memperkuat database | [05 §7](../05-database/README.md#7-migrasi) (hapus catatan "belum di `main`") |
| #6 fix(security): tegakkan CSP (O5) | `fix/csp-enforce` | Content Security Policy dari mode laporan menjadi ditegakkan | tidak ada | tidak ada; header respons berubah | browser memblokir sumber di luar daftar | 07, 09 §6 (cek konsol browser setelah deploy) |
| #7 docs(security): pisahkan dokumentasi publik dan internal (G6) | `docs/security-public-split` | memindahkan dokumen keamanan rinci keluar dari repository publik | tidak ada | tidak ada | mengurangi informasi sensitif di repository publik | 07 |
| #8 fix(dashboard): hapus file Storage bersama barisnya (O9) | `fix/o9-storage-cleanup` | menghapus berita, produk, atau pengurus juga menghapus gambarnya di Storage | tidak ada | tidak ada (lewat Supabase client) | mengurangi file yatim | [04 dashboard](../04-features/dashboard.md), 10 |

Catatan urutan: PR #4 membutuhkan migrasinya diterapkan **sebelum** kodenya aktif di Production. Ikuti [09 Deployment §4](../09-deployment/README.md#4-prosedur-migrasi-database).

## 4. Konsistensi dokumentasi dengan kode

- Dokumen 01–10 mengacu pada `main` commit `3b9a6b2`. Dokumen 11–15 diperiksa pada 30 Des 2026 terhadap commit yang sama, karena `main` belum berubah.
- Fitur dari PR terbuka hanya ditulis sebagai **Direncanakan** atau "menunggu merge", tidak sebagai fitur aktif.
- Bila `main` berubah, cek ulang tabel di atas dan perbarui [CHANGELOG](../../CHANGELOG.md).
