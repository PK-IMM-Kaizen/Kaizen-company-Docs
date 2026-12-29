# 01 — Gambaran Proyek

← [Kembali ke navigasi](../../README.md) · Berikutnya: [02 Memulai](../02-getting-started/README.md)

## 1. Tujuan proyek

Website PK IMM Kaizen adalah kanal digital resmi Pimpinan Komisariat IMM Kaizen. Tujuannya:

1. Menyediakan informasi resmi organisasi: profil, berita, agenda, kepengurusan, bidang, alumni, dan kontak.
2. Memungkinkan pengurus mengelola konten sendiri lewat dashboard, tanpa developer.
3. Menyediakan kanal partisipasi publik: pendaftaran DAD dan kotak aspirasi, dengan data pribadi pendaftar yang tertutup dari publik.
4. Mendukung promosi dan pemesanan produk unit usaha Kaizen Company (Ekowir).

## 2. Ruang lingkup

### 2.1 Termasuk (sudah ada di `main`) — Terkonfirmasi

| Area | Isi |
|---|---|
| Halaman publik | Beranda, Profil, Bidang, Kepengurusan, Berita (daftar + detail), Alumni, Kontak, Aspirasi, Pendaftaran DAD, Twibbon, Kaizen Company |
| Dashboard | Ringkasan, Pendaftar DAD, Aspirasi, Alumni, Berita, Agenda, Kepengurusan, Bidang, Produk Ekowir, Profil Organisasi, Pengguna & Akses, Pengaturan Web |
| Server | 5 Route Handler: login, manajemen akun, status akun, revalidasi berita, pendaftaran DAD ([06 API](../06-api/README.md)) |
| Pengaturan tanpa deploy | Maintenance global/per halaman, pengumuman, nomor WhatsApp bantuan, akses halaman dashboard untuk role admin |
| SEO | Metadata, gambar Open Graph, `robots.txt`, `sitemap.xml`, data terstruktur JSON-LD |

### 2.2 Tidak termasuk — Terkonfirmasi (tidak ada di kode)

- Payment gateway. Pembayaran DAD lewat transfer manual dan unggah bukti; pemesanan produk lewat WhatsApp.
- Pendaftaran akun pengurus secara mandiri. Akun dashboard dibuat oleh Super Admin.
- Notifikasi otomatis (email atau WhatsApp).
- Aplikasi mobile native.
- Publikasi otomatis ke WhatsApp Channel (hanya tautan keluar).

## 3. Pengguna sistem

| Pengguna | Akses | Cara masuk |
|---|---|---|
| Pengunjung | Semua halaman publik, kirim aspirasi (boleh anonim), buat twibbon, pesan produk via WhatsApp | tanpa akun |
| Calon peserta DAD | Mengisi formulir DAD saat pendaftaran dibuka | tanpa akun |
| Admin (pengurus bidang) | Modul konten dashboard, kecuali yang dibatasi Super Admin | akun dari Super Admin, login di `/login` |
| Super Admin | Semua modul, termasuk Profil Organisasi, Pengguna & Akses, Pengaturan Web | akun dashboard role `superadmin` |

Rincian hak akses per modul: [04 Fitur §3](../04-features/README.md#3-matriks-hak-akses).

## 4. Ringkasan status fitur

| Fitur | Status | Catatan |
|---|---|---|
| Konten publik (berita, agenda, pengurus, bidang, alumni, profil, kontak) | **Terkonfirmasi** | Halaman utama di-cache 5 menit (ISR), berita bisa direvalidasi langsung dari dashboard |
| Pendaftaran DAD lewat server | **Terkonfirmasi** | Browser tidak menulis tabel atau bucket DAD secara langsung ([alur](../03-architecture/README.md#42-pendaftaran-dad)) |
| Kotak aspirasi | **Terkonfirmasi** | Nama opsional, tersimpan sebagai `Anonim` bila kosong |
| Twibbon video | **Terkonfirmasi** | Diproses di browser (canvas + video) |
| Katalog Kaizen Company | **Terkonfirmasi** | Pemesanan lewat tautan `wa.me`, mendukung pre-order dan DP |
| Dashboard berbasis role | **Terkonfirmasi** | Dicek di proxy, Route Handler, dan RLS |
| Log aktivitas dashboard | **Terkonfirmasi** | Identitas pelaku diisi database dari sesi login (trigger) |
| Unggah foto alumni | **Terkonfirmasi** tidak berfungsi | Kode memakai bucket `alumni_photos`, tetapi bucket itu tidak ada di Production ([15 Status Verifikasi](../15-verification-status/README.md#1-hasil-verifikasi)) |
| Perubahan keamanan di Pull Request terbuka | **Direncanakan** | Belum ada di `main`; lihat [08 Pengembangan §6](../08-development/README.md#6-pull-request-yang-masih-terbuka) |

## 5. Istilah

| Istilah | Arti |
|---|---|
| DAD | Darul Arqam Dasar, perkaderan tingkat dasar IMM |
| BPH | Badan Pengurus Harian (Ketua Umum, Sekretaris Umum, Bendahara Umum) |
| Ekowir | Ekonomi dan kewirausahaan; produk dijual lewat Kaizen Company |
| PWMU.CO | Portal berita eksternal; berita bisa ditautkan dari sana |
| RLS | Row Level Security, aturan akses per baris di Postgres |
| ISR | Incremental Static Regeneration, halaman di-cache lalu diperbarui berkala |
