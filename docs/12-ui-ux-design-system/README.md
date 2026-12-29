# 12 — UI/UX dan Design System

← [11 Panduan Pengunjung](../11-user-guide/README.md) · Berikutnya: [13 SEO](../13-seo/README.md)

Dokumen ini disusun dari audit tampilan aktual, bukan dari spesifikasi lama. Spesifikasi UI/UX lama sudah dihapus dan **tidak** dipakai sebagai acuan.

Acuan audit:

- Kode `main` aplikasi commit `3b9a6b2`: `src/app/feed.css`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/common/`, halaman publik.
- Halaman Production, diperiksa 30 Des 2026 di desktop (lihat tangkapan layar di [11 Panduan Pengunjung](../11-user-guide/README.md)).
- Pemeriksaan DOM otomatis pada 6 halaman: `/`, `/berita`, `/profil`, `/twibbon`, `/aspirasi`, `/kepengurusan`.

Isi dokumen terbagi empat:

- §1–§3: design system yang **sudah diterapkan**.
- §4: pola UI yang dipakai.
- §5: inkonsistensi yang ditemukan.
- §6: rekomendasi yang **belum diterapkan**.

Audit ini hanya untuk halaman publik. Dashboard tidak diaudit rinci.

## 1. Gaya visual

**Terkonfirmasi.** Gaya "stiker" ala feed Instagram, mendekati neo-brutalism:

- latar maroon gelap dengan pola grid dan dekorasi bintang;
- kartu putih atau krem dengan **border tebal gelap** dan **bayangan offset tegas** (`shadow-[Npx_Npx_0…]`, sekitar 420 pemakaian);
- judul besar huruf kapital dengan outline;
- label kecil kuning berbentuk pil di atas judul (misalnya "PUSAT INFORMASI", "TENTANG KAMI");
- foto berita ditampilkan hitam-putih di kartu.

Nama tema di kode: **FEED THEME**, di `src/app/feed.css`.

## 2. Design token

Token utama didefinisikan di `:root` pada `src/app/feed.css` (prefiks `--mk-`). File ini dimuat **setelah** `globals.css`, sehingga token di sini yang berlaku.

### 2.1 Warna

| Token | Nilai | Peran |
|---|---|---|
| `--mk-maroon` | `#661718` | warna utama, latar hero, tombol gelap |
| `--mk-maroon-deep` | `#4a1011` | latar lebih gelap |
| `--mk-maroon-soft` | `#8a3a3b` | variasi lembut |
| `--mk-orange` | `#e28b27` | aksen, progres |
| `--mk-orange-deep` | `#c77a1f` | aksen gelap |
| `--mk-yellow` | `#f9cc57` | tombol utama, label pil |
| `--mk-cream` | `#fff6dc` | latar kartu dan input |
| `--mk-ink` | `#2a0d0e` | teks dan border utama |
| `--mk-pink` | `#c4585f` | aksen tambahan |

Token semantik yang dipetakan ulang ke palet di atas:

- `--primary` = maroon;
- `--accent` = oranye;
- `--accent-light` = kuning;
- `--text-primary` = ink;
- `--text-secondary` = `#5a3a3b`;
- `--text-muted` = `#8a6f70`;
- `--surface` = `#fdf9f6`;
- `--border` = `#ead9d6`.

Kontras (dihitung dengan rumus WCAG 2.x):

| Pasangan | Rasio | AA teks normal (4,5) |
|---|---|---|
| putih di atas maroon | 12,35 | lulus |
| kuning di atas maroon | 8,12 | lulus |
| oranye di atas maroon | 4,68 | lulus tipis |
| ink di atas krem | 16,75 | lulus |
| ink di atas kuning | 11,87 | lulus |
| ink 65% di atas krem | 5,52 | lulus |
| muted di atas putih | 4,58 | lulus tipis |
| **oranye di atas putih** | **2,64** | **gagal** |

### 2.2 Tipografi

Font di-host sendiri lewat `next/font` (`src/app/layout.tsx`): Poppins, Montserrat, Inter, Plus Jakarta Sans.

| Token | Font | Pemakaian |
|---|---|---|
| `--font-body` | Poppins | teks isi. Hasil cek di Production: body memakai Poppins, 16 px. |
| `--font-heading`, `.font-display` | Montserrat | judul, label, tombol |
| `.font-card` | Plus Jakarta Sans | teks kartu |

