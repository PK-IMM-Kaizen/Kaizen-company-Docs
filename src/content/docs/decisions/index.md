---
title: "Keputusan Proyek yang Menunggu"
description: "Analisis dan rekomendasi untuk keputusan proyek yang menunggu."
related: [deployment, security, contributing]
---

Dokumen ini berisi analisis dan rekomendasi teknis. **Belum ada satu pun keputusan yang diambil.** Semua butir berstatus **Perlu keputusan** sampai pemilik proyek memutuskan.

Kondisi diambil dari kode `main` aplikasi (commit `ab7cb8b`).

Perkiraan biaya bersifat umum. Cek harga resmi penyedia sebelum memutuskan.

Daftar keputusan:

1. [Lisensi dokumentasi](#1-lisensi-dokumentasi)
2. [Kanal pelaporan keamanan](#2-kanal-pelaporan-keamanan)
3. [Versi minimum Node.js](#3-versi-minimum-nodejs)
4. [Lint dan automated test di CI](#4-lint-dan-automated-test-di-ci)
5. [Penanganan error ESLint lama](#5-penanganan-error-eslint-lama)
6. [Masa simpan data pendaftar DAD](#6-masa-simpan-data-pendaftar-dad)
7. [Keputusan teknis lain](#7-keputusan-teknis-lain)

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

## 2. Kanal pelaporan keamanan

- **Kondisi saat ini:** Sebagian besar sudah berjalan. `SECURITY.md` tingkat organisasi ada di repository `.github` organisasi, dan berlaku untuk semua repository. *Private vulnerability reporting* GitHub aktif di repository aplikasi dan dokumentasi. Repository aplikasi merujuk kebijakan itu dari `docs/security/README.md` (PR #7).
- **Masalah atau kebutuhan:** Belum ada penanggung jawab tertulis yang menerima notifikasi laporan. Target waktu respons juga belum ada.
- **Alternatif yang tersedia:**
  1. Tetapkan 1–2 pengurus sebagai penerima notifikasi *Security advisories* di GitHub.
  2. Tambahkan email khusus keamanan organisasi sebagai kanal kedua.
- **Rekomendasi:** Alternatif 1. Pastikan penerimanya admin organisasi GitHub dan diganti saat pergantian kepengurusan.
- **Dampak teknis:** Tidak ada perubahan kode.
- **Dampak biaya:** Tidak ada.
- **Risiko bila ditunda:** Laporan bisa masuk tanpa ada yang membacanya.
- **Keputusan yang diperlukan:** Nama penanggung jawab dan target waktu respons (misalnya tanggapan pertama dalam 7 hari).

## 3. Versi minimum Node.js

- **Kondisi saat ini:**
  - Deployment memakai Node.js **24.x**.
  - `package.json` tidak punya `engines`, dan tidak ada `.nvmrc`. Versi yang dideklarasikan proyek **tidak ada**.
  - Pengujian lokal memakai Node.js 24.19.
- **Masalah atau kebutuhan:** Developer bisa memakai Node versi lain dan mendapat perilaku berbeda dari Production.
- **Alternatif yang tersedia:**
  1. `"engines": { "node": ">=24 <25" }` dan `.nvmrc` berisi `24`, sesuai Vercel.
  2. Naik ke Node.js 26 LTS di Vercel dan di repository sekaligus.
  3. Biarkan seperti sekarang.
- **Rekomendasi:** Alternatif 1. Menyamakan deklarasi dengan runtime deployment tanpa mengubahnya. Rencanakan naik ke 26 sebagai pekerjaan terpisah setelah diuji.
- **Dampak teknis:** Dua perubahan kecil di repository aplikasi. Vercel membaca `engines` dan menyesuaikan versi.
- **Dampak biaya:** Tidak ada.
- **Risiko:** Rendah. Bila `engines` diisi versi yang berbeda dari pengaturan Vercel, versi build ikut berubah.
- **Keputusan yang diperlukan:** Versi yang dikunci (24 atau 26).

## 4. Lint dan automated test di CI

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
- **Risiko:** Lint seluruh repository akan langsung gagal karena error lama ([§5](#5-penanganan-error-eslint-lama)).
- **Keputusan yang diperlukan:** Check mana yang wajib, dan apakah branch protection diaktifkan.

## 5. Penanganan error ESLint lama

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

## 6. Masa simpan data pendaftar DAD

- **Kondisi saat ini:**
  - Tabel `dad_registrations` menyimpan data diri pendaftar.
  - Bucket privat `dad_photos` dan `dad_payments` menyimpan foto dan bukti bayar.
  - Belum ada kebijakan berapa lama data disimpan atau kapan dihapus.
- **Masalah atau kebutuhan:** Data pribadi (NIM, nomor HP, alamat, foto, bukti bayar) menumpuk tiap tahun. Prinsip pelindungan data pribadi meminta data disimpan hanya selama diperlukan untuk tujuannya.
- **Alternatif yang tersedia:**
  1. Hapus foto dan bukti bayar **N bulan** setelah kegiatan, lalu anonimkan data diri. Simpan hanya rekap jumlah peserta.
  2. Simpan data diri sebagai arsip kaderisasi, tetapi hapus file bukti bayar setelah verifikasi selesai.
  3. Simpan tanpa batas (**tidak disarankan**).
- **Rekomendasi:** Alternatif 1 atau 2, dengan batas yang ditulis di formulir pendaftaran. Penghapusan dijalankan lewat prosedur yang disetujui superadmin, termasuk file Storage-nya, dan dicatat di log.
- **Dampak teknis:** Prosedur atau skrip penghapusan terjadwal, serta teks persetujuan di formulir DAD. Ekspor data sebelum penghapusan bila dibutuhkan arsip.
- **Dampak biaya:** Tidak ada. Mengurangi pemakaian Storage.
- **Risiko:** Penghapusan tidak bisa dibatalkan. Pastikan keputusan tertulis sebelum dijalankan.
- **Keputusan yang diperlukan:**
  - masa simpan per jenis data (data diri, foto, bukti bayar);
  - siapa yang menjalankan penghapusan;
  - teks pemberitahuan untuk pendaftar.

## 7. Keputusan teknis lain

| Butir | Kondisi | Alternatif | Rekomendasi |
|---|---|---|---|
| Kolom `profiles.superadmin` | Teks wajib, default `'admin'`; tidak dirujuk kode, RLS, atau fungsi | (a) hapus lewat migrasi; (b) biarkan | (a), dengan migrasi dan rollback |
| Kolom `dad_registrations.status_pembayaran` | Teks wajib, default `'menunggu'`; tidak dirujuk kode, RLS, atau fungsi. Status yang dipakai adalah kolom `status`. | (a) hapus; (b) pakai untuk status pembayaran terpisah | Tentukan dulu apakah status pembayaran perlu dipisah dari status pendaftaran |
| Domain khusus portal dokumentasi | Portal di GitHub Pages dengan alamat bawaan `pk-imm-kaizen.github.io/Kaizen-company-Docs` | (a) tetap memakai alamat bawaan; (b) subdomain organisasi, misalnya `docs.imm-kaizen.org` | (b) bila DNS bisa diatur pengurus. Langkah di [Deployment §8](/deployment/#8-hosting-portal-dokumentasi). |

Keputusan yang menyangkut konfigurasi keamanan dan operasional Production tidak dicatat di repository publik ini. Keputusan tersebut dibahas langsung oleh pemilik proyek dan maintainer.

## Lampiran B: draf workflow CI

Draf ini belum diterapkan. Sesuaikan setelah keputusan [§3](#3-versi-minimum-nodejs) dan [§4](#4-lint-dan-automated-test-di-ci).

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
