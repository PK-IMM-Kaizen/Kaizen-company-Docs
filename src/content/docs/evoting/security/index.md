---
title: "Keamanan dan Integritas E-Voting"
description: "Autentikasi, hak akses, perlindungan proses voting, kerahasiaan suara, log audit, dan batas jaminannya."
related: [evoting/database, evoting/decisions, security]
---

Halaman ini menjelaskan mekanisme yang **ada di kode** dan batas jaminannya. Repository ini publik, jadi kelemahan yang belum diperbaiki dan kondisi konfigurasi tidak dirinci di sini. Laporkan masalah lewat [§8](#8-melaporkan-masalah-keamanan).

> **Belum terverifikasi:** belum ada audit keamanan independen, uji beban, atau uji penetrasi yang tercatat untuk E-Voting. Dokumentasi ini tidak menyatakan aplikasi aman atau anonim menurut standar tertentu.

## 1. Autentikasi

| Pengguna | Mekanisme |
|---|---|
| Panitia dan auditor | Email dan kata sandi Supabase Auth. Sesi disimpan di cookie oleh `@supabase/ssr` dan diperiksa ke Supabase Auth (`getUser`) |
| Pemilih | Token sekali pakai. Tidak ada akun dan tidak ada sesi |

Akun tanpa role panel langsung dikeluarkan setelah login. Tidak ada akun atau kata sandi bawaan di kode.

## 2. Hak akses

| Lapisan | Yang dicek |
|---|---|
| Proxy | Sesi untuk `/dashboard` dan `/admin` |
| Layout panel dan Server Action | Role dari database |
| RLS | Pembacaan data per role, dan akses langsung ke Supabase |
| `cast_vote()` | Semua syarat pemungutan suara |

Matriks lengkap ada di [Fitur §2](/evoting/features/#2-matriks-hak-akses).

## 3. Kerahasiaan suara

### Yang diterapkan

| Mekanisme | Status |
|---|---|
| Tabel `votes` tidak punya kolom token, akun, atau identitas pemilih | **Terkonfirmasi** |
| Tidak ada foreign key antara `votes` dan `voter_tokens` | **Terkonfirmasi** |
| Waktu di `votes` dibulatkan ke menit | **Terkonfirmasi** |
| Baris `votes` tidak bisa dibaca akun mana pun lewat RLS, termasuk `super_admin` | **Terkonfirmasi** (uji lokal) |
| Log audit suara tidak memuat token maupun kandidat | **Terkonfirmasi** |
| Aplikasi tidak meminta nama atau identitas pemilih | **Terkonfirmasi** |

### Batas jaminannya

- Pemisahan ini berlaku pada **struktur data dan akses aplikasi**. Pihak dengan akses administrator ke Supabase atau server berada di luar perlindungan RLS. Kerahasiaan terhadap pihak tersebut **Belum terverifikasi**.
- Pada pemilihan dengan sedikit pemilih, angka agregat bisa mengungkap pilihan. Contohnya bila semua suara jatuh ke kandidat yang sama. Mode **Live** menambah risiko ini, karena perubahan angka terlihat selama pemungutan suara. Pilih **Setelah Pemilihan Selesai** bila kerahasiaan penting.
- Pembagian token dilakukan di luar aplikasi. Bila panitia mencatat token milik setiap orang, catatan itu harus dijaga.
- Aplikasi tidak bisa mencegah orang lain melihat layar pemilih.

## 4. Integritas suara

| Ancaman | Perlindungan | Status |
|---|---|---|
| Token dipakai dua kali | Baris token dikunci `FOR UPDATE` di dalam transaksi | **Terkonfirmasi**; pengiriman ulang ditolak dalam uji lokal |
| Dua pengiriman serentak dengan token yang sama | Mekanisme yang sama | **Belum terverifikasi** di bawah beban nyata. Uji dua tab lokal menghasilkan satu suara |
| Suara di luar jadwal atau saat ditutup | Diperiksa di database dengan jam database | **Terkonfirmasi** |
| Pilihan dimanipulasi dari browser | Jumlah, duplikasi, dan kepemilikan kandidat diperiksa di database | **Terkonfirmasi** |
| Suara tersimpan sebagian | Satu transaksi, semua atau tidak sama sekali | **Terkonfirmasi** |
| Penghitungan melenceng | Hasil dihitung dari baris suara, bukan penghitung terpisah | **Terkonfirmasi** |
| Arsip historis diubah | Trigger dan RLS pada `elections` | **Terkonfirmasi** |

Aplikasi membuktikan bahwa **token** hanya dipakai sekali. Aplikasi **tidak** bisa membuktikan bahwa satu orang hanya memegang satu token. Pemeriksaan itu tugas panitia saat pembagian.

## 5. Token

- Dibuat dengan `crypto.randomInt` dari 31 karakter, sepanjang 10 karakter.
- Disimpan sebagai HMAC-SHA256 dengan kunci rahasia server (`VOTE_TOKEN_PEPPER`), ditambah empat karakter terakhir.
- Kode asli hanya dikirim sekali ke layar panitia yang membuatnya.
- `VOTE_TOKEN_PEPPER` **wajib** diisi nilai acak sebelum token pertama dibuat. Mengganti nilainya membuat semua token yang belum dipakai tidak dikenali.

## 6. Log audit

Tabel `audit_logs` menolak `UPDATE` dan `DELETE` lewat trigger. Yang dicatat:

| `action` | Kejadian | `metadata` |
|---|---|---|
| `admin_login_success` | Login panel berhasil | email akun |
| `create_election` | Pemilihan dibuat | judul, status |
| `update_election_schedule` | Jadwal, status, atau visibilitas diubah | nilai baru |
| `add_candidate` | Kandidat ditambahkan | pemilihan, nomor urut, nama |
| `generate_voter_tokens` | Token dibuat | jumlah |
| `revoke_voter_token` | Token dicabut | pemilihan |
| `soft_delete_election` | Pemilihan dihapus dari tampilan | judul, status sebelumnya |
| `vote_cast_success` | Suara masuk | penanda anonim, tanpa pelaku |

Batasannya:

- Hanya kejadian di tabel ini yang dicatat.
- Nilai lama sebelum perubahan jadwal tidak dicatat.
- Belum ada halaman untuk membaca log (**Direncanakan**). `super_admin` dan `auditor` berhak membacanya lewat RLS.

## 7. Panduan mengembangkan dengan aman

- `SUPABASE_SERVICE_ROLE_KEY` dan `VOTE_TOKEN_PEPPER` hanya untuk server. Jangan memberi prefix `NEXT_PUBLIC_`.
- Jangan menambahkan kolom apa pun yang menghubungkan `votes` dengan token, akun, perangkat, atau alamat IP.
- Jangan mencatat token, pilihan, atau isi permintaan bilik suara di log server.
- Setiap Server Action panel wajib memanggil `requireRole()`, karena penulisan memakai service role.
- Tabel baru wajib mengaktifkan RLS di migrasi yang sama.
- Perubahan pada `cast_vote()` wajib diuji: token ganda, token dicabut, pilihan di luar batas, dan kandidat dari jabatan lain.
- Jangan commit `.env*`, dump database, folder `migration-staging/`, atau `public/uploads/`.

Header `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy` diatur di `next.config.ts` untuk semua halaman. **Terkonfirmasi** dari response aplikasi lokal.

## 8. Melaporkan masalah keamanan

Jangan membuka Issue publik. Buka repository [`evoting-musykom`](https://github.com/PK-IMM-Kaizen/evoting-musykom), pilih tab **Security**, lalu **Report a vulnerability**. Fitur ini aktif di repository tersebut (diperiksa 31 Desember 2026).

Jangan menyertakan token pemilih, data pemilihan nyata, atau secret di laporan. Kebijakan umum organisasi ada di [Keamanan §7](/security/#7-melaporkan-masalah-keamanan).
