---
title: "Fitur dan Aturan Bisnis E-Voting"
description: "Peta halaman, hak akses, siklus status pemilihan, aturan validasi, dan batasan yang diketahui."
related: [evoting/admin-guide, evoting/api, evoting/database]
---

Semua isi halaman ini **Terkonfirmasi** dari kode `main` (`fecb4ac`), kecuali yang diberi label lain.

## 1. Peta halaman

| Path | Halaman | Akses | Sumber data |
|---|---|---|---|
| `/` | Beranda: pemilihan aktif dan terjadwal, pengumuman | publik | `elections`, `positions`, `announcements` |
| `/elections/[slug]` | Detail pemilihan dan kandidat | publik, kecuali Draf | `elections`, `positions`, `candidates` |
| `/results/[slug]` | Hasil | publik, mengikuti visibilitas hasil | `get_election_results()` |
| `/history` | Arsip: pemilihan Selesai dan Arsip | publik | `elections`, `archive_result_snapshots` |
| `/vote/[slug]` | Bilik suara | siapa pun dengan token | Server Action, `cast_vote()` |
| `/login` | Login panel | publik | Supabase Auth |
| `/dashboard` | Dashboard panitia | 3 role panel | `elections` |
| `/admin/elections/new` | Buat pemilihan | 3 role bisa membuka; hanya `super_admin` dan `election_admin` yang bisa menyimpan | Server Action |
| `/admin/elections/[id]` | Kelola jadwal, kandidat, token, QR | 3 role panel; `auditor` hanya baca | beberapa tabel |
| `/api/health` | Status server | publik | konfigurasi environment |

Halaman data dirender di server pada setiap permintaan (`force-dynamic`), tanpa cache halaman.

## 2. Matriks hak akses

| Tindakan | Publik / pemilih | `auditor` | `election_admin` | `super_admin` |
|---|---|---|---|---|
| Lihat pemilihan selain Draf, kandidat, arsip | ya | ya | ya | ya |
| Lihat Draf | – | panel | panel | panel |
| Memberikan suara | dengan token | dengan token | dengan token | dengan token |
| Buka Dashboard dan halaman kelola | – | ya | ya | ya |
| Buat pemilihan, ubah jadwal dan status | – | – | ya | ya |
| Tambah kandidat | – | – | ya | ya |
| Buat dan cabut token | – | – | ya | ya |
| Hapus pemilihan (bukan arsip historis) | – | – | ya | ya |
| Baca `audit_logs` lewat RLS | – | ya | – | ya |
| Baca semua `profiles` lewat RLS | – | – | – | ya |
| Baca baris `votes` langsung | – | – | – | – |

- Role `voter` ada di database, tetapi tidak dipakai aplikasi. Akun dengan role ini ditolak saat login.
- Perbedaan `super_admin` dan `election_admin` hanya ada di RLS (log audit dan profil), belum di panel.

## 3. Siklus status pemilihan

```mermaid title="Status pemilihan di panel"
stateDiagram-v2
  Draf: Draf (draft)
  Terjadwal: Terjadwal (scheduled)
  Aktif: Aktif (active)
  Selesai: Selesai (closed)
  Arsip: Arsip (archived)
  [*] --> Draf
  [*] --> Terjadwal
  [*] --> Aktif
  Draf --> Terjadwal
  Terjadwal --> Aktif: panitia mengubah status
  Aktif --> Selesai: panitia mengubah status
  Selesai --> Arsip
  Arsip --> [*]: terkunci
```

Diagram menunjukkan urutan yang disarankan. Aplikasi **tidak memaksakan** urutan ini: selama belum **Arsip**, status bisa diubah ke status mana pun, termasuk dari Selesai kembali ke Aktif.

| Status | Beranda | Arsip publik | Bilik suara | Hasil dengan `after_close` |
|---|---|---|---|---|
| `draft` | – | – | halaman tidak ditemukan | halaman tidak ditemukan |
| `scheduled` | tampil | – | tertutup | tertutup |
| `active` | tampil | – | terbuka bila di dalam jadwal | tertutup |
| `closed` | – | tampil | tertutup | terbuka |
| `archived` | – | tampil | tertutup | terbuka |

Tidak ada proses terjadwal yang mengubah status. Pemilihan `active` yang melewati waktu selesai menolak suara, tetapi tetap berlabel **Berlangsung** sampai panitia mengubahnya.

## 4. Alur pemungutan suara

```mermaid title="Alur keputusan saat memilih"
flowchart TD
  A[Buka bilik suara] --> B{Aktif dan di dalam jadwal?}
  B -- tidak --> X[Bilik suara tidak dibuka]
  B -- ya --> C[Masukkan token]
  C --> D{Token ada, belum dicabut, belum dipakai?}
  D -- tidak --> E[Pesan error] --> C
  D -- ya --> F[Pilih kandidat]
  F --> G{Jumlah sesuai batas?}
  G -- tidak --> F
  G -- ya --> H[Konfirmasi]
  H -- ubah --> F
  H -- kirim --> I{cast_vote memeriksa ulang semuanya}
  I -- gagal --> J[Tidak ada yang tersimpan]
  I -- berhasil --> K[Suara tersimpan dan token hangus]
  K --> C
```

