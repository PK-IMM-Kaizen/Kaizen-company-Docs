---
title: "Fitur Dashboard"
description: "Modul dashboard pengurus untuk Admin dan Super Admin."
related: [features, database, maintenance]
---

Untuk pengurus dengan role **Admin** atau **Super Admin**. Semua isi **Terkonfirmasi** dari kode `main` kecuali diberi label lain.

## 1. Akun dan login

- Akun tidak bisa dibuat sendiri. Super Admin membuatnya di menu **Pengguna & Akses**.
- Login di `/login` dengan email dan kata sandi.
- Akun yang tidak punya role dashboard ditolak dengan pesan generik yang sama seperti password salah.

| Pesan | Arti / tindakan |
|---|---|
| "Email atau kata sandi tidak valid" | Periksa ketikan, Caps Lock, dan spasi. Bila tetap gagal, hubungi Super Admin (akun mungkin belum punya role). |
| Login diblokir sementara | Sudah **3 kali** salah. Tunggu **5 menit** (hitung mundur tampil di layar). |
| "Terlalu banyak permintaan" | Terlalu sering mencoba dalam waktu singkat. Tunggu sebentar. |
| Password benar tetapi tetap gagal | Akun mungkin **dinonaktifkan**. Hubungi Super Admin. |

## 2. Tata letak

