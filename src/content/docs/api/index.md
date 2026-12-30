---
title: "API"
description: "Route Handler server: request, response, dan kode error."
related: [security, architecture, features/public]
---

Aplikasi punya **5 Route Handler** di `src/app/api/`. Sebagian besar data lain dibaca dan ditulis langsung dari browser ke Supabase (dibatasi RLS), bukan lewat API ini. Semua isi **Terkonfirmasi** dari kode `main` (`ab7cb8b`).

## 1. Aturan umum

| Aturan | Keterangan |
|---|---|
| Format | Request dan response JSON. Error berbentuk `{ "error": "<pesan>" }`. |
| Cache | Semua response `/api/*` memakai `Cache-Control: no-store`. |
| Same-origin | Semua permintaan yang mengubah data wajib berasal dari origin website sendiri. Permintaan lintas origin dijawab `403`. |
| Autentikasi | Sesi Supabase dari cookie (didapat setelah login). Role dibaca dari `profiles.role` di server. |
| Pesan error | Pesan ke klien selalu generik. Detail error hanya dicatat di log server. |

| Kode | Arti umum |
|---|---|
| `400` | input tidak valid |
| `401` | belum login / sesi tidak valid / kredensial salah |
| `403` | origin tidak diizinkan, role tidak cukup, atau pendaftaran DAD ditutup |
| `404` | data yang dituju tidak ditemukan |
| `429` | terlalu banyak percobaan; lihat header `Retry-After` |
| `500` / `503` | kesalahan server atau layanan belum siap |

## 2. `/api/auth/login`

### `GET`

Mengembalikan status kunci login untuk pengunjung ini (dipakai halaman login untuk hitung mundur). Contoh response:

```json
{ "locked": false, "remainingSeconds": 0, "attemptsUsed": 0, "attemptsLeft": <sisa>, "maxAttempts": <batas> }
```

### `POST`

Request:

```json
{ "email": "nama@contoh.test", "password": "••••••••" }
```

| Hasil | Status | Body |
|---|---|---|
| Berhasil, akun punya role dashboard | `200` | `{ "success": true, "role": "admin" }` + cookie sesi |
| Email/kata sandi salah, atau akun tanpa role dashboard | `401` | `{ "error": "Email atau kata sandi tidak valid.", "attemptsLeft": … }` |
| Format input salah | `400` | pesan error |
| Terkunci (batas percobaan tercapai) | `429` | `locked: true`, `remainingSeconds`, header `Retry-After` |
| Terlalu banyak permintaan dalam waktu singkat | `429` | header `Retry-After` |
| Origin lain | `403` | `{ "error": "Permintaan tidak diizinkan." }` |

Setiap percobaan (berhasil, gagal, diblokir) dicatat di `system_logs` oleh server dengan modul `Autentikasi`. Kata sandi tidak pernah dicatat. Sumber permintaan disimpan sebagai hash IP (`ip_…`) dan ringkasan perangkat (`Browser/OS`), bukan IP atau user-agent mentah.

## 3. `/api/users` (Super Admin)

Semua method wajib sesi **superadmin**. Method yang mengubah data juga wajib same-origin.

| Method | Fungsi | Body / query | Response berhasil |
|---|---|---|---|
| `GET` | daftar akun | – | `{ "users": [ { id, email, role, full_name, is_active, … } ] }` |
| `POST` | buat akun | `{ email, password, role }` | `{ "success": true, "message": "Akun berhasil dibuat!" }` |
| `PATCH` | ubah role dan/atau kata sandi | `{ id, role?, password? }` | `{ "success": true, … }` |
| `DELETE` | hapus akun | query `?id=<uuid>` | `{ "success": true, … }` |

Validasi: email valid (maks. 254 karakter), kata sandi 8–72 karakter, role `admin` atau `superadmin`, `id` berbentuk UUID. Tidak bisa menghapus atau menurunkan role akun sendiri. Bila role gagal disimpan saat membuat akun, akun Auth dibatalkan agar tidak ada akun tanpa role.

