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
| Panitia dan auditor | Email dan kata sandi Supabase Auth. Sesi diperiksa ke Supabase Auth (`getUser`). Cookie sesi `HttpOnly`, `Secure` di mode produksi, dan berakhir 12 jam setelah terakhir disegarkan |
| Pemilih | Token sekali pakai. Tidak ada akun dan tidak ada sesi |

Akun tanpa role panel langsung dikeluarkan setelah login. Tidak ada akun atau kata sandi bawaan di kode.

### Pembatasan percobaan

Penghitung disimpan di database, jadi berlaku walaupun server dinyalakan ulang. Email dan IP disimpan sebagai nama samaran (HMAC), bukan nilai asli.

| Kejadian | Perilaku |
|---|---|
| Login gagal berulang | Ditahan paling lama 15 menit. Dihitung per akun dan per perangkat. Bila penghitung tidak tersedia, login ditolak |
| Token yang tidak dikenal | Setelah 60 percobaan dalam 10 menit, pesan berubah dan satu catatan dibuat di log audit. Token yang sah **tetap diterima**, supaya satu orang tidak bisa menghentikan pemilih lain |
| Operasi panel | Dibatasi per akun dalam 10 menit |

Hitungan per perangkat hanya aktif di belakang Caddy dengan `TRUST_PROXY_IP=1`. Tanpa itu, login hanya dihitung per akun, sehingga orang lain yang tahu email panitia bisa menahan login akun tersebut sementara.

## 2. Hak akses

| Lapisan | Yang dicek |
|---|---|
| Caddy | IP komputer panitia untuk `/login`, `/dashboard`, dan `/admin` (lapisan tambahan) |
| Proxy | Sesi untuk `/dashboard` dan `/admin` |
| Layout panel dan Server Action | Role dari database |
| Grant dan RLS | Akun klien hanya bisa membaca. Hash token dan isi suara tidak terbaca akun mana pun |
| Trigger database | Suara, token, kandidat, dan arsip terkunci sesuai aturan, termasuk untuk service role |
| `cast_vote()` | Semua syarat pemungutan suara |