- Sidebar berisi menu sesuai role dan pengaturan **Akses Role Admin**. Di HP, sidebar dibuka lewat tombol menu.
- Daftar data memakai pencarian, filter, dan paginasi.
- Penghapusan selalu meminta konfirmasi. Data yang dihapus tidak bisa dikembalikan dari dashboard.
- Menghapus **berita**, **produk Ekowir**, atau **pengurus** juga menghapus gambarnya di Storage (sejak PR #8, merge `c26d45a`). Hanya file di bucket modul itu yang dihapus; gambar statis dan tautan luar tidak disentuh. Bila penghapusan file gagal, baris tetap terhapus dan file tertinggal di Storage. **Terkonfirmasi** dari kode; belum diuji dengan akun dashboard di Production.
- Setiap perubahan penting dicatat ke **log aktivitas** (`system_logs`). Nama dan email pelaku diisi database dari akun yang sedang login, bukan dari browser.

## 3. Modul untuk Admin dan Super Admin

### 3.1 Dashboard (ringkasan)

Statistik berita (terbit dan draft), produk, pengurus, alumni; berita terbaru; aktivitas terakhir.

### 3.2 Kelola Berita

1. Pilih sumber: **Berita Internal** (tulis isi dan unggah foto) atau **PWMU.CO** (tautkan URL artikel; isi ringkasan dengan baik karena hanya ringkasan yang tampil).
2. Isi judul. Slug dibuat otomatis dari judul.
3. Isi ringkasan, isi, kategori, penulis, tanggal; unggah cover dan foto galeri (bucket `news_images`).
4. Pilih status **Draft** (tidak terlihat publik) atau **Terbit**.
5. Simpan. Dashboard memanggil `/api/revalidate/news` sehingga halaman publik langsung diperbarui pada kunjungan berikutnya.

Saran: jangan mengubah slug berita yang sudah terbit agar tautan lama tetap berfungsi.

### 3.3 Agenda Kegiatan

- Tambah agenda: judul, tanggal, bulan, waktu, lokasi, URL gambar (opsional).
- **Tandai selesai**: agenda disembunyikan dari Beranda untuk semua pengunjung tetapi tetap tersimpan (`agendas.is_completed`). Bisa ditampilkan kembali.
- Filter Semua / Aktif / Selesai.

### 3.4 Kepengurusan

Nama, jabatan, bidang/kelompok, foto (bucket `pengurus_photos`, disarankan rasio 1:1). Jabatan Ketua Umum, Sekretaris Umum, dan Bendahara Umum tampil sebagai BPH di Beranda.

### 3.5 Profil Bidang

Ubah deskripsi dan foto bidang yang sudah ada.

### 3.6 Data Alumni

Nama, angkatan, peran, prestasi, cerita singkat, foto.

**Terkonfirmasi tidak berfungsi:** unggah foto alumni. Kode memakai bucket `alumni_photos`, tetapi bucket ini tidak ada di Production (dicek 30 Des 2026). Menyimpan alumni tanpa foto tetap bisa. **Perlu keputusan:** membuat bucket itu lewat migrasi atau memindahkan unggahan ke bucket lain ([14 Keputusan §9](/decisions/#9-keputusan-tambahan-dari-hasil-verifikasi)).

### 3.7 Produk Ekowir

Nama, deskripsi, harga, kategori, gambar (bucket `ekowir_images`), status **Tersedia**, dan opsi **pre-order** (lama PO, minimal DP). Produk yang tidak tersedia tidak tampil di katalog.

### 3.8 Pendaftar DAD

Berisi **data pribadi**. Hanya Super Admin, dan Admin yang tidak dibatasi aksesnya ke halaman ini, yang bisa membuka data, foto, dan bukti bayar. Pembatasan ini juga ditegakkan database.

| Fungsi | Keterangan |
|---|---|
| Buka/tutup pendaftaran | Mengubah `site_settings.is_dad_open`; langsung berlaku di halaman publik dan di server |
| Cari dan filter | Status **Menunggu** (`pending`), **Lolos Verifikasi** (`verified`), **Ditolak** (`rejected`) |
| Detail & verifikasi | Data diri, foto, dan bukti pembayaran; ubah status |
| Bukti dan foto | Dibuka lewat signed URL yang berlaku **1 jam**. Muat ulang halaman bila tautan kedaluwarsa. |
| ID card | Pratinjau dan cetak |
| Ekspor | CSV (sesuai filter) dan ZIP berisi data + file |
| QR code | QR menuju halaman pendaftaran untuk dicetak |
| Hapus | Menghapus pendaftar secara permanen |

Aturan privasi: data pendaftar hanya untuk panitia. Jangan menyebarkan ekspor CSV/ZIP; simpan di tempat aman lalu hapus setelah tidak diperlukan.

### 3.9 Kotak Aspirasi

Filter kategori dan status, baca detail, ubah status **Menunggu** (`pending`) / **Diproses** (`process`) / **Selesai** (`resolved`) dengan catatan tindak lanjut, hapus spam.

## 4. Menu khusus Super Admin

### 4.1 Pengguna & Akses

| Aksi | Aturan |
|---|---|
| Buat akun | Email valid, kata sandi 8–72 karakter, role `admin` atau `superadmin`. Akun langsung aktif tanpa verifikasi email. |
| Ubah role / reset kata sandi | Kosongkan kata sandi bila tidak ingin mengubahnya |
| Nonaktifkan / aktifkan | Akun nonaktif tidak bisa login, dan sesi yang sedang berjalan ditolak (proxy dan RLS) |
| Hapus akun | Permanen |
| Pengaman | Tidak bisa menghapus, menonaktifkan, atau menurunkan role akun sendiri |

Saran: batasi role Super Admin pada sedikit orang dan tinjau daftar akun setiap pergantian kepengurusan.

### 4.2 Profil Organisasi

Nama, singkatan, tahun berdiri, deskripsi, alamat, email, Instagram, WhatsApp, logo (bucket `organization-assets`). Tampil di halaman Kontak dan bagian lain website.

### 4.3 Pengaturan Web

Berlaku tanpa deploy ulang. Tekan **Simpan Pengaturan** setelah mengubah.

| Tab | Fungsi |
|---|---|
| Akses Halaman Publik | Aktif/nonaktif per halaman publik dan maintenance global |
| Tampilan Maintenance | Judul dan pesan layar maintenance |
| Akses Role Admin | Halaman dashboard yang boleh dibuka role Admin. Ditegakkan di proxy; untuk Pendaftar DAD juga ditegakkan database |
| Pengaturan Lainnya | Tombol dan nomor WhatsApp bantuan, banner pengumuman, status pendaftaran DAD |

Format nomor WhatsApp: kode negara tanpa `+` (contoh pola `62xxxxxxxxxx`).