Pemeriksaan di browser hanya membantu pemilih. Keputusan akhir ada di `cast_vote()`, yang memeriksa ulang status, jadwal, token, dan pilihan dalam satu transaksi. Urutan teknisnya ada di [Arsitektur §4](/evoting/architecture/#4-alur-utama).

## 5. Aturan bisnis dan validasi

### 5.1 Pemungutan suara

| Aturan | Ditegakkan di |
|---|---|
| Satu token untuk satu pengiriman | `cast_vote()`: baris token dikunci, lalu ditandai terpakai |
| Token hanya berlaku untuk pemilihannya | Server Action dan `cast_vote()` |
| Status harus `active` dan waktu di dalam jadwal | Halaman, Server Action, dan `cast_vote()` |
| Semua jabatan harus diisi | Browser dan `cast_vote()` |
| Jumlah pilihan antara `min_choices` dan `max_choices` | Browser dan `cast_vote()` |
| Kandidat tidak boleh dipilih dua kali dalam satu jabatan | `cast_vote()` |
| Kandidat harus milik jabatan itu dan belum dihapus | `cast_vote()` |

Bila satu aturan gagal, seluruh pengiriman dibatalkan dan token tetap bisa dipakai.

### 5.2 Pengelolaan pemilihan

| Aturan | Ditegakkan di |
|---|---|
| Judul minimal 3 karakter, nama jabatan minimal 2 karakter | Server Action |
| Maksimal pilihan tidak lebih kecil dari minimal | Server Action dan `CHECK` database |
| Waktu selesai lebih akhir dari waktu mulai | Server Action dan `CHECK` database |
| Slug unik | `UNIQUE` database, termasuk terhadap pemilihan yang sudah dihapus |
| Nomor urut unik per jabatan | indeks unik database |
| Token 1–500 per batch | Server Action |
| Token terpakai tidak bisa dicabut | Server Action |
| Jadwal dan status terkunci setelah Arsip | Server Action dan RLS |
| Arsip historis tidak bisa diubah atau dihapus | Server Action, RLS, dan trigger |

Input jadwal dibaca sebagai WIB (UTC+7), disimpan sebagai `timestamptz`, dan ditampilkan kembali dalam WIB.

### 5.3 Penghitungan hasil

- Suara dihitung langsung dari baris `votes` setiap kali halaman hasil dibuka.
- Pemilihan berstatus `archived` yang punya **snapshot** memakai angka snapshot. Saat ini snapshot hanya dibuat oleh skrip impor arsip historis. Mengarsipkan pemilihan baru dari panel tidak membuat snapshot, dan hasilnya tetap dihitung dari `votes`.
- Kandidat diurutkan dari suara terbanyak. Bila sama, nomor urut lebih kecil di atas. Label **Terpilih** diberikan kepada peringkat 1 sampai `max_choices`, tanpa penanganan seri dan tanpa syarat suara minimal.

## 6. Batasan yang perlu diketahui

| Batasan | Dampak | Cara mengatasi |
|---|---|---|
| Permintaan Server Action dibatasi 1 MB (bawaan Next.js), sedangkan form foto menulis 5 MB | Foto di atas ±1 MB gagal, halaman menampilkan error | Kecilkan foto sebelum diunggah |
| Panel memuat 100 token terbaru, dan statistiknya dihitung dari baris itu | Angka di panel salah bila token lebih dari 100 | Gunakan statistik di halaman hasil |
| Visibilitas `hidden` juga menutup hasil dari panitia | Tidak ada tempat melihat hasil di aplikasi | Ubah visibilitas setelah hasil boleh dibuka, sebelum mengarsipkan |
| Kandidat, jabatan, dan judul tidak bisa diubah dari panel | Salah ketik tidak bisa diperbaiki | Periksa sebelum menyimpan |
| Panel hanya membuat satu jabatan | Pemilihan banyak jabatan belum bisa disiapkan dari panel, walaupun database dan bilik suara mendukungnya | Buat satu pemilihan per jabatan, masing-masing dengan token sendiri |
| Mode Live tidak memperbarui halaman otomatis | Angka di layar bisa tertinggal | Muat ulang halaman |
| Pemilihan yang dihapus tidak bisa dipulihkan dari panel | Perlu bantuan maintainer | Periksa judul sebelum menghapus |

Batas 1 MB dan batas 100 token dibuktikan dengan menjalankan aplikasi secara lokal pada 31 Desember 2026.
