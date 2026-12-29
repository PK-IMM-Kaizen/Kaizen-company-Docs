# 02 — Memulai

← [01 Gambaran Proyek](../01-project-overview/README.md) · Berikutnya: [03 Arsitektur](../03-architecture/README.md)

Panduan ini membawa developer baru dari nol sampai aplikasi berjalan di komputer sendiri.

## 1. Persyaratan sistem

| Kebutuhan | Keterangan | Status |
|---|---|---|
| Node.js + npm | Versi tidak dikunci di `package.json` (`engines` tidak ada). Proyek ini diuji dengan Node.js 24.19. | **Terkonfirmasi** (diuji 24.19) |
| Git | Untuk clone dan workflow branch | **Terkonfirmasi** |
| Akses project Supabase | URL project, anon key, dan (untuk fitur server) service role key. Minta ke maintainer lewat jalur privat. | **Terkonfirmasi** |
| Docker | Opsional. Hanya untuk uji database lokal di `supabase/tests/` | **Terkonfirmasi** |

Project Vercel memakai Node.js **24.x** (**Terkonfirmasi**, 30 Des 2026). Gunakan Node.js 24 secara lokal agar sama dengan Production.

**Perlu keputusan:** versi minimum resmi belum dideklarasikan di repository (`engines`/`.nvmrc`). Lihat [14 Keputusan §4](../14-project-decisions/README.md#4-versi-minimum-nodejs).

## 2. Instalasi

```bash
git clone https://github.com/PK-IMM-Kaizen/Kaizen-company-App.git
cd Kaizen-company-App
npm install
```

## 3. Konfigurasi environment

Salin `.env.example` menjadi `.env.local` di root repository aplikasi. File `.env.local` sudah di-gitignore dan **tidak boleh di-commit**.

| Variabel | Dipakai di | Rahasia? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | browser dan server | Tidak. Ikut terkirim ke browser. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser dan server | Tidak. Publik; akses data dibatasi RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | hanya server (`src/lib/supabase/admin.ts`): manajemen akun, log login, pendaftaran DAD | **Ya.** Melewati RLS. Jangan pernah diberi prefix `NEXT_PUBLIC_`. |
| `LOGIN_GUARD_SECRET` | hanya server: tanda tangan cookie login dan tiket pendaftaran DAD | **Ya.** Wajib di Production (tanpa ini pendaftaran DAD menolak permintaan). |

Membuat nilai acak untuk `LOGIN_GUARD_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Catatan:

- Tanpa `NEXT_PUBLIC_SUPABASE_URL`, `npm run build` gagal (`supabaseUrl is required`) karena halaman detail berita membuat client Supabase saat build. **Terkonfirmasi.**
- Tanpa variabel Supabase, akses `/dashboard` selalu dialihkan ke `/login` (fail closed). **Terkonfirmasi.**
- Untuk development, gunakan project Supabase non-Production bila tersedia. **Perlu keputusan:** project staging belum ditetapkan ([09 Deployment §2](../09-deployment/README.md#2-environment)).

## 4. Menjalankan aplikasi lokal

```bash
npm run dev          # http://localhost:3000
```

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server development |
| `npm run build` | build produksi |
| `npm run start` | menjalankan hasil build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | cek tipe TypeScript |
| `npm test` | unit test (`node --test "tests/**/*.test.mjs"`) |

Penjelasan testing lengkap ada di [08 Pengembangan §4](../08-development/README.md#4-testing).

## 5. Akun untuk mencoba dashboard

Akun dashboard tidak bisa dibuat dari halaman publik. Minta Super Admin membuatkan akun di project Supabase yang Anda pakai, atau buat akun uji di project non-Production. Jangan memakai akun Production untuk eksperimen.

## 6. Hal penting untuk developer baru

- Next.js di proyek ini versi **16**. Beberapa konvensi berbeda dari versi lama, misalnya `middleware` sekarang bernama **proxy** (`src/proxy.ts`). Baca dokumentasi yang dibundel di `node_modules/next/dist/docs/` sebelum mengubah konvensi framework (lihat `AGENTS.md` di repository aplikasi).
- Sebagian besar halaman adalah Client Component yang memanggil Supabase langsung dari browser. Karena itu aturan akses yang sebenarnya ada di RLS database, bukan di UI ([03 Arsitektur](../03-architecture/README.md)).
