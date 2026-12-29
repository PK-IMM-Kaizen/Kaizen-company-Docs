# 08 — Pengembangan

← [07 Keamanan](../07-security/README.md) · Berikutnya: [09 Deployment](../09-deployment/README.md)

## 1. Workflow pengembangan

1. Ambil `main` terbaru, lalu buat branch baru dengan nama deskriptif (`fix/...`, `feat/...`, `docs/...`).
2. Kerjakan perubahan dan jalankan pemeriksaan di [§4](#4-testing).
3. Bila mengubah database, buat file migrasi + rollback + uji lokal ([07 Keamanan §5](../07-security/README.md#5-panduan-mengubah-database)).
4. Perbarui dokumentasi di repository ini bila perilaku, endpoint, tabel, atau prosedur berubah.
5. Push branch dan buat Pull Request ke `main`. Jelaskan perubahan, dampak, cara uji, dan langkah penerapan bila ada migrasi.
6. Tunggu review dan persetujuan pemilik proyek sebelum merge.

**Terkonfirmasi:** Pull Request di repository aplikasi mengikuti pola ini (lihat riwayat PR).

## 2. Konvensi kode

Diamati dari kode `main`:

| Aspek | Konvensi |
|---|---|
| Bahasa | TypeScript. Teks UI dan pesan error untuk pengguna dalam Bahasa Indonesia. |
| Routing | App Router. Route group `(public)` dan `(admin)`. Next.js 16 memakai `proxy.ts` (bukan `middleware.ts`). |
| Komponen | Halaman interaktif memakai Client Component; halaman konten publik utama di-render di server dengan ISR. |
| Akses data | Client Supabase di browser untuk data yang dilindungi RLS; `src/lib/supabase/admin.ts` hanya di server. |
| Logika bersama | Aturan yang dipakai browser dan server ditulis sekali di `src/lib/` (contoh: `dadRegistration.ts`). |
| Komentar | Menjelaskan alasan (why), bukan mengulang kode. |
| Lint | `eslint.config.mjs` memakai `eslint-config-next` (core-web-vitals + TypeScript). |

**Belum terverifikasi:** ESLint pada seluruh repository masih melaporkan error lama di kode aplikasi `main`. Jalankan lint minimal untuk file yang Anda ubah dan jangan menambah error baru. **Perlu keputusan:** membersihkan error lama dan menjadikan lint wajib di CI ([14 Keputusan §6–§7](../14-project-decisions/README.md#7-penanganan-error-eslint-lama)).

## 3. Struktur perubahan yang disarankan

| Perubahan | File yang biasanya ikut berubah |
|---|---|
| Halaman publik baru | `src/app/(public)/...`, `src/lib/webSettings.ts` (daftar halaman untuk maintenance), `sitemap.ts` bila perlu |
| Modul dashboard baru | `src/app/(admin)/dashboard/...`, layout dashboard (menu + `allowedRoles`), `webSettings.ts` (`ADMIN_DASHBOARD_PAGES`), `roles.ts` bila khusus superadmin |
| Endpoint baru | `src/app/api/...`, helper `src/lib/apiAuth.ts`, [06 API](../06-api/README.md) |
| Tabel/bucket baru | migrasi + rollback + uji di `supabase/tests/`, [05 Database](../05-database/README.md) |

## 4. Testing

| Perintah | Isi | Butuh |
|---|---|---|
| `npm test` | unit test Node (`tests/*.test.mjs`): validasi DAD, ekspor DAD, penamaan objek DAD, login guard | Node.js saja |
| `npx tsc --noEmit` | cek tipe | – |
| `npm run lint` | ESLint | – |
| `npm run build` | build produksi | variabel `NEXT_PUBLIC_SUPABASE_*` (boleh nilai lokal tiruan) |
| `bash supabase/tests/rls/run.sh` | matriks akses RLS per role | Docker |
| `bash supabase/tests/migration_b/run.sh` | migrasi pendaftaran DAD lewat server | Docker |
| `bash supabase/tests/post_b/run.sh` | migrasi lanjutan (`20261228000200`–`0500`) | Docker |
| `bash supabase/tests/storage_v1/run.sh` | skrip pemeliharaan Storage terhadap Storage API lokal | Docker + image Supabase Storage dan PostgREST lokal |

Semua uji database berjalan di container lokal sekali pakai dan **tidak menyentuh Supabase**. Skrip dengan `--network none` tidak punya akses jaringan sama sekali.

Di Git Bash Windows, skrip sudah menyetel `MSYS_NO_PATHCONV=1`.

## 5. Git workflow dan CI

Aturan Git (**Terkonfirmasi** dari aturan proyek di repository aplikasi):

- Jangan push langsung ke `main`. Merge hanya lewat Pull Request yang sudah disetujui.
- Stage file secara eksplisit. Jangan memakai `git add .` atau `git add -A`.
- Jangan commit `.env*`, `.mcp.json`, backup, file peserta, ekspor data, atau secret.
- Jangan force push tanpa alasan jelas.
- Branch baru di repository publik **tidak** berarti isinya privat.

| CI / pemeriksaan | Keterangan | Status |
|---|---|---|
| GitHub CodeQL | analisis JavaScript/TypeScript setiap Pull Request (default setup) | **Terkonfirmasi** |
| Vercel Preview | build dan Preview untuk setiap branch/PR | **Terkonfirmasi** |
| GitHub Actions khusus | tidak ada file workflow di repository | **Terkonfirmasi** |
| Unit test / lint / tsc otomatis di CI | belum ada | **Perlu keputusan** ([14 §6](../14-project-decisions/README.md#6-lint-dan-automated-test-di-ci)) |

Catatan: build Preview Vercel saat ini gagal dengan `supabaseUrl is required` karena environment Preview belum diisi ([09 Deployment §2](../09-deployment/README.md#2-environment)). Ini bukan disebabkan oleh perubahan di Pull Request.

## 6. Pull Request yang masih terbuka

Per 29 Desember 2026 di repository aplikasi. Isi PR ini **Direncanakan** dan belum menjadi bagian dari `main`.

| PR | Topik |
|---|---|
| #3 | dokumentasi penutupan remediasi |
| #4 | pembatasan permintaan bersama lintas instance server (butuh migrasi database) |
| #5 | penguatan database: pelaku log, hak EXECUTE default, batas bucket konten. Migrasinya **sudah diterapkan di Production**; file belum di-merge ke `main` |
| #6 | penegakan Content Security Policy |
| #7 | pemisahan dokumentasi publik dan internal |
| #8 | penghapusan file Storage bersama barisnya di dashboard |

Status per PR, dampak, dan dokumen yang harus diperbarui: [15 Status Verifikasi §3](../15-verification-status/README.md#3-status-pull-request-aplikasi-38).
