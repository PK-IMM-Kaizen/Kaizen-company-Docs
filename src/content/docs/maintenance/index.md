---
title: "Pemeliharaan"
description: "Troubleshooting, pemeliharaan rutin, data pribadi, dan backup."
related: [deployment, security, user-guide]
---

## 1. Troubleshooting

### 1.1 Untuk pengurus

| Gejala | Penyebab umum | Tindakan |
|---|---|---|
| Berita baru belum muncul | Status masih Draft, atau cache belum diperbarui | Pastikan status **Terbit**; muat ulang halaman. Cache halaman publik paling lama 5 menit. |
| Login diblokir | 3 kali salah kata sandi | Tunggu 5 menit |
| Kata sandi benar tetapi gagal | Akun dinonaktifkan atau belum punya role | Hubungi Super Admin |
| Menu dashboard hilang | Dibatasi lewat **Akses Role Admin** | Hubungi Super Admin |
| Bukti pembayaran DAD tidak tampil | Signed URL kedaluwarsa (1 jam) | Muat ulang halaman Pendaftar DAD |
| Pengunjung melihat layar maintenance | Maintenance global atau per halaman aktif | Periksa Pengaturan Web |
| Unggah gambar konten ditolak | File bukan gambar yang diizinkan, SVG, atau lebih dari 10 MB | Ubah ke JPG/PNG/WEBP, kecilkan ukuran |
| Unggah foto alumni gagal | **Terkonfirmasi**: bucket alumni tidak ada di Production. Simpan alumni tanpa foto dulu. | Laporkan ke developer ([05 Database §6](/database/#6-storage)) |

### 1.2 Untuk developer

| Gejala | Penyebab | Tindakan |
|---|---|---|
| Build gagal `supabaseUrl is required` | `NEXT_PUBLIC_SUPABASE_URL` tidak ada saat build | Isi environment (lokal atau Vercel) |
| `/dashboard` selalu kembali ke `/login` | Variabel Supabase tidak ada, sesi habis, atau akun tanpa role | Periksa environment dan `profiles.role` |
| Pendaftaran DAD menjawab 503 di Production | `LOGIN_GUARD_SECRET` belum diset | Set di environment Production |
| Query dari browser mengembalikan data kosong | RLS menolak (bukan error) | Periksa policy tabel dan role akun |
| "permission denied for function" | Fungsi baru tanpa `GRANT EXECUTE` | Tambahkan grant di migrasi ([07 Keamanan §5](/security/#5-panduan-mengubah-database)) |
| Gambar atau iframe dari domain baru tidak tampil | Diblokir Content Security Policy | Tambahkan domain ke `next.config.ts` lewat Pull Request ([07 Keamanan §6](/security/#6-pengembangan-aplikasi-yang-aman)) |
| Pengaturan Web tidak tersimpan | Tipe kolom atau policy `site_settings` tidak sesuai | Pastikan migrasi `site_settings_jsonb` diterapkan |

## 2. Pemeliharaan rutin

| Kegiatan | Frekuensi | Pelaku |
|---|---|---|
| Tinjau daftar akun dashboard; nonaktifkan/hapus pengurus yang sudah tidak menjabat | tiap pergantian kepengurusan, minimal 3 bulan sekali | Super Admin |
| Periksa alert keamanan GitHub (CodeQL, Dependabot, secret scanning) | tiap minggu | maintainer |
| Perbarui dependency dan uji ulang | berkala | developer |
| Cocokkan dokumentasi dengan kode setelah setiap merge | setiap merge | developer |
| Periksa log Vercel dan Supabase untuk error berulang | berkala | maintainer |

## 3. Data pribadi dan masa simpan

- Data pendaftar DAD (identitas, kontak, alamat, foto, bukti bayar) hanya untuk panitia.
- File ekspor CSV/ZIP tidak boleh disebar; hapus setelah tidak diperlukan.
- **Perlu keputusan:** kebijakan berapa lama data pendaftar dan bukti pembayaran disimpan setelah kegiatan, serta prosedur penghapusannya, belum ditetapkan ([14 Keputusan §8](/decisions/#8-masa-simpan-data-pendaftar-dad)).

## 4. Backup dan recovery (umum)

Kondisi lengkap, perbandingan strategi, dan prosedur pemulihan ada di [Backup & Recovery Center](/backup-recovery/).


- **Terkonfirmasi** (30 Des 2026): project memakai paket Supabase **Free**, yang **tidak** menyertakan backup terjadwal. Backup Storage juga belum ada. Data dan file yang terhapus tidak bisa dipulihkan. **Perlu keputusan:** [14 Keputusan §9](/decisions/#9-keputusan-tambahan-dari-hasil-verifikasi).
- Sebelum perubahan database besar, catat kondisi awal secara read-only dan siapkan SQL rollback.
- File Storage tidak ikut dipulihkan oleh rollback SQL. Penghapusan file bersifat permanen.
- Backup yang berisi data pribadi harus disimpan di tempat privat, tidak pernah di repository Git (termasuk repository ini).
- Folder `scripts/` di repository aplikasi berisi skrip pemeliharaan Storage. Jangan menjalankannya terhadap Production tanpa persetujuan dan tanpa uji lokal terlebih dahulu.

## 5. Memperbarui dokumentasi ini

Lihat [CONTRIBUTING](/contributing/). Setiap perubahan dicatat di [CHANGELOG](/changelog/).
