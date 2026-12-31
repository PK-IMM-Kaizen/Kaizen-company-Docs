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
| "Ukuran foto maksimal 4 MB." | Foto terlalu besar | Kecilkan foto, lalu coba lagi |
| Kandidat tidak bisa ditambah | Sudah ada suara yang masuk, atau pemilihan sudah diarsipkan | Tidak bisa diubah. Putuskan sesuai tata tertib |
| Token lama tidak ada di tabel | Tabel memuat 100 token terbaru | Cari dengan 4 karakter terakhirnya. Statistik tetap menghitung semua token |
| "Terlalu banyak percobaan masuk." | Login gagal berulang | Tunggu 15 menit |
| "Panel hanya dapat dibuka dari komputer panitia." | IP komputer belum ada di `PANEL_IPS` | Hubungi maintainer |
| Peringatan sertifikat di browser | CA belum dipasang, atau jam perangkat salah | Jangan dilanjutkan. Hubungi maintainer |
| Kode token hilang sebelum dicetak | Kode hanya tampil satu kali | Cabut token itu, lalu buat yang baru |
| "Slug URL sudah dipakai pemilihan lain" | Slug sudah dipakai, termasuk oleh pemilihan yang dihapus | Isi slug lain |
| QR tidak bisa dibuka di HP | QR dibuat dari `localhost`, atau HP di jaringan lain | Buka panel lewat alamat HTTPS server, lalu cetak ulang ([Deployment §2](/evoting/deployment/#2-menyiapkan-server-lan)) |
| Pilihan pemilih sebelumnya masih terlihat | Pemilih berhenti sebelum mengirim | Muat ulang halaman sebelum pemilih berikutnya masuk |

### 1.2 Untuk maintainer

| Gejala | Penyebab | Tindakan |
|---|---|---|
| "Layanan masuk sedang bermasalah." | Internet server putus, project Supabase berhenti, atau migrasi `0005` belum diterapkan | Periksa koneksi, dashboard Supabase, lalu migrasi |
| Login berhasil tetapi kembali ke `/login` | Dibuka lewat HTTP | Gunakan alamat HTTPS |
| 502 dari Caddy | Aplikasi belum menyala di port 3210 | Jalankan `npm run server restart` |
| Server tidak menyala dan menyebut `VOTE_TOKEN_PEPPER` | Pepper kosong, terlalu pendek, atau nilai contoh | Isi nilai yang benar |
| Semua token ditolak setelah pindah server | `VOTE_TOKEN_PEPPER` berbeda | Jalankan `node scripts/check-token-pepper.mjs` dengan satu token yang belum dipakai. Bila `TIDAK COCOK`, kembalikan nilai semula |
| "Layanan sedang terganggu" | Supabase tidak terjangkau dari server | Ikuti [§2](#internet-atau-supabase-terputus) |
| Akun Auth ada, tetapi ditolak panel | Baris `profiles` belum ada, atau role `voter` | Isi profil ([§3](#3-mengelola-akun-panel)) |
| Halaman kosong tanpa error | Migrasi belum lengkap, atau RLS menolak | Periksa log Supabase dan [Database §5](/evoting/database/#5-rls) |
| `DELETE` pada `elections` ditolak | Pemilihan tidak boleh dihapus permanen | Lihat [Database §4](/evoting/database/#4-trigger) |
| Error "already exists" saat migrasi | File sudah pernah dijalankan | Jangan diulang. Periksa objek yang sudah ada |

## 2. Hari pemilihan

1. Satu orang memegang komputer server dan akun panel. Satu orang lain membagikan token.
2. Seminggu sebelumnya, pastikan project Supabase aktif. Project gratis dihentikan sementara setelah sekitar satu minggu tanpa aktivitas. Periksa lagi pada H-1.
3. Jalankan `npm run check:server` di server sebelum acara. Semua pemeriksaan harus lulus.
4. Jangan mengubah kode, environment, atau database selama pemungutan suara.
5. Catat setiap token yang dicabut beserta alasannya di berita acara.
6. Setelah selesai, ubah status ke **Selesai** dan cocokkan jumlah token terpakai dengan daftar hadir.

### Internet atau Supabase terputus

1. Minta pemilih tetap di bilik dan tidak menutup halaman. Pilihannya masih ada di layar.
2. Pindahkan server ke internet cadangan. Aplikasi tidak perlu dinyalakan ulang.
3. Tekan **Kirim Suara Final** sekali lagi. Suara dan status token disimpan dalam satu transaksi, jadi token yang sama tidak bisa menghasilkan dua suara.
4. Bila muncul "kemungkinan besar sudah tersimpan", cari token itu di panel dengan 4 karakter terakhirnya. Status **Terpakai** berarti suara sudah masuk.
5. Bila gangguan lama, hentikan antrean dan catat kejadiannya di berita acara.

Server berhenti menunggu Supabase setelah 10 detik. Token yang belum dipakai tidak hangus karena gangguan.

### Gladi

Lakukan gladi di [project staging](https://github.com/PK-IMM-Kaizen/evoting-musykom/blob/main/STAGING.md), bukan di project yang berisi data asli, karena suara di sana tidak bisa dihapus. Gunakan kandidat fiktif dan perangkat bilik yang sebenarnya. Daftar periksanya ada di [`DEPLOYMENT_LAN.md` §12](https://github.com/PK-IMM-Kaizen/evoting-musykom/blob/main/DEPLOYMENT_LAN.md#12-gladi-dan-daftar-periksa).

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
| Log audit | Pelaku per akun, tanpa email mentah |

- Menghapus pemilihan dari panel tidak menghapus foto kandidat dari Storage.
- **Perlu keputusan:** masa simpan token, log, dan pemilihan yang dihapus belum ditetapkan ([Keputusan §2](/evoting/decisions/#2-yang-masih-perlu-diputuskan)). Kolom `anonymized_at` diisi saat pemilihan ditutup dan jejak urutan token diacak, tetapi hash token tetap disimpan.

## 6. Backup

Perintah `pg_dump` untuk E-Voting ada di [`DEPLOYMENT_LAN.md`](https://github.com/PK-IMM-Kaizen/evoting-musykom/blob/main/DEPLOYMENT_LAN.md). Prinsip umum ada di [Backup & Recovery](/backup-recovery/). Khusus E-Voting:

- Buat backup sebelum migrasi, setelah persiapan selesai, dan setelah pemilihan ditutup.
- Simpan `VOTE_TOKEN_PEPPER` di tempat aman dan **terpisah** dari backup database. Tanpa nilai itu, token yang belum dipakai tidak berfungsi setelah pemulihan.
- Memulihkan backup lama saat pemilihan berjalan menghapus suara yang masuk setelah backup, dan membuat token yang sudah terpakai bisa dipakai lagi. Jangan melakukannya tanpa keputusan panitia.
- Backup database tidak memuat akun Auth dan file foto. Simpan salinan foto dan daftar email akun panel secara terpisah. Cara memulihkan akun `super_admin` ada di [`DEPLOYMENT_LAN.md` §9](https://github.com/PK-IMM-Kaizen/evoting-musykom/blob/main/DEPLOYMENT_LAN.md#9-backup-dan-pemulihan).
- Uji pemulihan di Postgres lokal dengan `scripts/verify-backup.mjs`. Skrip memulihkan backup ke database sementara, mencetak jumlah data tanpa isinya, dan mencoba migrasi `0005` di salinan itu.
- Backup memuat isi kotak suara. Batasi aksesnya dan jangan simpan di Git. Buat salinan terenkripsi di luar komputer server dengan `scripts/encrypt-backup.mjs`. Tanpa kata sandinya, salinan itu tidak bisa dibuka.

## 7. Serah terima kepengurusan

Pemasangan di laptop baru, daftar akses, akun cadangan, rotasi secret, dan daftar periksa serah terima ada di [`HANDOVER.md`](https://github.com/PK-IMM-Kaizen/evoting-musykom/blob/main/HANDOVER.md). Setiap akses penting dipegang minimal dua orang dengan akun sendiri.

## 8. Pekerjaan rutin

| Kegiatan | Frekuensi | Pelaku |
|---|---|---|
| Tinjau akun panel | sebelum setiap pemilihan dan setelah pergantian pengurus | maintainer |
| Tinjau Pull Request Dependabot dan hasil CodeQL | berkala | maintainer |
| Uji alur lengkap dengan data fiktif | sebelum setiap pemilihan | panitia dan developer |
| Cocokkan dokumentasi dengan kode | setiap merge ke `main` | developer |