### 2.3 Radius dan bayangan

- Radius: `--mk-radius-sm` 14 px, `--mk-radius-md` 20 px (sama dengan `--radius`), `--mk-radius-lg` 28 px, `--mk-radius-xl` 36 px.
- Bayangan: `--mk-shadow-card`, `--mk-shadow-soft`, serta bayangan offset utilitas Tailwind.

## 3. Komponen bersama

Ada di `src/components/common/`, **Terkonfirmasi**.

| Komponen | Fungsi |
|---|---|
| `Navbar` | menu utama. Di bawah breakpoint `lg` (1024 px) berubah menjadi tombol **Menu** dengan panel layar penuh. |
| `Footer` | kaki halaman |
| `BrandLoader` | indikator memuat (`role="status"`, `aria-live="polite"`) |
| `NavProgress` | indikator perpindahan halaman |
| `PaginationBar` | navigasi halaman daftar |
| `RemoteImage` | gambar dari Storage dan URL luar |
| `LazyVideo` | video yang dimuat saat dibutuhkan |
| `MaintenanceGuard` | menampilkan pesan maintenance per halaman |
| `WhatsAppChannelCta` | ajakan bergabung ke saluran WhatsApp |
| `JsonLd` | data terstruktur SEO ([13 SEO](../13-seo/README.md)) |

Pustaka UI:

- Ikon: `lucide-react` (39 file) dan `react-icons` (3 file).
- Dialog dan notifikasi: `sweetalert2`.
- Kartu DAD: `html-to-image`, untuk mengekspor PNG.

## 4. Pola UI yang dipakai

| Pola | Implementasi | Status |
|---|---|---|
| Hero halaman | latar maroon melengkung, label pil, judul besar | **Terkonfirmasi** di semua halaman publik utama |
| Navigasi | menu atas sticky; tombol aksi (Kaizen Company, Daftar DAD) di kanan; item aktif bergaris bawah kuning | **Terkonfirmasi** |
| Halaman fokus | `/twibbon`, `/aspirasi`, `/kaizen-company` tidak memakai menu utama; ada tombol kembali | **Terkonfirmasi** |
| Jejak navigasi | detail berita: Beranda / Berita / judul | **Terkonfirmasi** |
| Filter dan pencarian | tombol kategori dan kolom cari di `/berita` | **Terkonfirmasi** |
| Loading | `loading.tsx` dengan `BrandLoader` di `/alumni`, `/bidang`, `/kepengurusan` | **Terkonfirmasi** |
| Empty state | teks "Belum ada …" untuk berita, agenda, alumni, bidang, pengurus | **Terkonfirmasi** |
| Error | halaman 404 khusus (`not-found.tsx`); detail berita yang tidak ada memberi status 404 sungguhan | **Terkonfirmasi** |
| Status tertutup | jendela modal "Pendaftaran belum dibuka" di `/daftar-dad` | **Terkonfirmasi** |
| Formulir bertahap | DAD: langkah data diri, kampus, foto, pembayaran, ringkasan | **Terkonfirmasi** dari kode |
| Progres proses | persentase saat merekam twibbon | **Terkonfirmasi** dari kode |
| Gerak | dekorasi berputar hanya aktif bila pengguna tidak meminta *reduced motion* | **Terkonfirmasi** (sebagian) |

Responsivitas memakai breakpoint bawaan Tailwind 4 (`sm` 640, `md` 768, `lg` 1024, `xl` 1280 px). Tampilan HP **belum diverifikasi dengan tangkapan layar**: jendela browser saat audit tidak bisa diperkecil.

## 5. Inkonsistensi yang ditemukan

Semua temuan di bawah **Terkonfirmasi** dari kode atau pemeriksaan DOM.

