# 04 — Fitur

← [03 Arsitektur](../03-architecture/README.md) · Berikutnya: [05 Database](../05-database/README.md)

## 1. Daftar dokumen fitur

| Dokumen | Isi |
|---|---|
| [Fitur publik](public.md) | Beranda, profil, berita, kepengurusan, bidang, alumni, kontak, aspirasi, DAD, twibbon, Kaizen Company, maintenance |
| [Fitur dashboard](dashboard.md) | Login dan semua modul dashboard, termasuk menu khusus Super Admin |

## 2. Peta halaman

| Path | Halaman | Sumber data | Status |
|---|---|---|---|
| `/` | Beranda | `agendas`, `news`, `pengurus` | **Terkonfirmasi** |
| `/profil` | Profil organisasi | konten halaman | **Terkonfirmasi** |
| `/bidang` | Profil bidang | `divisions` | **Terkonfirmasi** |
| `/kepengurusan` | Kepengurusan | `pengurus` | **Terkonfirmasi** |
| `/berita`, `/berita/[id]` | Berita | `news` (hanya yang terbit) | **Terkonfirmasi** |
| `/alumni` | Alumni | `alumni` | **Terkonfirmasi** |
| `/kontak` | Kontak | `organization_profile` | **Terkonfirmasi** |
| `/aspirasi` | Kotak aspirasi | menulis `aspirations` | **Terkonfirmasi** |
| `/daftar-dad` | Pendaftaran DAD | `site_settings`, `/api/dad/register` | **Terkonfirmasi** |
| `/twibbon` | Twibbon video | diproses di browser | **Terkonfirmasi** |
| `/kaizen-company` | Katalog produk | `products` (hanya yang tersedia) | **Terkonfirmasi** |
| `/login` | Login pengurus | `/api/auth/login` | **Terkonfirmasi** |
| `/dashboard/*` | Dashboard | lihat [Fitur dashboard](dashboard.md) | **Terkonfirmasi** |

## 3. Matriks hak akses

Hak akses data ditegakkan oleh RLS di database. Proxy dan menu dashboard mengikuti aturan yang sama. Semua baris **Terkonfirmasi** dari policy Production (29 Des 2026).

| Data / modul | Pengunjung (anon) | Admin | Super Admin |
|---|---|---|---|
| Berita | baca yang terbit | baca, tulis, hapus | baca, tulis, hapus |
| Agenda, pengurus, bidang, alumni, produk | baca | baca, tulis, hapus | baca, tulis, hapus |
| Profil organisasi | baca | baca | baca, tulis |
| Aspirasi | kirim saja (tidak bisa membaca) | baca, ubah status, hapus | baca, ubah status, hapus |
| Pendaftar DAD (data, foto, bukti) | tidak ada akses langsung; daftar lewat server | data: baca, ubah, hapus; file: baca, hapus. **Hanya bila halaman Pendaftar DAD tidak dibatasi untuknya** | data: baca, ubah, hapus; file: baca, hapus |
| Buka/tutup pendaftaran DAD (`is_dad_open`) | baca | ubah, dengan syarat yang sama seperti baris di atas | ubah |
| Pengaturan web (`web_settings`) | baca | baca | baca, tulis |
| Akun pengurus | – | hanya baris profil sendiri | kelola lewat `/api/users` |
| Log aktivitas | – | baca, tambah | baca, tambah |

Menu khusus Super Admin: Profil Organisasi, Pengguna & Akses, Pengaturan Web. Admin yang membuka alamatnya dialihkan ke Dashboard.

## 4. Status implementasi

| Status | Fitur |
|---|---|
| **Terkonfirmasi** | Semua halaman di §2, modul dashboard di [Fitur dashboard](dashboard.md), ekspor CSV/ZIP pendaftar DAD, ID card, QR code pendaftaran, log aktivitas |
| **Terkonfirmasi** tidak berfungsi | Unggah foto alumni (bucket yang dipakai kode tidak ada di Production) |
| **Direncanakan** | Perubahan yang masih berupa Pull Request terbuka ([08 Pengembangan §6](../08-development/README.md#6-pull-request-yang-masih-terbuka)) |
| **Perlu keputusan** | Kebijakan masa simpan data pendaftar DAD dan bukti pembayaran ([14 Keputusan §8](../14-project-decisions/README.md#8-masa-simpan-data-pendaftar-dad)) |