`is_active` dihitung dari status ban di Supabase Auth.

Setiap tindakan (berhasil, gagal, atau ditolak) dicatat di `system_logs` dengan modul `Pengguna & Akses`: `Akun Dibuat`, `Role Diubah`, `Kata Sandi Diganti`, dan `Akun Dihapus`. Kata sandi tidak pernah dicatat. Bila tindakan berhasil tetapi log gagal ditulis, response tetap berhasil dan berisi `warning` serta `request_id`.

## 4. `/api/users/status` (Super Admin)

| Method | Body | Fungsi |
|---|---|---|
| `PATCH` | `{ id, is_active: true \| false }` | `false` = ban akun di Supabase Auth (tidak bisa login, sesi berjalan ditolak); `true` = aktifkan kembali |

Tidak bisa menonaktifkan akun sendiri. `profiles.is_active` ikut diperbarui sebagai cermin. Tindakan dicatat sebagai `Akun Dinonaktifkan` atau `Akun Diaktifkan` dengan aturan log yang sama seperti §3.

## 4a. `GET /api/system-logs/export` (Super Admin)

Query `?bulan=YYYY-MM`. Mengunduh log aktivitas satu bulan sebagai CSV (UTF-8 dengan BOM) untuk arsip sebelum log melewati masa retensi 12 bulan. Sel yang diawali karakter formula diberi pengaman, dan IP atau user-agent mentah dari log lama disamarkan. Format bulan salah: `400`. Bukan Super Admin: `403`.

## 5. `POST /api/dad/register`

Pendaftaran DAD publik, tanpa login. Dua langkah karena file lebih besar dari batas body Vercel Function.

**Langkah 1 — `prepare`**

```json
{
  "step": "prepare",
  "values": { "namaLengkap": "…", "nomorHp": "…", "tempatLahir": "…", "tanggalLahir": "YYYY-MM-DD",
              "nim": "…", "prodi": "…", "asal": "…", "alamatSekarang": "…" },
  "foto":  { "type": "image/jpeg", "size": 123456 },
  "bukti": { "type": "application/pdf", "size": 123456 }
}
```

Server memvalidasi isian, mengecek pendaftaran dibuka, lalu mengembalikan `ticket` (bertanda tangan, berlaku 30 menit) dan token upload untuk `foto` dan `bukti`. Browser mengunggah kedua file langsung ke Storage memakai token itu.

**Langkah 2 — `complete`**

```json
{ "step": "complete", "ticket": "<ticket dari langkah 1>" }
```

Server memeriksa file (ada, tipe, ukuran), mengecek pendaftaran masih dibuka, lalu menyimpan baris. Response berhasil: `{ "ok": true }`. Mengirim ulang tiket yang sama tidak membuat baris ganda.

| Error | Status |
|---|---|
| Isian tidak valid | `400` + `field` yang salah |
| Tiket kedaluwarsa / tidak sah | `400` |
| File belum terunggah / format atau ukuran salah | `400` (file dihapus) |
| Pendaftaran ditutup atau halaman maintenance | `403` |
| Terlalu banyak percobaan dari jaringan yang sama | `429` |
| Konfigurasi server belum lengkap di Production | `503` |

Aturan isian: [Fitur publik §6](/features/public/#6-pendaftaran-dad-daftar-dad).

## 6. `POST /api/revalidate/news`

Wajib sesi **admin** atau **superadmin** dan same-origin. Tanpa body. Memperbarui cache `/`, `/berita`, `/berita/[id]`, dan `/sitemap.xml`. Response: `{ "revalidated": true }`.

## 7. Akses data langsung ke Supabase

Selain endpoint di atas, halaman memakai client Supabase di browser untuk membaca dan menulis tabel sesuai RLS ([05 Database §5](/database/#5-rls-dan-kebijakan-akses)). Jangan menambah endpoint server bila operasi sudah aman dilakukan lewat RLS. Tambahkan endpoint hanya bila operasi butuh service role atau kontrol khusus.
