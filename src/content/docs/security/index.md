---
title: "Keamanan"
description: "Prinsip dan panduan keamanan tingkat arsitektur."
related: [database, api, maintenance]
---

Dokumen ini menjelaskan **prinsip dan panduan** keamanan pada tingkat arsitektur. Dokumen ini sengaja tidak memuat konfigurasi rinci, hasil audit, atau detail kerentanan, karena repository ini publik. Lihat [§7](#7-melaporkan-masalah-keamanan) untuk melaporkan masalah.

## 1. Prinsip

1. **Database adalah penjaga utama.** Browser bisa memanggil Supabase langsung, jadi setiap aturan akses harus ditegakkan RLS. Pengecekan di UI hanya kenyamanan.
2. **Defense in depth.** Role dicek di proxy, Route Handler, dan RLS. Satu lapisan yang gagal tidak membuka akses.
3. **Fail closed.** Bila konfigurasi atau pengecekan gagal, akses ditolak (misalnya dashboard dialihkan ke login bila Supabase tidak terkonfigurasi).
4. **Hak minimum.** Service role hanya dipakai di server dan hanya untuk operasi yang memang membutuhkannya.
5. **Data pribadi tertutup.** Data pendaftar DAD hanya bisa dibaca pengelola yang berwenang.
6. **Pesan error generik.** Detail error hanya di log server.

Semua prinsip di atas **Terkonfirmasi** diterapkan di kode `main`.

## 2. Authentication

- Login memakai email dan kata sandi Supabase Auth lewat `/api/auth/login` ([06 API §2](/api/#2-apiauthlogin)).
- Percobaan login dibatasi: setelah 3 kali gagal, login dikunci 5 menit. Ada juga pembatasan frekuensi permintaan.
- Sesi disimpan di cookie oleh `@supabase/ssr`. Proxy memvalidasi sesi ke Supabase Auth (`getUser`) setiap membuka `/dashboard`.
- Akun yang dinonaktifkan di-ban di Supabase Auth. Sesi yang masih berjalan ikut ditolak, termasuk di RLS.
- **Perlu keputusan:** autentikasi dua faktor (MFA) untuk akun dashboard belum diterapkan ([14 Keputusan §5](/decisions/#5-mfa-untuk-akun-dashboard)).

## 3. Authorization

| Lapisan | Yang dicek |
|---|---|
| RLS | Role akun (`admin`/`superadmin`), status ban, dan hak kelola DAD untuk setiap baris |
| Proxy | Sesi valid, role dashboard, path khusus Super Admin, halaman yang dibatasi untuk Admin |
| Route Handler | Same-origin untuk mutasi, sesi, role yang diizinkan per endpoint |

Role dashboard hanya bisa diubah Super Admin lewat server. Akun baru dari pendaftaran publik Supabase tidak bisa memperoleh role dashboard sendiri: trigger database menolaknya.

**Terkonfirmasi** (30 Des 2026): pendaftaran akun publik di Supabase Auth **dimatikan**, dan hanya provider email yang aktif. Akun pengurus dibuat lewat menu Pengguna & Akses. Pertahankan pengaturan ini.

## 4. Database dan Storage

- RLS aktif di semua tabel aplikasi.
- Fungsi pembantu keamanan berada di schema `private`, memakai `SECURITY DEFINER` dengan `search_path` kosong.
- Fungsi baru tidak otomatis bisa dieksekusi `anon` atau `authenticated`; hak harus diberikan eksplisit.
- Bucket berisi data pribadi (DAD) privat. File dibaca lewat signed URL berumur pendek dan diunggah lewat signed upload URL dari server.
- Bucket konten publik hanya menerima file gambar dengan ukuran terbatas. SVG tidak diizinkan.
- Nama objek file DAD acak dan tidak memuat data pendaftar.
- Identitas pelaku di log aktivitas diisi database dari sesi login, bukan dari browser.

## 5. Panduan mengubah database

Setiap perubahan schema harus berupa file migrasi di `supabase/migrations/` dan mengikuti aturan ini:

1. **Tabel baru:** aktifkan RLS di migrasi yang sama dan buat policy untuk setiap operasi yang dibutuhkan. Tanpa policy, tabel tertutup.
2. **Fungsi baru:** gunakan `SECURITY DEFINER` hanya bila perlu; selalu `set search_path = ''` dan tulis nama objek lengkap (`public.tabel`). Cabut EXECUTE dari `public`, lalu `GRANT EXECUTE` hanya ke role yang membutuhkannya. Fungsi pembantu RLS yang lupa diberi grant akan membuat policy gagal ("permission denied").
3. **Bucket baru:** tentukan publik/privat, batas ukuran, dan tipe MIME di migrasi; tambahkan policy Storage.
4. **Idempoten:** migrasi aman dijalankan ulang (`if not exists`, `create or replace`, `drop ... if exists`).
5. **Rollback:** sediakan SQL rollback di `supabase/rollback/` yang hanya menghapus atau memulihkan objek dari migrasi itu.
6. **Uji lokal:** jalankan uji database di Docker sebelum meminta persetujuan ([08 Pengembangan §4](/development/#4-testing)).

## 6. Pengembangan aplikasi yang aman

- `SUPABASE_SERVICE_ROLE_KEY` dan `LOGIN_GUARD_SECRET` hanya di server. Jangan pernah memberi prefix `NEXT_PUBLIC_` pada secret. `src/lib/supabase/admin.ts` menolak di-import dari browser.
- Route Handler baru: cek same-origin untuk mutasi, cek sesi dan role memakai helper di `src/lib/apiAuth.ts`, validasi semua input, kembalikan pesan error generik.
- Jangan menyimpan atau mencatat kata sandi, token, atau data pribadi di log.
- Jangan merender HTML dari input pengguna tanpa sanitasi.
- Jangan menaruh data rahasia di halaman yang hanya "disembunyikan" dengan maintenance.
- Jangan commit `.env*`, backup, ekspor data, atau file peserta.
- **Content Security Policy ditegakkan** sejak PR #6 (merge `ab7cb8b`, 30 Des 2026). Sumber baru (domain gambar, video, iframe, script, atau koneksi API) harus ditambahkan ke daftar di `next.config.ts`. Bila tidak, browser memblokirnya dan gambar atau fitur tampil rusak. Uji di semua halaman yang terdampak sebelum merge.
- Dokumen keamanan di repository aplikasi mengikuti aturan publik/internal di `docs/security/README.md` (sejak PR #7). Laporan kelemahan yang masih terbuka tidak di-commit.

## 7. Melaporkan masalah keamanan

Jangan membuka Issue publik untuk masalah keamanan. Gunakan *Private vulnerability reporting* GitHub:

1. Buka repository yang terdampak (aplikasi atau dokumentasi).
2. Pilih tab **Security**, lalu **Report a vulnerability**.
3. Jelaskan dampak, langkah reproduksi, dan bagian yang terdampak. Jangan menyertakan secret atau data pribadi asli.

**Terkonfirmasi** (30 Des 2026): fitur ini aktif di repository aplikasi dan dokumentasi, dan kebijakan keamanan berlaku untuk seluruh organisasi lewat `SECURITY.md` di repository `.github` organisasi. **Perlu keputusan:** penanggung jawab yang menerima laporan dan target waktu respons ([14 Keputusan §2](/decisions/#2-securitymd-dan-kanal-pelaporan-keamanan)).
