# 09 — Deployment

← [08 Pengembangan](../08-development/README.md) · Berikutnya: [10 Pemeliharaan](../10-maintenance/README.md)

## 1. Model deployment

| Hal | Keterangan | Status |
|---|---|---|
| Hosting | Vercel, framework Next.js terdeteksi otomatis | **Terkonfirmasi** |
| Production | Setiap merge ke `main` memicu deploy Production | **Terkonfirmasi** |
| Preview | Setiap branch/PR memicu deploy Preview | **Terkonfirmasi** |
| Database | Satu project Supabase Production; migrasi dijalankan manual | **Terkonfirmasi** |
| Konfigurasi Vercel di kode | Tidak ada `vercel.json`/`vercel.ts`; header dan gambar diatur di `next.config.ts` | **Terkonfirmasi** |

Karena merge ke `main` langsung masuk Production, **merge adalah tindakan Production** dan wajib disetujui pemilik proyek.

## 2. Environment

| Variabel | Production | Preview |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | wajib | wajib agar build berhasil |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | wajib | wajib |
| `SUPABASE_SERVICE_ROLE_KEY` | wajib | **jangan** memakai key Production |
| `LOGIN_GUARD_SECRET` | wajib | nilai terpisah dari Production |

Penjelasan tiap variabel: [02 Memulai §3](../02-getting-started/README.md#3-konfigurasi-environment).

**Perlu keputusan:** environment Preview belum diisi, sehingga build Preview gagal. Pilihannya: project Supabase staging terpisah untuk Preview (disarankan), atau hanya variabel publik dengan fitur server dinonaktifkan. Jangan memberi secret Production ke Preview. Analisis: [14 Keputusan §3](../14-project-decisions/README.md#3-project-staging-untuk-vercel-preview).

**Terkonfirmasi** (30 Des 2026, pengaturan Vercel dibaca saja):

- Node.js `24.x`.
- Branch Production `main`, Fluid Compute aktif.
- Deployment Protection *Standard Protection*: Preview dan URL `*.vercel.app` butuh login Vercel; domain custom publik.

## 3. Persiapan sebelum deploy

- [ ] Pull Request sudah direview dan disetujui.
- [ ] `npm test`, `npx tsc --noEmit`, dan `npm run build` lulus.
- [ ] Lint tidak menambah error baru pada file yang diubah.
- [ ] Bila ada migrasi: sudah diuji lokal, urutan migrasi terhadap deploy kode sudah jelas, dan rollback tersedia.
- [ ] Environment Production yang dibutuhkan sudah ada (dicek tanpa menampilkan nilainya).
- [ ] Dokumentasi di repository ini sudah diperbarui.

## 4. Prosedur migrasi database

1. Baca bagian "Penerapan" di deskripsi Pull Request. Di sana tertulis apakah migrasi dijalankan **sebelum** atau **sesudah** deploy kode.
2. Catat kondisi awal secara read-only (objek yang akan diubah) untuk pembanding dan rollback.
3. Pemilik proyek menjalankan **seluruh isi file migrasi satu kali** di Supabase SQL Editor Production.
4. Bila muncul error: berhenti. Jangan menjalankan ulang atau rollback tanpa analisis.
5. Jalankan query verifikasi dari deskripsi PR dan bandingkan dengan kondisi awal.
6. Catat migrasi yang sudah diterapkan (riwayat tidak tercatat otomatis), lalu perbarui tabel migrasi di [05 Database §7](../05-database/README.md#7-migrasi).

Contoh urutan yang pernah dipakai: migrasi yang aman untuk kode lama dijalankan dulu, lalu deploy kode, lalu migrasi yang membutuhkan kode baru.

## 5. Prosedur deployment

1. Pastikan semua butir [§3](#3-persiapan-sebelum-deploy) terpenuhi.
2. Jalankan migrasi yang harus mendahului kode ([§4](#4-prosedur-migrasi-database)).
3. Merge Pull Request ke `main` (dengan persetujuan). Vercel membuat deployment Production.
4. Tunggu deployment selesai di dashboard Vercel.
5. Jalankan migrasi yang harus menyusul kode, bila ada.
6. Lakukan verifikasi [§6](#6-verifikasi-setelah-deploy).

## 6. Verifikasi setelah deploy

- [ ] Beranda dan satu halaman tiap jenis konten tampil normal.
- [ ] Login dashboard berhasil; menu sesuai role.
- [ ] Satu aksi dashboard tercatat di log aktivitas dengan nama/email akun yang benar.
- [ ] Formulir aspirasi bisa dikirim.
- [ ] Halaman Pendaftaran DAD sesuai status buka/tutup.
- [ ] Header keamanan ada (`curl -I https://<domain>/login`).
- [ ] Tidak ada error baru di log Vercel.

## 7. Rollback aplikasi

Rollback kode dilakukan dengan mengembalikan deployment Production sebelumnya di Vercel (Instant Rollback) atau revert Pull Request. Rollback kode **tidak** mengembalikan perubahan database; gunakan SQL di `supabase/rollback/` bila tersedia, dengan persetujuan.
