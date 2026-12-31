---
title: "Gambaran E-Voting"
description: "Tujuan, ruang lingkup, pengguna, dan status fitur aplikasi E-Voting Musykom PK IMM Kaizen."
related: [evoting/user-guide, evoting/admin-guide, evoting/architecture]
---

E-Voting adalah aplikasi pemungutan suara untuk Musyawarah Komisariat (Musykom) dan pemilihan lain di PK IMM Kaizen. Pemilih masuk ke bilik suara dengan **token sekali pakai**, bukan dengan akun.

Aplikasi berjalan di **jaringan lokal (LAN) organisasi** dan tidak dipublikasikan ke internet. Databasenya memakai Supabase.

Aplikasi ini **terpisah** dari website PK IMM Kaizen: repository, database, dan akun pengelolanya berbeda. Dokumentasi website dimulai dari [Gambaran Proyek](/overview/).

> **Acuan:** branch `main` repository [`PK-IMM-Kaizen/evoting-musykom`](https://github.com/PK-IMM-Kaizen/evoting-musykom), setelah PR #4 (31 Desember 2026). Cara pemeriksaannya ada di [Keputusan dan Riwayat §5](/evoting/decisions/#5-cara-dokumentasi-ini-diverifikasi).

## 1. Tujuan proyek

1. Satu token hanya bisa dipakai untuk satu kali pengiriman suara.
2. Pilihan pemilih disimpan terpisah dari token yang dipakai.
3. Panitia bisa menyiapkan pemilihan, kandidat, dan token sendiri, tanpa developer.
4. Hasil dan arsip pemilihan bisa dibaca dari jaringan yang sama, sesuai pengaturan panitia.

### Masalah yang diselesaikan

Aplikasi ini menggantikan sistem lama (`go-voting`, dibuat dengan Nuxt dan Go). Dokumen audit di repository aplikasi mencatat kekurangan sistem lama. Tabel ini menunjukkan jawaban sistem baru.

| Kekurangan sistem lama | Sistem baru | Status |
|---|---|---|
| Data suara terhapus setiap server dijalankan ulang | Suara disimpan permanen di Postgres | **Terkonfirmasi** |
| Status dan jadwal pemilihan tidak dicek saat suara dikirim | Dicek di fungsi database `cast_vote()` | **Terkonfirmasi** |
| Tidak ada penguncian token, sehingga suara ganda mungkin terjadi | Baris token dikunci selama transaksi | **Terkonfirmasi** |
| Suara menyimpan `token_id` | Tabel `votes` tidak punya kolom token atau pemilih | **Terkonfirmasi** |
| Tiap jabatan wajib memilih tepat 13 kandidat | Batas minimal dan maksimal diatur per jabatan | **Terkonfirmasi** |
| Tidak ada layar konfirmasi sebelum suara dikirim | Pemilih meninjau pilihan sebelum mengirim | **Terkonfirmasi** |

## 2. Ruang lingkup

### 2.1 Sudah ada di `main`

| Area | Isi | Status |
|---|---|---|
| Halaman publik | Beranda, detail pemilihan dan kandidat, hasil, arsip | **Terkonfirmasi** |
| Bilik suara | Verifikasi token, pilih kandidat, konfirmasi, kirim | **Terkonfirmasi** |
| Panel Panlih | Dashboard, buat pemilihan, jadwal dan status, tambah kandidat, buat dan cabut token, link dan QR bilik suara, hapus pemilihan | **Terkonfirmasi** |
| Database | 10 tabel dengan RLS, fungsi `cast_vote()` dan `get_election_results()`, log audit append-only | **Terkonfirmasi** |
| Arsip historis | Skrip impor satu pemilihan dari sistem lama | **Terkonfirmasi** (skrip ada di repository) |

### 2.2 Dirancang, tetapi belum ada di aplikasi

Fitur berikut disebut di dokumen perencanaan repository aplikasi. Jangan menganggapnya tersedia.

| Fitur | Kondisi sekarang | Status |
|---|---|---|
| Ekspor hasil CSV atau PDF | Hanya ada fungsi bantu `sanitizeCsvCell()`, belum dipakai | **Direncanakan** |
| Kelola pengumuman di panel | Beranda bisa menampilkannya, tetapi tidak ada form untuk mengisinya | **Direncanakan** |
| Halaman log audit | Log dicatat di database, tetapi tidak ada halaman untuk membacanya | **Direncanakan** |
| Unggah dokumen pemilihan (SK, berita acara) | Tabel dan bucket sudah ada, tetapi belum dipakai aplikasi | **Direncanakan** |
| Ubah atau hapus kandidat, tambah jabatan kedua | Tidak ada di panel | **Direncanakan** |
| Pulihkan pemilihan yang dihapus, batalkan arsip, anonimisasi | Tidak ada di panel | **Direncanakan** |
| Daftar pemilih terdaftar (DPT) dan login pemilih | Tidak ada tabel maupun halaman | **Direncanakan** |

### 2.3 Tidak termasuk

- Aplikasi mobile native. Aplikasi berjalan di browser desktop dan HP.
- Verifikasi suara secara kriptografis (*end-to-end verifiable voting*) atau blockchain.

## 3. Pengguna sistem

| Pengguna | Kebutuhan | Cara masuk | Panduan |
|---|---|---|---|
| Publik | Melihat kandidat, hasil, dan arsip | tanpa akun | [Panduan Pemilih](/evoting/user-guide/) |
| Pemilih | Memberikan suara | token dari panitia | [Panduan Pemilih](/evoting/user-guide/) |
| Panitia Pemilihan (Panlih) | Menyiapkan dan menjalankan pemilihan | akun role `election_admin` atau `super_admin` | [Panduan Panitia](/evoting/admin-guide/) |
| Auditor | Melihat panel tanpa mengubah | akun role `auditor` | [Panduan Panitia §9](/evoting/admin-guide/#9-peran-auditor) |
| Developer dan maintainer | Mengembangkan dan merawat aplikasi | akses repository | [Pengembangan](/evoting/development/) |

## 4. Peta dokumentasi E-Voting

| Halaman | Isi |
|---|---|
| [Panduan Pemilih](/evoting/user-guide/) | Memberikan suara, arti pesan, membaca hasil |
| [Panduan Panitia](/evoting/admin-guide/) | Langkah kerja dari membuat pemilihan sampai mengarsipkan |
| [Fitur dan Aturan Bisnis](/evoting/features/) | Hak akses, siklus status, validasi, batasan |
| [Arsitektur](/evoting/architecture/) | Komponen, alur data, struktur folder |
| [Database](/evoting/database/) | ERD, tabel, fungsi, trigger, RLS, Storage |
| [API dan Server Action](/evoting/api/) | Endpoint, Server Action, RPC, pesan error |
| [Keamanan dan Integritas](/evoting/security/) | Perlindungan suara dan batas jaminannya |
| [Pengembangan](/evoting/development/) | Instalasi, konfigurasi, testing |
| [Deployment](/evoting/deployment/) | Menjalankan di LAN dengan HTTPS, dan migrasi |
| [Pemeliharaan](/evoting/maintenance/) | Troubleshooting dan pekerjaan rutin |
| [Keputusan dan Riwayat](/evoting/decisions/) | Keputusan teknis, batasan, riwayat, verifikasi |

## 5. Istilah

| Istilah | Arti |
|---|---|
| Musykom | Musyawarah Komisariat |
| Panlih | Panitia Pemilihan |
| Formatur | Kandidat yang dipilih untuk menyusun kepengurusan |
| Token | Kode acak `XXXXX-XXXXX` yang memberi hak satu kali memilih |
| Hint | Empat karakter terakhir token. Dipakai panitia untuk mengenali token tanpa melihat kodenya |
| Bilik suara | Halaman `/vote/[slug]` tempat pemilih memberikan suara |
| Jabatan | Posisi yang dipilih dalam satu pemilihan, dengan batas jumlah pilihan sendiri |
| Slug | Bagian alamat pemilihan, misalnya `formatur-contoh` di `/vote/formatur-contoh` |
| Snapshot | Rekap hasil akhir di tabel `archive_result_snapshots` |
| Arsip historis | Pemilihan dari sistem lama yang diimpor dan dikunci |
| Pepper | Kunci rahasia server untuk menghitung hash token |
