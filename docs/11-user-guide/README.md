# 11 — Panduan Pengunjung

← [10 Pemeliharaan](../10-maintenance/README.md) · Berikutnya: [12 UI/UX dan Design System](../12-ui-ux-design-system/README.md)

Panduan langkah demi langkah untuk pengunjung website, tanpa akun.

Tentang tangkapan layar:

- Semua tangkapan layar diambil dari website Production `https://www.imm-kaizen.org` pada **30 Desember 2026**, di layar desktop (lebar ±1460 px).
- Nama orang yang tampil sebagai penulis berita atau contoh isian disamarkan (blur).
- Tampilan bisa berubah bila konten diperbarui pengurus.

Untuk dokumentasi teknis tiap fitur, lihat [04 Fitur publik](../04-features/public.md).

## 1. Mengakses website

1. Buka `https://www.imm-kaizen.org` di browser (Chrome, Edge, Firefox, atau Safari versi terbaru).
2. Alamat `https://imm-kaizen.org` otomatis dialihkan ke `https://www.imm-kaizen.org`. **Terkonfirmasi** (respons 308, diperiksa 30 Des 2026).
3. Website bisa dibuka di HP. Pada layar kecil, menu utama ada di tombol **Menu** (ikon garis) di kanan atas. **Terkonfirmasi** dari kode; tampilan HP belum diambil tangkapan layarnya.

![Beranda website PK IMM Kaizen di desktop: menu utama di atas, judul KAIZEN, tombol Profil Organisasi dan Lihat Berita, serta angka ringkas organisasi](img/01-beranda.jpg)

*Gambar 1. Beranda. Menu utama: Beranda, Profil, Kepengurusan, Bidang, Berita, Alumni, Kontak, serta tombol Kaizen Company dan Daftar DAD.*

## 2. Menavigasi halaman publik

| Menu | Alamat | Isi |
|---|---|---|
| Beranda | `/` | ringkasan organisasi, berita terbaru, agenda terdekat |
| Profil | `/profil` | identitas, sejarah nama, makna logo, visi dan misi |
| Kepengurusan | `/kepengurusan` | susunan pengurus per bidang |
| Bidang | `/bidang` | daftar bidang dan programnya |
| Berita | `/berita` | daftar berita dan artikel |
| Alumni | `/alumni` | profil alumni (kosong bila belum ada data) |
| Kontak | `/kontak` | alamat, kontak resmi, media sosial |
| Kaizen Company | `/kaizen-company` | katalog produk unit usaha |
| Daftar DAD | `/daftar-dad` | formulir pendaftaran Darul Arqam Dasar |

Halaman berikut tidak ada di menu utama, tetapi bisa diakses lewat tautan:

- `/aspirasi`: kotak aspirasi.
- `/twibbon`: generator twibbon.

Logo di kiri atas selalu kembali ke Beranda. Alamat yang tidak ada menampilkan halaman **Error 404**.

## 3. Membaca berita

1. Klik **Berita** di menu.
2. Pilih kategori dengan tombol filter (misalnya **Semua**, **Bidang Kader**, **Organisasi**), atau ketik kata kunci di kolom **Cari berita…**.
3. Klik kartu berita untuk membuka isinya.
4. Label di pojok kartu menunjukkan sumber berita: **Kaizen** (ditulis pengurus) atau nama media luar, misalnya **pwmu.co**.
5. Bila berita banyak, gunakan tombol halaman di bawah daftar.

![Halaman Berita Publikasi dengan tombol filter kategori, kolom pencarian, dan kartu berita bergambar](img/02-daftar-berita.jpg)

*Gambar 2. Daftar berita dengan filter kategori dan pencarian.*

![Halaman detail berita: jejak navigasi Beranda / Berita, judul berita, label bidang, tanggal rilis, dan foto utama. Nama penulis disamarkan](img/03-detail-berita.jpg)

*Gambar 3. Detail berita. Bagian atas memuat jejak navigasi, label bidang, tanggal rilis, dan penulis (disamarkan pada gambar ini).*

## 4. Melihat informasi organisasi

1. Klik **Profil** untuk identitas organisasi, filosofi nama, makna logo, visi, dan misi.
2. Panel **Data Organisasi** di kanan memuat ringkasan. Tombol **Hubungi Kami** membuka halaman Kontak.
3. Klik **Kepengurusan** untuk melihat pengurus per bidang, dan **Bidang** untuk program tiap bidang.

![Halaman Profil Organisasi: teks identitas organisasi, kartu filosofi nama dan anatomi logo, serta panel Data Organisasi](img/04-profil.jpg)

*Gambar 4. Profil organisasi.*

## 5. Pendaftaran DAD

**Status per 30 Des 2026: pendaftaran ditutup.** Saat ditutup, halaman menampilkan jendela **Pendaftaran belum dibuka** dan tombol **Kembali ke beranda**. Formulir tidak bisa diisi.

![Halaman Daftar DAD saat pendaftaran ditutup: jendela Pendaftaran belum dibuka dengan tombol Kembali ke beranda](img/05-daftar-dad-tutup.jpg)

*Gambar 5. Tampilan saat pendaftaran DAD ditutup.*

Saat pendaftaran dibuka oleh pengurus:

