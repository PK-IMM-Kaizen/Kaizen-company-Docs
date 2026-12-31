---
title: "Keputusan dan Riwayat E-Voting"
description: "Keputusan teknis, hal yang belum diputuskan, riwayat perubahan, perbedaan dokumen dan kode, serta cara verifikasi."
related: [evoting, evoting/security, changelog]
---

## 1. Keputusan yang sudah diterapkan

Kode `PD-xx` berasal dari `ROADMAP.md` di repository aplikasi. Status di kolom kanan menunjukkan kecocokannya dengan kode `main`.

| Keputusan | Alasan | Status |
|---|---|---|
| Aplikasi dibangun ulang, bukan memindahkan kode sistem lama | Kekurangan keamanan dan integritas di sistem lama | **Terkonfirmasi** |
| Pemilih memakai token sekali pakai (PD-01) | Tidak perlu akun atau identitas pemilih | **Terkonfirmasi** |
| Hasil terbuka setelah pemilihan selesai sebagai bawaan (PD-03) | Hasil sementara tidak memengaruhi pemilih | **Terkonfirmasi** |
| Batas pilihan diatur per jabatan (PD-04) | Bisa untuk ketua (1) maupun formatur (banyak) | **Terkonfirmasi** |
| Arsip sistem lama diimpor lewat file JSON yang divalidasi (PD-07) | Data sensitif lama tidak ikut terbawa | **Terkonfirmasi** (skripnya); hasil impor **Belum terverifikasi** |
| Aturan suara ditegakkan di fungsi database | Satu transaksi, tidak bergantung pada browser | **Terkonfirmasi** |
| Browser tidak mengakses Supabase langsung | Penulisan terpusat di server | **Terkonfirmasi** |
| Deployment resmi di LAN organisasi dengan HTTPS, tidak dipublikasikan | Akses terbatas pada lokasi pemilihan, dan LAN sendiri tidak dianggap aman | **Terkonfirmasi** konfigurasinya |
| Kandidat dan jabatan terkunci setelah suara pertama | Semua pemilih menerima surat suara yang sama | **Terkonfirmasi** |
| Suara tidak dicatat per kejadian di log audit | Kerahasiaan pemilih didahulukan | **Terkonfirmasi** |
| Palet mengikuti warna organisasi (PD-02) | Konsisten dengan identitas Kaizen | **Terkonfirmasi** di `globals.css` |

## 2. Yang masih perlu diputuskan