Matriks lengkap ada di [Fitur §2](/evoting/features/#2-matriks-hak-akses).

## 3. Kerahasiaan suara

### Yang diterapkan

| Mekanisme | Status |
|---|---|
| Tabel `votes` tidak punya kolom token, akun, atau identitas pemilih | **Terkonfirmasi** |
| Tidak ada foreign key antara `votes` dan `voter_tokens` | **Terkonfirmasi** |
| Waktu suara dan pemakaian token hanya disimpan sampai hari | **Terkonfirmasi** |
| Saat pemilihan ditutup, baris token terpakai ditulis ulang dalam urutan acak | **Terkonfirmasi** |
| Baris `votes` tidak bisa dibaca akun mana pun lewat RLS, termasuk `super_admin` | **Terkonfirmasi** (uji lokal) |
| Suara yang masuk tidak dicatat satu per satu di log audit | **Terkonfirmasi** |
| Aplikasi tidak meminta nama atau identitas pemilih | **Terkonfirmasi** |

### Batas jaminannya

- Pemisahan ini berlaku pada **struktur data dan akses aplikasi**. Pihak dengan akses administrator ke Supabase atau server berada di luar perlindungan RLS. Jejak yang bisa memasangkan token dengan suara dikurangi, **tidak dihilangkan**: log internal database, backup, dan akses langsung selama pemilihan berjalan tetap di luar perlindungan ini. Baris yang dibuat sebelum migrasi `0005` tidak diubah.
- Pada pemilihan dengan sedikit pemilih, angka agregat bisa mengungkap pilihan. Contohnya bila semua suara jatuh ke kandidat yang sama. Mode **Live** menambah risiko ini, karena perubahan angka terlihat selama pemungutan suara. Pilih **Setelah Pemilihan Selesai** bila kerahasiaan penting.
- Pembagian token dilakukan di luar aplikasi. Bila panitia mencatat token milik setiap orang, catatan itu harus dijaga.
- Aplikasi tidak bisa mencegah orang lain melihat layar pemilih.

## 4. Integritas suara

| Ancaman | Perlindungan | Status |
|---|---|---|
| Token dipakai dua kali | Baris token dikunci `FOR UPDATE` di dalam transaksi | **Terkonfirmasi**; pengiriman ulang ditolak dalam uji lokal |
| Banyak pengiriman serentak dengan token yang sama | Mekanisme yang sama | **Terkonfirmasi** di Postgres lokal: 100 pengiriman paralel menghasilkan satu suara. Beban nyata **Belum terverifikasi** |
| Suara di luar jadwal atau saat ditutup | Diperiksa di database dengan jam database | **Terkonfirmasi** |
| Pilihan dimanipulasi dari browser | Jumlah, duplikasi, dan kepemilikan kandidat diperiksa di database | **Terkonfirmasi** |
| Suara tersimpan sebagian | Satu transaksi, semua atau tidak sama sekali | **Terkonfirmasi** |
| Penghitungan melenceng | Hasil dihitung dari baris suara, bukan penghitung terpisah | **Terkonfirmasi** |
| Kandidat atau jabatan diubah setelah ada suara | Trigger database | **Terkonfirmasi** |
| Suara atau token terpakai diubah | Trigger database, berlaku juga untuk service role | **Terkonfirmasi** |
| Arsip diubah | Trigger database | **Terkonfirmasi** |

Aplikasi membuktikan bahwa **token** hanya dipakai sekali. Aplikasi **tidak** bisa membuktikan bahwa satu orang hanya memegang satu token. Pemeriksaan itu tugas panitia saat pembagian.

## 5. Token

- Dibuat dengan `crypto.randomInt` dari 31 karakter, sepanjang 10 karakter.
- Disimpan sebagai HMAC-SHA256 dengan kunci rahasia server (`VOTE_TOKEN_PEPPER`), ditambah empat karakter terakhir.
- Kode asli hanya dikirim sekali ke layar panitia yang membuatnya.
- `VOTE_TOKEN_PEPPER` **wajib** diisi nilai acak sebelum token pertama dibuat. Server menolak menyala bila nilainya kosong, terlalu pendek, atau memakai nilai contoh. Mengganti nilainya membuat semua token yang belum dipakai tidak dikenali.

## 6. Log audit

Tabel `audit_logs` menolak `UPDATE`, `DELETE`, dan `TRUNCATE` lewat trigger. Yang dicatat:

| `action` | Kejadian | `metadata` |
|---|---|---|
| `admin_login_success`, `admin_logout` | Login berhasil, logout | – |
| `admin_login_failed`, `admin_login_rate_limited` | Login gagal, login ditahan | nama samaran akun, alasan |
| `profile_role_changed` | Role akun dibuat atau diubah, termasuk lewat dashboard Supabase | role lama dan baru |
| `create_election` | Pemilihan dibuat | judul, status, visibilitas |
| `update_election_schedule` | Jadwal, status, atau visibilitas diubah | nilai lama dan baru |
| `add_candidate` | Kandidat ditambahkan | pemilihan, nomor urut, nama |
| `generate_voter_tokens` | Token dibuat | jumlah |
| `revoke_voter_token` | Token dicabut | pemilihan |
| `soft_delete_election` | Pemilihan dihapus dari tampilan | judul, status sebelumnya |
| `token_failures_exceeded` | Banyak token salah dalam waktu singkat | batas yang dilewati |

Batasannya:

- Hanya kejadian di tabel ini yang dicatat.
- Suara yang masuk sengaja tidak dicatat per kejadian, karena waktunya bisa dicocokkan dengan orang di bilik.
- Log versi lama mungkin masih memuat `vote_cast_success` dan email akun. Log tidak bisa diubah.
- Belum ada halaman untuk membaca log (**Direncanakan**). `super_admin` dan `auditor` berhak membacanya lewat RLS.

## 7. Panduan mengembangkan dengan aman

- `SUPABASE_SERVICE_ROLE_KEY` dan `VOTE_TOKEN_PEPPER` hanya untuk server. Jangan memberi prefix `NEXT_PUBLIC_`.
- Jangan menambahkan kolom apa pun yang menghubungkan `votes` dengan token, akun, perangkat, atau alamat IP.
- Jangan mencatat token, pilihan, atau isi permintaan bilik suara di log server.
- Setiap Server Action panel wajib memanggil `requireRole()`, karena penulisan memakai service role.
- Metadata log audit hanya boleh memakai kunci yang terdaftar di `src/lib/security/audit.ts`.
- Jangan mengaktifkan access log di Caddy.
- Tabel baru wajib mengaktifkan RLS di migrasi yang sama.
- Perubahan pada `cast_vote()` wajib diuji: token ganda, token dicabut, pilihan di luar batas, dan kandidat dari jabatan lain.
- Jangan commit `.env*`, dump database, folder `migration-staging/`, atau `public/uploads/`.

Header `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy` diatur di `next.config.ts` untuk semua halaman. **Terkonfirmasi** dari response aplikasi lokal.

## 8. Melaporkan masalah keamanan

Jangan membuka Issue publik. Buka repository [`evoting-musykom`](https://github.com/PK-IMM-Kaizen/evoting-musykom), pilih tab **Security**, lalu **Report a vulnerability**. Fitur ini aktif di repository tersebut (diperiksa 31 Desember 2026).

Jangan menyertakan token pemilih, data pemilihan nyata, atau secret di laporan. Kebijakan umum organisasi ada di [Keamanan §7](/security/#7-melaporkan-masalah-keamanan).
