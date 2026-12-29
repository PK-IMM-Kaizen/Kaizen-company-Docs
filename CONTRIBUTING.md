# Berkontribusi pada Dokumentasi

Terima kasih ingin memperbaiki dokumentasi website PK IMM Kaizen.

## Prinsip

1. **Tulis berdasarkan implementasi, bukan tebakan.** Cocokkan setiap pernyataan dengan kode di `main` repository aplikasi, atau dengan kondisi sistem yang diperiksa secara read-only.
2. **Beri label status** pada pernyataan penting: **Terkonfirmasi**, **Belum terverifikasi**, **Direncanakan**, atau **Perlu keputusan** ([arti label](README.md#label-status)).
3. **Satu informasi, satu tempat.** Bila informasi sudah ada di dokumen lain, beri tautan, jangan menyalin.
4. **Bahasa Indonesia yang jelas.** Kalimat pendek, istilah konsisten. Nama kode, perintah, path, dan pesan error ditulis apa adanya dalam `code`.
5. **Sebut acuan.** Bila mendokumentasikan kondisi baru, sebut commit aplikasi atau tanggal pemeriksaan.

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

## Alur kontribusi

1. Buat branch dari `main` (`docs/<topik>`).
2. Ubah dokumen. Pertahankan struktur folder `docs/NN-topik/`.
3. Periksa:
   - semua tautan internal mengarah ke file dan judul yang ada;
   - tidak ada secret atau data pribadi;
   - label status sudah tepat.
4. Tambahkan catatan di [CHANGELOG](CHANGELOG.md).
5. Stage file secara eksplisit (jangan `git add .` atau `git add -A`), commit, push, dan buat Pull Request ke `main`.
6. Merge hanya setelah disetujui pemilik proyek.

## Kapan dokumentasi wajib diperbarui

| Perubahan di aplikasi | Dokumen |
|---|---|
| Fitur atau halaman baru | [04 Fitur](docs/04-features/README.md) |
| Tabel, kolom, policy, bucket, migrasi | [05 Database](docs/05-database/README.md) |
| Endpoint baru atau perubahan response | [06 API](docs/06-api/README.md) |
| Environment variable baru | [02 Memulai](docs/02-getting-started/README.md), [09 Deployment](docs/09-deployment/README.md) |
| Prosedur build, test, atau deploy | [08 Pengembangan](docs/08-development/README.md), [09 Deployment](docs/09-deployment/README.md) |

## Melaporkan masalah keamanan

Jangan lewat Issue publik. Lihat [07 Keamanan §7](docs/07-security/README.md#7-melaporkan-masalah-keamanan).
