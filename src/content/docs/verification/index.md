---
title: "Status Verifikasi"
description: "Apa yang sudah dan belum diverifikasi, beserta bukti dan status Pull Request aplikasi."
related: [decisions, development]
---

Ringkasan hal yang sudah dan belum diverifikasi, beserta buktinya.

Semua pemeriksaan bersifat **baca saja**. Tidak ada pengaturan Supabase, database, Storage, Vercel, DNS, atau Search Console yang diubah.

## 1. Hasil verifikasi

| # | Hal | Status | Hasil | Sumber bukti |
|---|---|---|---|---|
| 1 | Unggah foto alumni | **Terkonfirmasi** | Dashboard alumni mengunggah ke bucket `alumni_photos`, tetapi bucket itu **tidak ada** di Production. Tabel `alumni` berisi 0 baris. Unggahan foto alumni gagal sampai bucket dibuat. Tambah/ubah alumni **tanpa** foto tidak terdampak. | kode `src/app/(admin)/dashboard/alumni/page.tsx`; query read-only `storage.buckets` dan `public.alumni` (30 Des 2026) |
| 2 | Pendaftaran akun publik | **Terkonfirmasi** | Pengaturan Auth publik project: `disable_signup: true`. Provider yang aktif hanya email. Aplikasi tidak punya halaman signup; akun dibuat superadmin lewat `/api/users`. | endpoint pengaturan Auth publik (dibaca dengan anon key, tanpa mengubah apa pun); kode `src/app/api/users/route.ts` |
| 3a | Node.js di project (deklarasi) | **Terkonfirmasi** | `package.json` tanpa `engines`; tidak ada `.nvmrc` | repository aplikasi `main` |
| 3b | Node.js di deployment | **Terkonfirmasi** | Pengaturan project Vercel: Node.js `24.x`. Deployment Production untuk merge PR #5–#8 (terakhir commit `ab7cb8b`) berstatus berhasil. | pengaturan dan log build Vercel (read-only) |
| 3c | Deployment Protection | **Terkonfirmasi** | *Standard Protection* (`all_except_custom_domains`): Preview dan URL `*.vercel.app` butuh login Vercel. Domain custom publik. Tanpa password protection. | pengaturan project Vercel (read-only) |
| 4 | Jadwal backup Supabase | **Terkonfirmasi** | Halaman Backups: paket Free tidak menyertakan backup project. Tidak ada backup otomatis yang bisa dipulihkan. Rincian: [Backup & Recovery](/backup-recovery/). | dashboard Supabase → Database → Backups (dilihat saja) |
| 5 | Format unduhan twibbon | **Terkonfirmasi** (kode) | Video 1080 × 1350 (4:5), direkam 30 fps dari canvas. MP4 bila browser mendukung, selain itu WebM. Nama file `Twibbon-DAD-IMM-<waktu>.<ext>`. Diproses di browser. | `src/app/twibbon/page.tsx` |
| 5b | Format per browser | **Belum terverifikasi** | Bergantung dukungan `MediaRecorder`; tidak diuji di tiap browser | – |
| 6a | `profiles.superadmin` | **Terkonfirmasi** | Kolom `text not null default 'admin'`. Tidak dirujuk kode aplikasi, policy RLS, atau fungsi database. Hak akses ditentukan kolom `role`. Fungsi bisnis aslinya **tidak diketahui**: tidak ada bukti di migrasi atau kode. | skema dan `pg_policies`/`pg_proc` (read-only); `git grep`; komentar migrasi `20261228000200` |
| 6b | `dad_registrations.status_pembayaran` | **Terkonfirmasi** | Kolom `text not null default 'menunggu'`. Semua baris bernilai default. Tidak dirujuk kode, RLS, atau fungsi. Status pendaftaran memakai kolom `status` (`pending`/`verified`/`rejected`, dengan CHECK constraint). Fungsi bisnis aslinya **tidak diketahui**. | skema (read-only); komentar migrasi `20261210000000` |
| 7 | Pendaftaran DAD di Production | **Terkonfirmasi** | Halaman menampilkan "Pendaftaran belum dibuka" (30 Des 2026) | tangkapan layar [11 §5](/user-guide/#5-pendaftaran-dad) |
| 8 | SEO teknis | **Terkonfirmasi** | title, description, canonical, OG, robots, sitemap (18 URL), dan JSON-LD tampil di HTML Production | [13 SEO](/seo/) |
| 9 | Google Search Console | **Belum terverifikasi** | Meta verifikasi terpasang. Status properti tidak bisa dicek tanpa akses Search Console. | – |
| 10 | Domain `www.imm-kaizen.or.id` | **Belum terverifikasi** | Terdaftar di Vercel, tetapi tidak merespons | `curl` 30 Des 2026 |
| 11 | Tampilan HP | **Belum terverifikasi** (visual) | Menu berubah ke tombol Menu di bawah 1024 px (dari kode). Tangkapan layar HP tidak bisa diambil. | `src/components/common/Navbar.tsx` |
| 12 | Kanal pelaporan keamanan GitHub | **Terkonfirmasi** | *Private vulnerability reporting* aktif di repository aplikasi dan dokumentasi; `SECURITY.md` ada di repository `.github` organisasi | API GitHub (read-only), 30 Des 2026 |
| 13 | Backup Storage | **Terkonfirmasi** tidak ada | Tidak ada skrip, workflow, atau penyimpanan cadangan file. Backup database Supabase memang tidak mencakup isi file. | [Backup & Recovery](/backup-recovery/#b-backup-storage) |
| 14 | Scheduler backup | **Terkonfirmasi** tidak ada | `pg_cron` tidak terpasang; tidak ada cron Vercel; tidak ada workflow backup di GitHub | katalog database, repository aplikasi, API GitHub (read-only) |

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

Diaudit dan diproses 30 Des 2026. Setiap PR yang di-merge diuji gabungan di atas `main` sebelum merge:

- `npm test` 43/43;
- `tsc --noEmit` lulus;
- `next build` lulus dengan environment tiruan;
- tidak ada error ESLint baru pada file yang berubah.

Setiap merge memicu deployment Production yang berhasil, lalu diikuti smoke test: 13 halaman publik 200, halaman 404, redirect dashboard, `GET /api/auth/login`, penolakan origin asing di `/api/dad/register`, dan `/api/users` tanpa sesi 401.

| PR | Branch | Status | Merge | Isi | Dampak | Catatan |
|---|---|---|---|---|---|---|
| #5 fix(security): hardening DB O6, O7, O8 | `fix/db-hardening-o6-o7-o8` | **Merged** | `36bdb5a` | file migrasi `20261229000100_db_hardening`, rollback, uji | database: migrasi yang sama **sudah diterapkan** 29 Des 2026 (isi file identik); tidak ada perubahan kode | kondisi Production dicek ulang sebelum merge: default EXECUTE tetap dicabut, policy dan fungsi Storage tidak berubah |
| #7 docs(security): pisahkan dokumentasi publik dan internal (G6) | `docs/security-public-split` | **Merged** | `448a51f` | aturan publik/internal `docs/security/README.md`, `docs/internal/` di `.gitignore`, skrip dan tes penamaan objek DAD | tidak ada perubahan runtime | skrip hanya dijalankan manual |
| #8 fix(dashboard): hapus file Storage bersama barisnya (O9) | `fix/o9-storage-cleanup` | **Merged** | `c26d45a` | hapus gambar Storage saat berita, produk, atau pengurus dihapus | frontend dashboard; Storage | dicek: 0 gambar dipakai bersama oleh lebih dari satu baris; belum diuji dengan login dashboard |
| #6 fix(security): tegakkan CSP (O5) | `fix/csp-enforce` | **Merged** | `ab7cb8b` | header `Content-Security-Policy` ditegakkan | header HTTP | sebelum merge, sumber yang dimuat 13 halaman publik dan semua host gambar di database cocok dengan daftar izin. Sesudah deploy: 0 gambar rusak di 8 halaman yang dicek, peta Kontak dan video twibbon tetap tampil. Dashboard belum dicek dengan login. Rollback: ubah nama header ke `Content-Security-Policy-Report-Only`. |
| #4 fix(security): rate limit bersama lintas instance (O1–O3) | `fix/shared-rate-limit` | **Terbuka**, menunggu dependensi | – | penghitung batas bersama di database untuk login dan pendaftaran DAD | database: migrasi `20261229000000_shared_rate_limit` **belum diterapkan**; API: 429/503 | kode tetap berjalan tanpa migrasi (kembali ke batas per instance), tetapi perlindungannya baru aktif setelah migrasi. Menunggu persetujuan migrasi Production. |
| #3 docs(security): remediasi V1, audit akhir, penutupan O12/O15 | `docs/o15-closure` | **Terbuka**, diblokir | – | laporan audit internal dan skrip V1 | – | laporan internal tidak layak di repository publik; skrip dan tesnya sudah masuk lewat #7. Disarankan ditutup tanpa merge. |

Urutan merge: #5, #7, #8, lalu #6. CSP ditaruh terakhir agar bisa dibatalkan sendiri tanpa memengaruhi perubahan lain.

## 4. Klasifikasi item tertunda

Diperiksa ulang 30 Desember 2026, bukan disalin dari status lama.

| Klasifikasi | Arti |
|---|---|
| **CONFIRMED** | sudah diputuskan pemilik proyek |
| **VERIFIED** | sudah dibuktikan secara teknis |
| **RECOMMENDATION** | rekomendasi teknis, belum diputuskan |
| **PENDING DECISION** | menunggu keputusan pemilik proyek |
| **BLOCKED** | tidak dapat dilanjutkan tanpa akses atau izin |

### 4.1 Hal yang sebelumnya belum terverifikasi

| Hal | Klasifikasi | Kondisi |
|---|---|---|
| Unggah foto alumni dan bucket `alumni_photos` | **VERIFIED** | Bucket tidak ada di Production; kode tetap memakainya. Unggah foto alumni gagal. |
| Pendaftaran akun publik di Supabase Auth | **VERIFIED** | Signup publik dimatikan; hanya provider email |
| Versi Node.js | **VERIFIED** | Vercel memakai 24.x; repository aplikasi belum mendeklarasikan versi minimum |
| Vercel Deployment Protection | **VERIFIED** | Standard Protection |
| Jadwal backup Supabase | **VERIFIED** | Tidak ada (paket Free) |
| Format unduhan twibbon | **VERIFIED** (kode) | 1080 × 1350, MP4 atau WebM. Hasil per browser belum diuji. |
| Kolom `profiles.superadmin` | **VERIFIED** | Ada, tidak dipakai |
| Kolom `dad_registrations.status_pembayaran` | **VERIFIED** | Ada, tidak dipakai |

### 4.2 Keputusan

| Keputusan | Klasifikasi | Keterangan |
|---|---|---|
| Lisensi dokumentasi | **PENDING DECISION** | [§1](/decisions/#1-lisensi-dokumentasi) |
| `SECURITY.md` | **VERIFIED** | Sudah ada di tingkat organisasi |
| Kanal pelaporan keamanan | **VERIFIED** | *Private vulnerability reporting* aktif |
| Penanggung jawab keamanan dan target waktu respons | **PENDING DECISION** | [§2](/decisions/#2-securitymd-dan-kanal-pelaporan-keamanan) |
| Staging untuk Preview | **PENDING DECISION** | [§3](/decisions/#3-project-staging-untuk-vercel-preview) |
| Versi minimum Node.js | **RECOMMENDATION** | Deklarasikan Node.js 24 di `engines` dan `.nvmrc` ([§4](/decisions/#4-versi-minimum-nodejs)) |
| MFA untuk akun dashboard | **PENDING DECISION** | [§5](/decisions/#5-mfa-untuk-akun-dashboard) |
| CI repository aplikasi | **RECOMMENDATION** | Draf workflow di [Lampiran B](/decisions/#lampiran-b-draf-workflow-ci) |
| Penanganan error ESLint lama | **RECOMMENDATION** | [§7](/decisions/#7-penanganan-error-eslint-lama) |
| Masa simpan data pendaftar DAD | **PENDING DECISION** | [§8](/decisions/#8-masa-simpan-data-pendaftar-dad) |
| Backup database dan Storage | **PENDING DECISION** | [Backup & Recovery §E](/backup-recovery/#e-keputusan-yang-diperlukan) |
| Bucket `alumni_photos` | **PENDING DECISION** | Pembuatan bucket adalah perubahan Production |
| Domain `.or.id` | **BLOCKED** | Butuh akses pengelola DNS dan kepastian kepemilikan domain |
| Hosting portal dokumentasi | **VERIFIED** | GitHub Pages dari repository dokumentasi ([Deployment §8](/deployment/#8-hosting-portal-dokumentasi)). Domain khusus masih **PENDING DECISION**. |
| Migrasi PR #4 aplikasi | **PENDING DECISION** | Butuh persetujuan migrasi Production |
| Remediasi PR #3 aplikasi | **PENDING DECISION** | Tutup tanpa merge, hapus branch, dan minta GitHub membersihkan cache ref |

## 5. Konsistensi dokumentasi dengan kode

- Dokumentasi mengacu pada `main` commit `ab7cb8b` (30 Des 2026, setelah PR #5–#8). Pemeriksaan Production read-only dilakukan 29–30 Des 2026.
- Fitur dari PR terbuka hanya ditulis sebagai **Direncanakan** atau "menunggu merge", tidak sebagai fitur aktif.
- Bila `main` berubah, cek ulang tabel di atas dan perbarui [CHANGELOG](/changelog/).