1. **Dua set token.** `globals.css` masih mendefinisikan palet merah lama (`--primary: #CC1021`, font Inter) yang lalu ditimpa `feed.css`. Pembaca kode bisa salah mengira palet yang berlaku.
2. **Banyak warna tertulis langsung.** Sekitar 175 kelas warna heksadesimal (`bg-[#…]`, `text-[#…]`) dan sekitar 180 kode hex di file TSX, alih-alih token.
3. **Breakpoint `xs:` tidak terdefinisi.** Kelas `xs:` dipakai 18 kali, tetapi tidak ada `--breakpoint-xs` di tema, jadi kelas itu tidak berpengaruh.
4. **Font yang dirujuk tetapi tidak dimuat.** `--font-condensed` (Anton) dan `--font-serif` (Playfair) didefinisikan tanpa font yang dimuat. Di sisi lain, Inter dimuat tetapi teks isi memakai Poppins.
5. **Dua pustaka ikon:** `lucide-react` dan `react-icons`.
6. **Teks sangat kecil.** Ada sekitar 92 pemakaian `text-[9px]`–`text-[11px]` di halaman publik, misalnya panduan twibbon.
7. **Kontras oranye.** Teks oranye di atas putih (2,64:1) tidak memenuhi WCAG AA bila dipakai untuk teks normal. Ada 36 pemakaian `text-[var(--mk-orange)]`; latar masing-masing belum dicek satu per satu.
8. **Fokus keyboard.** `outline-none` dipakai sekitar 80 kali, sedangkan `focus-visible` hanya sekitar 11 kali. Sebagian elemen kemungkinan tidak menampilkan indikator fokus.
9. **Tidak ada tautan "langsung ke konten"** (skip link) di semua halaman yang diperiksa.
10. **Urutan heading melompat** (misalnya h2 ke h4): 2 kali di `/` dan 1 kali di `/berita`.
11. **Kontrol tanpa nama aksesibel:** 1 tombol atau tautan per halaman di `/`, `/berita`, `/profil`, `/kepengurusan`.
12. **Input tanpa label terhubung:** 1 di `/berita` (kolom cari) dan 3 di `/twibbon`. Ketiga input twibbon punya teks label visual, tetapi tidak terhubung lewat `for`/`id`.
13. **`/twibbon` tidak punya elemen `<main>`.**
14. **Contoh isian memakai nama orang sungguhan** di placeholder kolom nama twibbon. Sebaiknya diganti contoh umum.
15. **Halaman fokus tanpa menu utama** (`/twibbon`, `/aspirasi`, `/kaizen-company`) memakai pola tombol kembali yang berbeda-beda.

Hal yang sudah baik:

- `lang="id"`;
- satu `h1` per halaman;
- semua `img` punya atribut `alt`;
- `BrandLoader` diumumkan ke pembaca layar;
- ukuran teks isi 16 px.

## 6. Rekomendasi (belum diterapkan)

Semua rekomendasi berstatus **Direncanakan** dan perlu Pull Request terpisah di repository aplikasi. Tidak ada perubahan UI dalam tugas dokumentasi ini.

| Prioritas | Rekomendasi | Mengatasi |
|---|---|---|
| Tinggi | Tambahkan gaya `focus-visible` yang jelas di setiap tempat yang memakai `outline-none` | §5.8 |
| Tinggi | Hubungkan label dan input (`htmlFor`/`id`), atau beri `aria-label` | §5.12 |
| Tinggi | Beri nama aksesibel pada kontrol ikon | §5.11 |
| Tinggi | Gunakan teks oranye hanya di atas latar gelap, atau pakai `--mk-orange-deep` dan cek ulang rasionya | §5.7 |
| Sedang | Hapus palet lama di `globals.css` dan sisakan satu sumber token | §5.1 |
| Sedang | Definisikan `--breakpoint-xs`, atau ganti `xs:` dengan `sm:` | §5.3 |
| Sedang | Ganti warna hex langsung dengan token secara bertahap | §5.2 |
| Sedang | Naikkan teks penting minimal 12 px | §5.6 |
| Sedang | Tambahkan skip link dan `<main>` di `/twibbon` | §5.9, §5.13 |
| Rendah | Rapikan urutan heading; pilih satu pustaka ikon | §5.10, §5.5 |
| Rendah | Hapus rujukan font yang tidak dimuat dan font yang tidak dipakai | §5.4 |
| Rendah | Ganti placeholder nama dengan contoh umum | §5.14 |

Setelah perubahan UI di-merge, perbarui dokumen ini dan tangkapan layar di [11 Panduan Pengunjung](../11-user-guide/README.md).
