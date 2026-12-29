---
title: "Keputusan Proyek yang Menunggu"
description: "Analisis dan rekomendasi untuk keputusan proyek yang menunggu."
related: [verification, deployment, security]
---

Dokumen ini berisi analisis dan rekomendasi teknis. **Belum ada satu pun keputusan yang diambil.** Semua butir berstatus **Perlu keputusan** sampai pemilik proyek memutuskan.

Kondisi dicek pada 29–30 Des 2026:

- kode `main` aplikasi commit `ab7cb8b`;
- pengaturan project Vercel (read-only);
- halaman Backups Supabase (read-only).

Perkiraan biaya bersifat umum. Cek harga resmi penyedia sebelum memutuskan.

Daftar keputusan:

1. [Lisensi dokumentasi](#1-lisensi-dokumentasi)
2. [SECURITY.md dan kanal pelaporan keamanan](#2-securitymd-dan-kanal-pelaporan-keamanan)
3. [Project staging untuk Vercel Preview](#3-project-staging-untuk-vercel-preview)
4. [Versi minimum Node.js](#4-versi-minimum-nodejs)
5. [MFA untuk akun dashboard](#5-mfa-untuk-akun-dashboard)
6. [Lint dan automated test di CI](#6-lint-dan-automated-test-di-ci)
7. [Penanganan error ESLint lama](#7-penanganan-error-eslint-lama)
8. [Masa simpan data pendaftar DAD](#8-masa-simpan-data-pendaftar-dad)
9. [Keputusan tambahan dari hasil verifikasi](#9-keputusan-tambahan-dari-hasil-verifikasi)

## 1. Lisensi dokumentasi

- **Kondisi saat ini:** Repository dokumentasi publik tanpa file `LICENSE`. Tanpa lisensi, secara hukum semua hak dipegang pemilik, sehingga pihak lain tidak jelas boleh menyalin atau tidak.
- **Masalah atau kebutuhan:** Perlu kejelasan apakah pengurus berikutnya, kampus, atau organisasi lain boleh memakai ulang dokumentasi.
- **Alternatif yang tersedia:**
  1. **CC BY 4.0**: boleh dipakai ulang dengan atribusi.
  2. **CC BY-SA 4.0**: sama, dan turunannya wajib berlisensi sama.
  3. **CC BY-NC 4.0**: hanya untuk penggunaan non-komersial.
  4. **Tanpa lisensi** atau "Hak cipta dilindungi": pemakaian ulang butuh izin.
- **Rekomendasi:** CC BY 4.0. Dokumentasi ini tidak memuat rahasia, dan tujuannya memudahkan regenerasi pengurus. Logo dan foto organisasi sebaiknya dikecualikan secara eksplisit.
- **Dampak teknis:** Menambah file `LICENSE` dan satu baris di README.
- **Dampak biaya:** Tidak ada.
- **Risiko:** Lisensi yang sudah dipakai pihak lain sulit ditarik kembali.
- **Keputusan yang diperlukan:** Jenis lisensi, dan pengecualian untuk logo dan foto.

## 2. SECURITY.md dan kanal pelaporan keamanan

- **Kondisi saat ini (Terkonfirmasi, 30 Des 2026):** Sebagian besar sudah berjalan. `SECURITY.md` tingkat organisasi ada di repository `.github` organisasi, dan berlaku untuk semua repository. *Private vulnerability reporting* GitHub aktif di repository aplikasi dan dokumentasi. Repository aplikasi merujuk kebijakan itu dari `docs/security/README.md` (PR #7).
- **Masalah atau kebutuhan:** Belum ada penanggung jawab tertulis yang menerima notifikasi laporan. Target waktu respons juga belum ada.
- **Alternatif yang tersedia:**
  1. Tetapkan 1–2 pengurus sebagai penerima notifikasi *Security advisories* di GitHub.
  2. Tambahkan email khusus keamanan organisasi sebagai kanal kedua.
- **Rekomendasi:** Alternatif 1. Pastikan penerimanya admin organisasi GitHub dan diganti saat pergantian kepengurusan.
- **Dampak teknis:** Tidak ada perubahan kode.
- **Dampak biaya:** Tidak ada.
- **Risiko bila ditunda:** Laporan bisa masuk tanpa ada yang membacanya.
- **Keputusan yang diperlukan:** Nama penanggung jawab dan target waktu respons (misalnya tanggapan pertama dalam 7 hari).

## 3. Project staging untuk Vercel Preview

- **Kondisi saat ini** (**Terkonfirmasi**, 30 Des 2026):
  - Environment Preview hanya berisi `NEXT_PUBLIC_SUPABASE_ANON_KEY`, sehingga build Preview gagal.
  - Production berisi 4 variabel.
  - Deployment Protection: *Standard Protection*, yaitu semua deployment kecuali domain custom butuh login Vercel.
  - Paket Vercel: Hobby.
  - Supabase memakai paket Free, dengan satu project untuk Production.
- **Masalah atau kebutuhan:** Perubahan tidak bisa dicek di Preview sebelum di-merge. Pengujian dilakukan lokal (Docker) atau langsung di Production.
- **Alternatif yang tersedia:**
  1. **Project Supabase kedua (staging)** berisi data tiruan, dengan semua variabel Preview mengarah ke sana.
  2. Preview tanpa Supabase: build memakai nilai tiruan dan fitur server tidak berfungsi.
  3. Preview memakai Supabase Production (**tidak disarankan**: data asli dan secret Production terpapar ke setiap branch).
- **Rekomendasi:** Alternatif 1. Terapkan migrasi yang sama ke staging terlebih dulu, dan isi akun serta data tiruan.
- **Dampak teknis:**
  - Membuat project Supabase baru dan menjalankan semua migrasi `supabase/migrations/` berurutan.
  - Membuat bucket dan mengisi 4 variabel Preview di Vercel.
  - Prosedur migrasi menjadi staging lebih dulu, lalu Production.
- **Dampak biaya:** Paket Free Supabase mengizinkan beberapa project gratis dengan batasan, misalnya project dijeda bila tidak aktif. Cek batas terbaru.
- **Risiko:** Staging tidak sinkron bila migrasi lupa dijalankan. Jangan pernah menyalin data Production ke staging.
- **Keputusan yang diperlukan:** Membuat project staging atau tidak, siapa pemiliknya, dan persetujuan mengubah environment Preview di Vercel.

## 4. Versi minimum Node.js

- **Kondisi saat ini:**
  - Project Vercel memakai Node.js **24.x**: **Terkonfirmasi** di pengaturan project.
  - `package.json` tidak punya `engines`, dan tidak ada `.nvmrc`. Versi yang dideklarasikan proyek **tidak ada**.
  - Pengujian lokal memakai Node.js 24.19.
- **Masalah atau kebutuhan:** Developer bisa memakai Node versi lain dan mendapat perilaku berbeda dari Production.
- **Alternatif yang tersedia:**
  1. `"engines": { "node": ">=24 <25" }` dan `.nvmrc` berisi `24`, sesuai Vercel.
  2. Naik ke Node.js 26 LTS di Vercel dan di repository sekaligus.
  3. Biarkan seperti sekarang.
- **Rekomendasi:** Alternatif 1. Menyamakan deklarasi dengan yang sudah dipakai Production tanpa mengubah runtime. Rencanakan naik ke 26 sebagai pekerjaan terpisah setelah diuji.
- **Dampak teknis:** Dua perubahan kecil di repository aplikasi. Vercel membaca `engines` dan menyesuaikan versi.
- **Dampak biaya:** Tidak ada.
- **Risiko:** Rendah. Bila `engines` diisi versi yang berbeda dari pengaturan Vercel, versi build ikut berubah.
- **Keputusan yang diperlukan:** Versi yang dikunci (24 atau 26).

## 5. MFA untuk akun dashboard

- **Kondisi saat ini:** Login dashboard memakai email dan kata sandi, dengan pembatasan percobaan login. MFA **tidak** diterapkan.
- **Masalah atau kebutuhan:** Akun superadmin bisa mengelola semua akun dan data pendaftar. Kata sandi yang bocor berarti akses penuh.
- **Alternatif yang tersedia:**
  1. **TOTP** (aplikasi autentikator) lewat Supabase Auth MFA, wajib untuk superadmin.
  2. TOTP wajib untuk semua akun dashboard.
  3. Tanpa MFA, tetapi dengan kebijakan kata sandi kuat dan pengelola kata sandi.
- **Rekomendasi:** Alternatif 1 sebagai langkah pertama. Lanjutkan ke alternatif 2 setelah pengurus terbiasa.
- **Dampak teknis:**
  - Halaman pendaftaran faktor dan langkah verifikasi kode setelah login.
  - Pemeriksaan tingkat jaminan sesi (`aal2`) di proxy, API, dan RLS untuk aksi superadmin.
  - Prosedur pemulihan bila HP hilang.
- **Dampak biaya:** MFA TOTP termasuk fitur Supabase Auth. Cek apakah tersedia di paket yang dipakai.
- **Risiko:** Pengurus terkunci bila kehilangan perangkat. Siapkan minimal dua superadmin atau prosedur reset.
- **Keputusan yang diperlukan:** Akun mana yang wajib MFA, dan siapa yang berwenang mereset.

## 6. Lint dan automated test di CI

- **Kondisi saat ini:**
  - Repository aplikasi tidak punya workflow GitHub Actions.
  - CI yang berjalan hanya CodeQL (default setup) dan build Vercel.
  - `npm test` (unit test Node), `npm run lint`, `tsc --noEmit`, dan paket uji database Docker hanya dijalankan manual.
- **Masalah atau kebutuhan:** Regresi bisa lolos ke `main` bila pengembang lupa menjalankan tes.
- **Alternatif yang tersedia:**
  1. GitHub Actions: `npm ci`, `npm test`, `tsc --noEmit`, lalu ESLint hanya untuk file yang berubah.
  2. Sama dengan alternatif 1, ditambah job uji database Docker (`supabase/tests/*/run.sh`).
  3. Vercel CI.
- **Rekomendasi:** Alternatif 1 sekarang, lalu alternatif 2 setelah stabil. Jadikan check wajib di branch protection `main`. Contoh ada di [Lampiran B](#lampiran-b-draf-workflow-ci).
- **Dampak teknis:** Satu file `.github/workflows/ci.yml` di repository aplikasi. Butuh build dengan environment tiruan (tanpa secret) bila build ikut dijalankan.
- **Dampak biaya:** GitHub Actions gratis untuk repository publik.
- **Risiko:** Lint seluruh repository akan langsung gagal karena error lama ([§7](#7-penanganan-error-eslint-lama)).
- **Keputusan yang diperlukan:** Check mana yang wajib, dan apakah branch protection diaktifkan.

## 7. Penanganan error ESLint lama

- **Kondisi saat ini:** ESLint seluruh repository di `main` melaporkan **78 error** lama. Jumlah yang sama muncul di branch lain, jadi bukan dari perubahan baru. File yang diubah di PR terakhir bebas error.
- **Masalah atau kebutuhan:** Lint seluruh repository tidak bisa dijadikan gerbang CI, dan error baru sulit dibedakan dari yang lama.
- **Alternatif yang tersedia:**
  1. Satu PR khusus perbaikan semua error.
  2. Bertahap: CI hanya me-lint file yang berubah, lalu error lama dicicil per modul.
  3. Matikan aturan yang sering dilanggar.
- **Rekomendasi:** Alternatif 2, dilanjutkan alternatif 1 per modul (misalnya satu PR per folder dashboard). Jangan mematikan aturan tanpa alasan per aturan.
- **Dampak teknis:** Perubahan kode di banyak file. Setiap PR perlu dicek manual di Preview atau lokal karena menyentuh UI.
- **Dampak biaya:** Tidak ada, hanya waktu developer.
- **Risiko:** Perbaikan otomatis (`--fix`) bisa mengubah perilaku, misalnya pada dependency hook React. Tinjau setiap perubahan.
- **Keputusan yang diperlukan:** Strategi yang dipilih dan prioritas modul.

## 8. Masa simpan data pendaftar DAD

- **Kondisi saat ini:**
  - Tabel `dad_registrations` menyimpan data diri pendaftar.
  - Bucket privat `dad_photos` dan `dad_payments` menyimpan foto dan bukti bayar.
  - Belum ada kebijakan berapa lama data disimpan atau kapan dihapus.
  - Proyek memakai paket Supabase Free, yang **tidak** menyediakan backup terjadwal ([§9](#9-keputusan-tambahan-dari-hasil-verifikasi)).
- **Masalah atau kebutuhan:** Data pribadi (NIM, nomor HP, alamat, foto, bukti bayar) menumpuk tiap tahun. Prinsip pelindungan data pribadi meminta data disimpan hanya selama diperlukan untuk tujuannya.
- **Alternatif yang tersedia:**
  1. Hapus foto dan bukti bayar **N bulan** setelah kegiatan, lalu anonimkan data diri. Simpan hanya rekap jumlah peserta.
  2. Simpan data diri sebagai arsip kaderisasi, tetapi hapus file bukti bayar setelah verifikasi selesai.
  3. Simpan tanpa batas (**tidak disarankan**).
- **Rekomendasi:** Alternatif 1 atau 2, dengan batas yang ditulis di formulir pendaftaran. Penghapusan dijalankan lewat prosedur yang disetujui superadmin, termasuk file Storage-nya, dan dicatat di log.
- **Dampak teknis:** Prosedur atau skrip penghapusan terjadwal, serta teks persetujuan di formulir DAD. Ekspor data sebelum penghapusan bila dibutuhkan arsip.
- **Dampak biaya:** Tidak ada. Mengurangi pemakaian Storage.
- **Risiko:** Penghapusan tidak bisa dibatalkan, terutama tanpa backup. Pastikan keputusan tertulis sebelum dijalankan.
- **Keputusan yang diperlukan:**
  - masa simpan per jenis data (data diri, foto, bukti bayar);
  - siapa yang menjalankan penghapusan;
  - teks pemberitahuan untuk pendaftar.

## 9. Keputusan tambahan dari hasil verifikasi

| Butir | Kondisi (**Terkonfirmasi**) | Alternatif | Rekomendasi |
|---|---|---|---|
| Backup database dan Storage | Paket Supabase Free tanpa backup terjadwal; tidak ada backup Storage, scheduler, atau workflow backup | (a) Supabase Pro untuk backup harian database; (b) backup manual mingguan dengan Supabase CLI dan salinan bucket, disimpan terenkripsi; (c) otomatis lewat GitHub Actions di repository privat; (d) tanpa backup | (b) sekarang, (a) bila anggaran ada. Backup Storage tetap perlu di semua pilihan. Perbandingan biaya, RPO, dan RTO: [Backup & Recovery §C](/backup-recovery/#c-strategi-backup). |
| Unggah foto alumni | Kode dashboard memakai bucket `alumni_photos`, tetapi bucket tidak ada di Production. Tabel `alumni` kosong. | (a) buat bucket `alumni_photos` lewat migrasi; (b) pindahkan unggahan ke bucket yang sudah ada | (a), dengan policy dan batas ukuran yang sama seperti bucket konten publik lain |
| Kolom `profiles.superadmin` | Teks wajib, default `'admin'`; tidak dirujuk kode, RLS, atau fungsi | (a) hapus lewat migrasi; (b) biarkan | (a) setelah PR terbuka selesai, dengan migrasi dan rollback |
| Kolom `dad_registrations.status_pembayaran` | Teks wajib, default `'menunggu'`; tidak dirujuk kode, RLS, atau fungsi. Status yang dipakai adalah kolom `status`. | (a) hapus; (b) pakai untuk status pembayaran terpisah | Tentukan dulu apakah status pembayaran perlu dipisah dari status pendaftaran |
| Domain `www.imm-kaizen.or.id` | Terdaftar di Vercel, tetapi tidak merespons | (a) perbaiki DNS dan alihkan ke domain utama; (b) lepas dari project | Tentukan apakah domain itu masih dimiliki |
| Paket Vercel | Hobby | (a) tetap; (b) Pro | Periksa ketentuan penggunaan paket Hobby untuk organisasi dan unit usaha |
| Domain khusus portal dokumentasi | Portal di GitHub Pages dengan alamat bawaan `pk-imm-kaizen.github.io/Kaizen-company-Docs` | (a) tetap memakai alamat bawaan; (b) subdomain organisasi, misalnya `docs.imm-kaizen.org` | (b) bila DNS bisa diatur pengurus: alamat lebih mudah diingat dan tetap gratis. Langkah di [Deployment §8](/deployment/#8-hosting-portal-dokumentasi). |
| PR #3 aplikasi | Terbuka; branch-nya berisi laporan audit internal dan dapat dibaca publik | (a) tutup tanpa merge dan hapus branch; (b) biarkan | (a). Isi yang aman sudah masuk lewat PR #7. Lihat [Status Verifikasi §3](/verification/#3-status-pull-request-aplikasi-38). |
| Migrasi PR #4 | Migrasi rate limit bersama belum diterapkan di Production | (a) terapkan migrasi lalu merge PR #4; (b) tunda | (a), dengan persetujuan terpisah dan uji lokal lebih dulu |

## Lampiran B: draf workflow CI

Draf ini belum diterapkan. Sesuaikan setelah keputusan [§4](#4-versi-minimum-nodejs) dan [§6](#6-lint-dan-automated-test-di-ci).

```yaml
name: ci
on:
  pull_request:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm test
      - run: npx tsc --noEmit
      - name: Lint file yang berubah
        run: |
          FILES=$(git diff --name-only --diff-filter=ACMR origin/main...HEAD -- '*.ts' '*.tsx' '*.mjs')
          [ -z "$FILES" ] || npx eslint $FILES
```
