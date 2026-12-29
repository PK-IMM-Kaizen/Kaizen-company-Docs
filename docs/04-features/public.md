# Fitur Publik

← [04 Fitur](README.md) · Terkait: [Fitur dashboard](dashboard.md) · [03 Arsitektur](../03-architecture/README.md)

Semua fitur di halaman ini **Terkonfirmasi** dari kode `main` kecuali diberi label lain. Pengunjung tidak perlu akun.

## 1. Tampilan umum

- Semua halaman publik dibungkus `PublicShell`: Navbar, Footer, dan **MaintenanceGuard**.
- **MaintenanceGuard** membaca `site_settings.web_settings`. Bila maintenance global aktif atau halaman itu dinonaktifkan, pengunjung melihat layar maintenance (judul, pesan, dan tombol WhatsApp bantuan bila diaktifkan).
- **Pengumuman**: bila diaktifkan Super Admin, banner pengumuman tampil di halaman publik.
- Halaman Beranda, Berita, Bidang, Kepengurusan, dan Alumni di-render di server lalu di-cache paling lama **5 menit** (ISR). `sitemap.xml` diperbarui paling lama tiap **1 jam**.

> Batasan maintenance: layar maintenance hanya tampilan. Isi halaman tetap bisa terkirim ke browser. Jangan memakai maintenance untuk menyembunyikan informasi rahasia; ubah status atau hapus kontennya. Pengecualian: pendaftaran DAD **ditolak di server** bila halaman `/daftar-dad` atau seluruh website sedang maintenance.

## 2. Beranda (`/`)

Menampilkan agenda yang belum ditandai selesai, berita terbit terbaru, dan BPH. Pengurus dengan jabatan Ketua Umum, Sekretaris Umum, dan Bendahara Umum ditampilkan sebagai BPH dengan urutan tersebut.

## 3. Profil, Bidang, Kepengurusan, Alumni, Kontak

| Halaman | Isi | Data |
|---|---|---|
| `/profil` | sejarah, visi, misi organisasi | isi halaman (statis di kode) |
| `/bidang` | bidang strategis dan program | tabel `divisions` |
| `/kepengurusan` | struktur pengurus per bidang | tabel `pengurus` |
| `/alumni` | alumni dan tokoh inspiratif | tabel `alumni` |
| `/kontak` | alamat, email, Instagram, WhatsApp, peta, tautan WhatsApp Channel | tabel `organization_profile`, Google Maps Embed |

## 4. Berita (`/berita`, `/berita/[id]`)

- Hanya berita berstatus **terbit** (`published`) yang bisa dibaca publik, termasuk lewat URL langsung. Ini ditegakkan RLS.
- Ada dua jenis berita:
  - **Internal**: isi lengkap ditulis di dashboard.
  - **PWMU.CO**: halaman detail menampilkan ringkasan dan tombol menuju artikel asli di PWMU.CO.
- Halaman detail berisi metadata SEO dan data terstruktur, serta ajakan mengikuti WhatsApp Channel.

## 5. Kotak aspirasi (`/aspirasi`)

1. Pengunjung mengisi nama (opsional), kategori, dan pesan.
2. Bila nama dikosongkan, aspirasi tersimpan dengan nama `Anonim`.
3. Aspirasi baru berstatus **Menunggu** di dashboard.

Pengunjung hanya bisa **mengirim**, tidak bisa membaca aspirasi siapa pun. Panjang input dibatasi di database.

## 6. Pendaftaran DAD (`/daftar-dad`)

Formulir hanya bisa dikirim saat pendaftaran **dibuka** (`is_dad_open`) dan halaman tidak dalam maintenance.

Langkah bagi calon peserta:

1. **Data diri**: nama lengkap, nomor WhatsApp/HP, tempat dan tanggal lahir.
2. **Data kampus**: NIM, program studi, daerah asal, alamat tinggal sekarang.
3. **Foto**: JPG, PNG, WEBP, GIF, HEIC, atau HEIF, maksimal **10 MB**.
4. **Pembayaran**: unggah bukti transfer (format foto yang sama atau PDF), maksimal **5 MB**.
5. Setelah berhasil, peserta melihat layar sukses berisi **ID card** (bisa diunduh) dan tautan grup WhatsApp.

Aturan validasi (panjang maksimal, format NIM, jumlah digit nomor HP, rentang tanggal lahir) didefinisikan sekali di `src/lib/dadRegistration.ts` dan dipakai oleh browser maupun server.

Cara kerja teknis: [03 Arsitektur §4.2](../03-architecture/README.md#42-pendaftaran-dad) dan [06 API](../06-api/README.md#5-post-apidadregister).

Privasi: data pendaftar, foto, dan bukti bayar disimpan di tabel dan bucket **privat**. Publik tidak bisa membacanya.

## 7. Twibbon (`/twibbon`)

Generator twibbon video kegiatan. Foto pengguna digabung dengan bingkai video di browser (canvas dan elemen video). File tidak diunggah ke server. Halaman juga menyediakan caption untuk disalin.

Hasil unduhan (**Terkonfirmasi** dari kode): video 1080 × 1350 (4:5), direkam 30 fps dari canvas, MP4 bila browser mendukung dan WebM bila tidak, nama `Twibbon-DAD-IMM-<waktu>.<ext>`. Panduan pengguna: [11 §6](../11-user-guide/README.md#6-membuat-twibbon).

**Belum terverifikasi:** format yang dihasilkan tiap browser tertentu.

## 8. Kaizen Company (`/kaizen-company`)

- Menampilkan produk Ekowir yang ditandai **tersedia**.
- Produk bisa berjenis **pre-order** dengan estimasi lama PO dan minimal DP.
- Tombol pesan membuka WhatsApp (`wa.me`) dengan pesan berisi nama produk. Tidak ada pembayaran online.