1. Klik **Daftar DAD** di kanan atas.
2. Isi **data diri**: nama lengkap, nomor WhatsApp, tempat dan tanggal lahir.
3. Isi **data kampus**: NIM, program studi, daerah asal, alamat tinggal sekarang.
4. Unggah **foto diri**: JPG, PNG, WEBP, GIF, HEIC, atau HEIF, maksimal 10 MB.
5. Unggah **bukti pembayaran**: format foto yang sama atau PDF, maksimal 5 MB.
6. Periksa ringkasan, lalu kirim.
7. Setelah berhasil, unduh **kartu peserta** (tombol **Unduh kartu (PNG)**) dan bergabung ke grup WhatsApp dari tautan yang tampil.

**Belum terverifikasi** di Production: tampilan formulir saat dibuka, karena pendaftaran sedang ditutup. Langkah di atas berasal dari kode ([04 Fitur §6](../04-features/public.md#6-pendaftaran-dad-daftar-dad)). Uji kirim formulir sengaja tidak dilakukan agar tidak membuat data pendaftar palsu di Production.

## 6. Membuat twibbon

Twibbon diproses **sepenuhnya di browser**. Foto Anda tidak diunggah ke server.

![Halaman Twibbon DAD 2026 dengan panduan 4 langkah: Unggah Foto, Atur Posisi, Unduh Video, Buat Caption](img/06-twibbon-panduan.jpg)

*Gambar 6. Panduan empat langkah di bagian atas halaman Twibbon.*

1. Buka `/twibbon`.
2. Klik **Upload Foto Sekarang** (atau ketuk area pratinjau), lalu pilih foto dari galeri.
3. Atur posisi: geser foto dengan mouse atau jari, dan gunakan tombol zoom (− / +, langkah 10%). Zoom dibatasi 40%–350% dari ukuran awal.
4. Klik **Download Video Twibbon**. Browser merekam satu putaran video bingkai (±25 detik) dengan progres dalam persen. Jangan menutup tab selama proses.
5. File tersimpan dengan nama `Twibbon-DAD-IMM-<angka>.mp4` atau `.webm`.
6. Isi **Nama Lengkap**, **Program Studi**, dan **Quotes / Motivasi**, lalu klik **Salin Caption** dan tempelkan saat mengunggah ke media sosial.

![Editor twibbon: pratinjau 4:5 dengan bingkai video di kiri, panel Pilih Foto dan Buat Caption di kanan. Contoh isian nama disamarkan](img/07-twibbon-editor.jpg)

*Gambar 7. Editor twibbon. Kiri: pratinjau 4:5. Kanan: pilih foto dan isi caption. Tombol caption aktif setelah tiga kolom wajib terisi.*

Hasil unduhan (**Terkonfirmasi** dari kode `src/app/twibbon/page.tsx`):

| Hal | Nilai |
|---|---|
| Jenis file | video, bukan gambar |
| Resolusi | 1080 × 1350 piksel (rasio 4:5) |
| Frame rate rekaman | 30 fps |
| Format | MP4 bila browser mendukung perekaman MP4; selain itu WebM |
| Durasi | satu putaran video bingkai |

**Belum terverifikasi:** format yang dihasilkan tiap browser tertentu. Dukungan MP4 di `MediaRecorder` berbeda antar browser dan versi. Bila hasil WebM tidak bisa diunggah ke media sosial, coba browser lain.

## 7. Mengirim aspirasi

1. Buka `/aspirasi`.
2. **Nama Lengkap** boleh dikosongkan. Bila kosong, aspirasi tercatat sebagai `Anonim`.
3. Pilih **Kategori Aspirasi**: Kritik & Saran Organisasi, Ide Program Kerja, Fasilitas & Layanan Kemahasiswaan, Aduan Khusus, atau Lainnya. Lalu tulis **Isi Aspirasi**.
4. Kirim. Aspirasi hanya bisa dibaca pengurus melalui dashboard.

![Halaman Suara Mahasiswa (kotak aspirasi): kolom nama opsional, pilihan kategori, dan kolom isi aspirasi](img/08-aspirasi.jpg)

*Gambar 8. Kotak aspirasi.*

Uji kirim aspirasi sengaja tidak dilakukan di Production.

## 8. Kaizen Company

1. Klik **Kaizen Company** di kanan atas.
2. Gulir ke **Katalog** untuk melihat produk yang tersedia.
3. Tombol pesan membuka WhatsApp dengan pesan berisi nama produk. Tidak ada pembayaran di website.
4. Tombol **IMM Kaizen** di kiri atas kembali ke website utama.

![Halaman Kaizen Company: judul Kemandirian Ekonomi Organisasi, tombol Lihat Katalog Produk dan Layanan Teknologi](img/09-kaizen-company.jpg)

*Gambar 9. Halaman Kaizen Company.*

## 9. Pertanyaan umum

| Masalah | Penyebab dan solusi |
|---|---|
| Halaman menampilkan pesan maintenance | Pengurus sedang menonaktifkan halaman itu. Coba lagi nanti. |
| Pendaftaran DAD tidak bisa diisi | Pendaftaran belum dibuka. Pantau media sosial resmi. |
| Twibbon tidak mau mengunduh | Pastikan foto sudah dipilih dan tab tetap terbuka sampai progres 100%. Coba browser lain bila gagal. |
| Konten baru belum tampil | Halaman publik diperbarui berkala (cache hingga 5 menit). Muat ulang beberapa saat kemudian. |
