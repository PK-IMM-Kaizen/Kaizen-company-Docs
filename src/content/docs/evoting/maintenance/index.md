---
title: "Pemeliharaan E-Voting"
description: "Troubleshooting hari pemilihan, akun panel, pengumuman, data, backup, dan pekerjaan rutin E-Voting."
related: [evoting/admin-guide, evoting/deployment, backup-recovery]
---

## 1. Troubleshooting

### 1.1 Untuk panitia

| Gejala | Penyebab umum | Tindakan |
|---|---|---|
| Bilik suara tertutup padahal jam sudah mulai | Status masih Terjadwal | Ubah status ke **Aktif** |
| Pemilihan tetap "Berlangsung" setelah waktu habis | Status tidak berubah otomatis | Ubah ke **Selesai** |
| Hasil belum terbuka setelah waktu habis | Status belum Selesai | Ubah ke **Selesai** |
| Panitia tidak bisa melihat hasil | Visibilitas **Tertutup** juga berlaku untuk panitia | Ubah visibilitas bila hasil sudah boleh dibuka |
| Halaman error saat menambah kandidat | Foto lebih besar dari ±1 MB | Muat ulang, kecilkan foto, lalu coba lagi |
| Angka token berhenti di 100 | Panel hanya memuat 100 token terbaru | Lihat statistik di halaman hasil |
| Kode token hilang sebelum dicetak | Kode hanya tampil satu kali | Cabut token itu, lalu buat yang baru |
| Error `elections_slug_key` | Slug sudah dipakai, termasuk oleh pemilihan yang dihapus | Isi slug lain |
| QR tidak bisa dibuka di HP | QR dibuat dari `localhost`, atau HP di jaringan lain | Buka panel lewat alamat IP, lalu cetak ulang ([Deployment §2](/evoting/deployment/#2-menjalankan-lewat-wi-fi-atau-lan)) |
| Tombol **Salin Link** tidak bereaksi | Browser membatasi clipboard tanpa HTTPS | Salin alamatnya secara manual |
| Pilihan pemilih sebelumnya masih terlihat | Pemilih berhenti sebelum mengirim | Muat ulang halaman sebelum pemilih berikutnya masuk |

### 1.2 Untuk maintainer

| Gejala | Penyebab | Tindakan |
|---|---|---|
| Semua token ditolak setelah pindah server | `VOTE_TOKEN_PEPPER` berbeda | Kembalikan nilai semula |
| Akun Auth ada, tetapi ditolak panel | Baris `profiles` belum ada, atau role `voter` | Isi profil ([§3](#3-mengelola-akun-panel)) |
| Halaman kosong tanpa error | Migrasi belum lengkap, atau RLS menolak | Periksa log Supabase dan [Database §5](/evoting/database/#5-rls) |
| `DELETE` pada `elections` tidak menghapus baris | Perilaku trigger arsip | Lihat [Database §4](/evoting/database/#4-trigger) |
| Error "already exists" saat migrasi | File sudah pernah dijalankan | Jangan diulang. Periksa objek yang sudah ada |

## 2. Hari pemilihan

1. Satu orang memegang komputer server dan akun panel. Satu orang lain membagikan token.
2. Buka `/api/health` dan coba satu suara di pemilihan **uji coba** sebelum acara.
3. Jangan mengubah kode, environment, atau database selama pemungutan suara.
4. Catat setiap token yang dicabut beserta alasannya di berita acara.
5. Setelah selesai, ubah status ke **Selesai** dan cocokkan jumlah token terpakai dengan daftar hadir.

Bila internet terputus, suara tidak bisa dikirim, tetapi token tidak hangus. Pemilih bisa mencoba lagi setelah koneksi pulih. Bila tidak jelas apakah suara sudah terkirim, masukkan token yang sama. Pesan "sudah pernah digunakan" berarti suara sudah tersimpan.

## 3. Mengelola akun panel

Panel belum punya menu pengelolaan akun. Maintainer mengerjakannya di dashboard Supabase:

1. Buat pengguna di **Authentication → Users**.
2. Tambahkan baris `profiles` dengan `id` yang sama, `full_name`, dan `role` sesuai tugas:

   | Role | Untuk |
   |---|---|
   | `election_admin` | panitia yang menjalankan pemilihan |
   | `auditor` | saksi atau pengawas |
   | `super_admin` | maintainer |

3. Untuk mengganti kata sandi, gunakan fitur Supabase Auth.
4. Setelah kepengurusan berganti, nonaktifkan akun lama di Supabase Auth.

Untuk akun `super_admin`, tersedia skrip di [Pengembangan §4](/evoting/development/#4-akun-pertama). Jangan memakai satu akun bersama, karena log audit mencatat pelaku per akun.

## 4. Pengumuman

Beranda menampilkan maksimal 6 pengumuman terbaru dari tabel `announcements` yang `is_published = true`. Belum ada form di panel, jadi maintainer mengisinya lewat Supabase Table Editor. Isi yang diterbitkan langsung terlihat publik.

## 5. Data dan masa simpan

| Data | Sifat |
|---|---|
| Nama, foto, visi, dan misi kandidat | Publik sejak pemilihan tidak lagi Draf. Foto berada di bucket publik |
| Hash token dan waktu pemakaian | Hanya role panel |
| Isi kotak suara | Tidak bisa dibaca lewat aplikasi, hanya hasil agregat |
| Log audit | Memuat email akun panel yang login |

- Menghapus pemilihan dari panel tidak menghapus foto kandidat dari Storage.
- **Perlu keputusan:** masa simpan token, log, dan pemilihan yang dihapus belum ditetapkan ([Keputusan §2](/evoting/decisions/#2-yang-masih-perlu-diputuskan)). Kolom `anonymized_at` sudah ada, tetapi belum ada prosesnya.

## 6. Backup

Repository tidak berisi skrip backup. Prinsip umum ada di [Backup & Recovery](/backup-recovery/). Khusus E-Voting:

- Buat backup setelah persiapan selesai dan setelah pemilihan ditutup.
- Simpan `VOTE_TOKEN_PEPPER` di tempat aman dan **terpisah** dari backup database. Tanpa nilai itu, token yang belum dipakai tidak berfungsi setelah pemulihan.
- Memulihkan backup lama saat pemilihan berjalan menghapus suara yang masuk setelah backup, dan membuat token yang sudah terpakai bisa dipakai lagi. Jangan melakukannya tanpa keputusan panitia.
- Backup memuat isi kotak suara. Batasi aksesnya dan jangan simpan di Git.

## 7. Pekerjaan rutin

| Kegiatan | Frekuensi | Pelaku |
|---|---|---|
| Tinjau akun panel | sebelum setiap pemilihan dan setelah pergantian pengurus | maintainer |
| Tinjau Pull Request Dependabot dan hasil CodeQL | berkala | maintainer |
| Uji alur lengkap dengan data fiktif | sebelum setiap pemilihan | panitia dan developer |
| Cocokkan dokumentasi dengan kode | setiap merge ke `main` | developer |