| Hal | Kondisi sekarang | Status |
|---|---|---|
| Masa simpan dan anonimisasi token, log, dan pemilihan yang dihapus (PD-05) | Belum ada kebijakan atau proses | **Perlu keputusan** |
| Kelola pengumuman dan halaman log audit (PD-06) | Role `auditor` sudah ada, halamannya belum | **Perlu keputusan** |
| Aturan hasil seri | Aplikasi mengurutkan berdasarkan nomor urut | **Perlu keputusan** |
| Hasil untuk panitia saat visibilitas Tertutup | Tidak bisa dilihat di aplikasi | **Perlu keputusan** |
| Membuka kembali atau menghapus pemilihan yang sudah berisi suara | Masih bisa dilakukan panitia selama belum diarsipkan | **Perlu keputusan** |
| Perangkat bilik: milik organisasi atau HP pribadi | Menentukan jenis sertifikat HTTPS ([Deployment §3](/evoting/deployment/#3-sertifikat-https)) | **Perlu keputusan** |
| Rotasi pepper token | Belum ada kebijakan. Rotasi membatalkan token yang belum dipakai | **Perlu keputusan** |
| Uji beban dan tinjauan keamanan independen | Belum ada catatan pelaksanaan | **Perlu keputusan** |

Keputusan tentang kelemahan keamanan yang belum diperbaiki tidak dicatat di portal publik ini.

## 3. Riwayat perubahan

Disusun dari riwayat Git `main`. Aplikasi belum memakai tag rilis; `package.json` bernilai `0.1.0`.

| Tanggal | Commit | Perubahan |
|---|---|---|
| 2 Des 2026 | `ec3a1ff` | Commit pertama |
| 2 Des 2026 | `a9586e7` | Perbaikan pengelolaan pemilihan di panel |
| 2 Des 2026 | `2eee7bc` | Perbaikan UI/UX |
| 2 Des 2026 | `37460e9` | Dokumentasi dan panduan pemakaian |
| 3 Des 2026 | `994977e` | Palet warna |
| 3 Des 2026 | `a08800c` | Perubahan alur pemilihan |
| 3 Des 2026 | `c91ff96` | Dukungan menjalankan pemilihan dari komputer lokal |
| 29 Des 2026 | `fecb4ac` | Token dibuat dengan `crypto.randomInt` (PR #1) |
| 31 Des 2026 | PR #4 | Pengetatan keamanan, migrasi `0005`, HTTPS di LAN, batas foto 4 MB, statistik token, tes otomatis dan CI |

Perubahan dokumentasi dicatat di [Changelog](/changelog/).

## 4. Perbedaan dokumen perencanaan dan kode

File `.md` di root repository aplikasi ditulis sebelum atau selama pengembangan. Bila berbeda, **kode yang benar**.

| Disebut di dokumen | Kondisi di kode |
|---|---|
| Rute `/api/vote` dan `/api/export` | Tidak ada. Suara dikirim lewat Server Action |
| Ekspor CSV atau PDF | Belum ada |
| Halaman `/archives`, `/audit-logs`, `/settings`, `/admin/announcements` | Belum ada |
| Tabel `voter_eligibility` (DPT) | Tidak ada di migrasi |
| Deteksi IP LAN otomatis di panel | Tidak ada. QR memakai alamat yang sedang dibuka |
| Beberapa jabatan per pemilihan | Didukung database dan bilik suara, belum didukung form panel |
| Hapus dilarang bila sudah ada suara atau sudah diarsipkan | Tombol hapus tetap tersedia, kecuali untuk arsip historis |
| Snapshot dibuat saat pemilihan ditutup atau diarsipkan | Hanya dibuat oleh skrip impor |
| Mode Live memperbarui angka berkala | Halaman harus dimuat ulang |
| Nama dan urutan file di `supabase/migrations/README.md` | Berbeda. Lihat [Database §8](/evoting/database/#8-migrasi) |

## 5. Cara dokumentasi ini diverifikasi

Pemeriksaan dilakukan 31 Desember 2026 pada `main` setelah PR #4.

| Cara | Cakupan |
|---|---|
| Membaca seluruh kode, migrasi, dan skrip | Semua halaman E-Voting |
| Menjalankan lima migrasi di Postgres lokal, sebagai role non-superuser seperti di Supabase | Constraint, trigger, hak akses per role, pengiriman paralel, pemulihan backup |
| Memutus koneksi server ke tiruan Supabase saat suara dikirim | Token dan suara tetap konsisten, dan layanan pulih tanpa dinyalakan ulang |
| Menjalankan alur lengkap lewat HTTPS dengan Caddy di satu komputer | Sertifikat, pembatasan panel, IP palsu dari klien, foto lewat server |
| Menjalankan aplikasi dengan data fiktif dan tiruan lokal API Supabase | Login, buat pemilihan, token, alur memilih, hasil, arsip, tampilan auditor |
| `tsc`, ESLint, dan `next build` | Kode aplikasi |

**Belum terverifikasi:**

- kondisi database, Storage, dan Auth di Supabase yang sebenarnya;
- pemakaian LAN dengan banyak perangkat dan firewall Windows;
- unggah foto sampai tersimpan di Supabase Storage;
- beban nyata banyak pemilih lewat jaringan;
- hasil cetak kupon dan poster QR.

Tidak ada koneksi ke database atau layanan yang dipakai organisasi selama pemeriksaan. Arti label status: [Status Verifikasi](/verification/#2-arti-label).
