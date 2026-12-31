# Berkontribusi pada Dokumentasi

Terima kasih ingin memperbaiki dokumentasi website dan E-Voting PK IMM Kaizen.

## Prinsip

1. **Tulis berdasarkan implementasi, bukan tebakan.** Cocokkan setiap pernyataan dengan kode di `main` repository aplikasi, atau dengan kondisi sistem yang diperiksa secara read-only.
2. **Beri label status** pada pernyataan penting: **Terkonfirmasi**, **Belum terverifikasi**, **Direncanakan**, atau **Perlu keputusan** ([arti label](#label-status)).
3. **Satu informasi, satu tempat.** Bila informasi sudah ada di dokumen lain, beri tautan, jangan menyalin.
4. **Bahasa Indonesia yang jelas.** Kalimat pendek, istilah konsisten. Nama kode, perintah, path, dan pesan error ditulis apa adanya dalam `code`.
5. **Sebut acuan.** Bila mendokumentasikan kondisi baru, sebut commit aplikasi atau tanggal pemeriksaan.

## Label status

Setiap pernyataan penting diberi salah satu label berikut. Di portal, label yang ditulis tebal tampil sebagai badge berwarna.

| Label | Arti |
|---|---|
| **Terkonfirmasi** | Sudah dicocokkan dengan kode di `main` dan/atau kondisi Production (read-only). |
| **Belum terverifikasi** | Belum ada bukti yang cukup. Jangan dijadikan acuan sebelum dicek. |
| **Direncanakan** | Belum diimplementasikan di `main` (misalnya masih berupa Pull Request terbuka). |
| **Perlu keputusan** | Membutuhkan keputusan pemilik proyek. |

## Apa yang tidak boleh masuk

Repository ini **publik**. Jangan pernah memasukkan:

- File `.env`, nilai environment, kredensial, service role key, token, kata sandi, atau cookie.
- Data pribadi pengguna atau pendaftar (nama, NIM, nomor HP, alamat, foto, bukti pembayaran), termasuk contoh nyata.
- Backup database, ekspor data, atau file pengguna.
- Pemetaan objek Storage, nama file pengguna, atau signed URL.
- Laporan audit internal, hasil pemindaian keamanan, atau detail kerentanan yang belum diperbaiki.
- Konfigurasi rinci yang membantu pihak lain mengeksploitasi sistem (misalnya angka ambang deteksi, nama field jebakan bot).
- File konfigurasi lokal alat bantu, misalnya `.mcp.json`.

Contoh di dokumentasi memakai nilai tiruan (`nama@contoh.test`, `<project-ref>`, `••••••••`).

## Menjalankan portal secara lokal

Portal dibangun dengan [Astro Starlight](https://starlight.astro.build). Butuh Node.js 22.12 atau lebih baru (proyek diuji dengan Node.js 24).

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # build produksi ke dist/, termasuk validasi tautan
npm run check      # cek tipe dan konten (astro check)
npm run validate   # pindai secret dan data pribadi
npm test           # unit test plugin portal
```

Struktur isi:

- `src/content/docs/<topik>/index.md` atau `.mdx`: satu halaman per topik. URL halaman sama dengan nama folder.
- `src/content/docs/evoting/`: dokumentasi aplikasi E-Voting, dengan pembagian topik yang sama.
- `src/content/docs/user-guide/img/`: tangkapan layar. Data pribadi wajib disamarkan, metadata EXIF dihapus.
- `CHANGELOG.md` dan `CONTRIBUTING.md` di root adalah sumber tunggal. Halaman portalnya dibuat otomatis oleh `scripts/sync-root-docs.mjs`.
- `src/components/`: komponen portal (breadcrumb, umpan balik, checklist, galeri, diagram).
- Sidebar diatur di `astro.config.mjs`. Halaman baru harus ditambahkan di sana.

Contoh hidup semua komponen ada di [Panduan Menulis Dokumentasi](src/content/docs/writing-guide/index.mdx). Komponen yang bisa dipakai di file `.mdx`: `Steps`, `Tabs`/`TabItem`, `Aside`, `Card`, `LinkCard` dari `@astrojs/starlight/components`, serta `Checklist` dan `Gallery` dari `src/components/`. Diagram ditulis sebagai blok kode `mermaid`.

Tautan antarhalaman memakai path portal, misalnya `[Database](/database/#7-migrasi)`. Build gagal bila tautan atau anchor tidak ada.

## Alur kontribusi

1. Buat branch dari `main` (`docs/<topik>`).
2. Ubah dokumen di `src/content/docs/`.
3. Jalankan `npm run build`, `npm test`, dan `npm run validate`. Semuanya harus lulus. Periksa juga:
   - tidak ada secret atau data pribadi;
   - label status sudah tepat.
4. Tambahkan catatan di [CHANGELOG](CHANGELOG.md).
5. Stage file secara eksplisit (jangan `git add .` atau `git add -A`), commit, push, dan buat Pull Request ke `main`. CI menjalankan pemeriksaan yang sama, ditambah build dengan base path GitHub Pages.
6. Merge hanya setelah disetujui pemilik proyek.
7. Setelah merge, portal di-deploy otomatis ke GitHub Pages.

## Kapan dokumentasi wajib diperbarui

| Perubahan di aplikasi | Dokumen |
|---|---|
| Fitur atau halaman baru | [04 Fitur](src/content/docs/features/index.md) |
| Tabel, kolom, policy, bucket, migrasi | [05 Database](src/content/docs/database/index.md) |
| Endpoint baru atau perubahan response | [06 API](src/content/docs/api/index.md) |
| Environment variable baru | [02 Memulai](src/content/docs/getting-started/index.mdx), [09 Deployment](src/content/docs/deployment/index.mdx) |
| Prosedur build, test, atau deploy | [08 Pengembangan](src/content/docs/development/index.md), [09 Deployment](src/content/docs/deployment/index.mdx) |

Untuk perubahan di [`evoting-musykom`](https://github.com/PK-IMM-Kaizen/evoting-musykom):

| Perubahan di E-Voting | Dokumen |
|---|---|
| Halaman, status, validasi, atau batasan | [Fitur](src/content/docs/evoting/features/index.md), [Panduan Panitia](src/content/docs/evoting/admin-guide/index.mdx), [Panduan Pemilih](src/content/docs/evoting/user-guide/index.mdx) |
| Tabel, policy, fungsi, trigger, migrasi | [Database](src/content/docs/evoting/database/index.mdx) |
| Server Action, Route Handler, RPC | [API](src/content/docs/evoting/api/index.md) |
| Token, hak akses, log audit | [Keamanan](src/content/docs/evoting/security/index.md) |
| Environment variable, build, deploy | [Pengembangan](src/content/docs/evoting/development/index.mdx), [Deployment](src/content/docs/evoting/deployment/index.mdx) |
| Setiap merge ke `main` | [Riwayat dan commit acuan](src/content/docs/evoting/decisions/index.md) |

Tangkapan layar E-Voting wajib memakai data fiktif. Jangan memuat token, data pemilih, atau angka pemilihan nyata.

## Melaporkan masalah keamanan

Jangan lewat Issue publik. Lihat [07 Keamanan §7](src/content/docs/security/index.md#7-melaporkan-masalah-keamanan).
