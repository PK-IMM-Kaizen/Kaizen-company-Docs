---
title: "Arsitektur"
description: "Arsitektur Next.js dan Supabase, struktur repository, lapisan akses, dan alur utama."
related: [database, api, security]
---

Semua isi halaman ini **Terkonfirmasi** dari kode `main` (`ab7cb8b`), kecuali yang diberi label lain.

## 1. Gambaran umum

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 16.5.1 (App Router), React 19.2.8, TypeScript 5 |
| Styling | Tailwind CSS 4.3, CSS global (`globals.css`, `feed.css`, `Dad.module.css`) |
| Backend data | Supabase: Auth, Postgres dengan RLS, Storage |
| Server Next.js | Proxy (`src/proxy.ts`) dan 5 Route Handler di `src/app/api/` |
| Hosting | Vercel |
| Library UI | lucide-react, react-icons, sweetalert2, qrcode.react, html-to-image |

Pola utama: **akses data langsung dari browser**. Halaman publik dan dashboard memakai client Supabase dengan anon key dan sesi pengguna. Karena browser bisa memanggil database secara langsung, **RLS adalah lapisan otorisasi utama**. Proxy dan pengecekan role di UI hanya pertahanan tambahan.

Server Next.js hanya dipakai untuk operasi yang butuh service role atau kontrol khusus: login, manajemen akun, revalidasi cache berita, dan pendaftaran DAD.

```mermaid
flowchart LR
  B[Browser] -->|HTML/JS| V[Vercel: Next.js]
  B -->|anon key + sesi, dibatasi RLS| DB[(Supabase Postgres)]
  B -->|unggah konten admin / URL publik / signed URL| ST[Supabase Storage]
  V -->|proxy: cek sesi + role| AU[Supabase Auth]
  V -->|Route Handler: service role| DB
  V -->|DAD: signed upload URL| ST
  B --> EXT[WhatsApp, Google Maps, PWMU.CO]
```

## 2. Struktur repository aplikasi

```text
src/
├── proxy.ts                    # cek sesi + role untuk /dashboard, no-store untuk /dashboard dan /login
├── app/
│   ├── layout.tsx              # root layout, metadata, JSON-LD organisasi
│   ├── (public)/               # halaman publik + PublicShell (Navbar, Footer, MaintenanceGuard)
│   │   ├── page.tsx            # beranda (ISR 300 dtk)
│   │   ├── berita/             # daftar + [id] detail (server, ISR 300 dtk)
│   │   ├── daftar-dad/         # formulir DAD 4 langkah, ID card
│   │   └── alumni, aspirasi, bidang, kepengurusan, kontak, profil
│   ├── (admin)/dashboard/      # dashboard dan modulnya (client component)
│   ├── api/                    # Route Handler (lihat 06 API)
│   ├── kaizen-company/         # katalog produk
│   ├── twibbon/                # generator twibbon video
│   ├── login/                  # halaman login
│   ├── opengraph-image.tsx, robots.ts, sitemap.ts (revalidasi 3600 dtk), not-found.tsx
├── components/common/          # Navbar, Footer, MaintenanceGuard, PaginationBar, dll.
├── components/modules/         # QrCodeModal
├── lib/
│   ├── supabase/server.ts      # client server (cookie sesi)
│   ├── supabase/admin.ts       # client service role, hanya server
│   ├── roles.ts                # daftar role dashboard + path khusus superadmin
│   ├── apiAuth.ts              # pengecekan sesi/role untuk Route Handler
│   ├── loginGuard.ts           # batas percobaan login, cek origin, token bertanda tangan
│   ├── dadRegistration.ts      # aturan validasi DAD (dipakai browser dan server)
│   ├── webSettings.ts          # daftar halaman + default pengaturan web
│   ├── publicData.ts, seo.ts, jsonLd.ts, brand.ts, zip.ts, dadExport.ts, agendaStatus.ts
supabase/
├── migrations/                 # migrasi SQL (lihat 05 Database)
├── rollback/                   # SQL rollback untuk sebagian migrasi
├── audit/                      # query inspeksi read-only
└── tests/                      # uji database lokal di Docker
scripts/                        # skrip pemeliharaan Storage (jangan dijalankan tanpa persetujuan)
tests/                          # unit test Node (node --test)
```

## 3. Lapisan kontrol akses

| Lapisan | Kontrol |
|---|---|
| Database | RLS di semua tabel `public`, policy Storage, fungsi pembantu di schema `private` (role, status akun, akses DAD) |
| Proxy (`src/proxy.ts`) | `/dashboard/*`: wajib sesi Supabase valid dan role `admin`/`superadmin` di `profiles`; path khusus superadmin dialihkan; halaman yang dimatikan untuk admin dialihkan |
| Route Handler | Cek same-origin untuk mutasi, sesi, dan role sebelum memakai service role |
| UI | Menu difilter per role dan pengaturan "Akses Role Admin" (kenyamanan, bukan keamanan) |
| HTTP | Header keamanan diatur di `next.config.ts`; `Cache-Control: no-store` untuk `/api/*`, `/dashboard`, `/login` |

Prinsip dan panduan lengkap: [07 Keamanan](/security/).

## 4. Alur utama

### 4.1 Konten publik

```mermaid
sequenceDiagram
  participant U as Pengunjung
  participant V as Next.js
  participant DB as Supabase (RLS)
  U->>V: buka halaman (mis. /berita)
  V-->>U: HTML dari cache ISR (maks. 5 menit), diperbarui di belakang
  U->>DB: MaintenanceGuard membaca site_settings.web_settings
  alt halaman maintenance
    U-->>U: layar maintenance
  else aktif
    U->>DB: data tambahan (sesuai halaman)
  end
```

Berita yang disimpan dari dashboard memanggil `POST /api/revalidate/news`, sehingga Beranda, daftar berita, detail berita, dan sitemap diperbarui pada kunjungan berikutnya.

### 4.2 Pendaftaran DAD

Pendaftaran berjalan lewat server karena file foto (maks. 10 MB) dan bukti bayar (maks. 5 MB) melebihi batas body Vercel Function (4,5 MB).

```mermaid
sequenceDiagram
  participant U as Browser
  participant API as /api/dad/register
  participant ST as Storage (bucket privat)
  participant DB as Postgres
  U->>API: step=prepare (data formulir + tipe/ukuran file)
  API->>DB: cek is_dad_open + halaman tidak maintenance
  API->>ST: buat signed upload URL (nama objek acak)
  API-->>U: tiket bertanda tangan + token upload
  U->>ST: unggah foto dan bukti langsung
  U->>API: step=complete (tiket)
  API->>ST: cek file ada, tipe, ukuran
  API->>DB: cek pendaftaran masih dibuka, simpan baris
  API-->>U: ok → layar sukses + ID card
```

Bila langkah `complete` gagal, file dari tiket itu dihapus. Pengiriman ulang tiket yang sama tidak membuat baris ganda.

### 4.3 Login dan akses dashboard

```mermaid
sequenceDiagram
  participant A as Pengurus
  participant L as /api/auth/login
  participant P as proxy.ts
  participant S as Supabase Auth
  A->>L: POST email + password
  L->>L: cek origin, batas percobaan
  L->>S: signInWithPassword
  L->>S: baca profiles.role
  alt role admin/superadmin
    L-->>A: 200 {role} + cookie sesi
  else tanpa role dashboard
    L->>S: signOut
    L-->>A: 401 pesan generik
  end
  A->>P: GET /dashboard/...
  P->>S: getUser + profiles.role (+ web_settings untuk admin)
  P-->>A: halaman / alihkan ke /login / alihkan ke /dashboard
```

### 4.4 Manajemen akun

`/dashboard/users` → `/api/users` dan `/api/users/status` (same-origin, sesi, role superadmin) → Supabase Auth Admin API dengan service role → `profiles.role`. Menonaktifkan akun = ban di Supabase Auth; RLS ikut menolak akun yang di-ban.

## 5. Pengaturan web saat runtime

Disimpan di tabel `site_settings`:

| Key | Isi |
|---|---|
| `web_settings` | objek JSON: `globalMaintenance`, `pages[path]`, `adminPages[path]`, `maintenanceTitle`, `maintenanceMessage`, `showWhatsappSupport`, `whatsappNumber`, `announcementEnabled`, `announcementText` |
| `is_dad_open` | boolean: pendaftaran DAD dibuka atau ditutup |

Nilai yang tidak dikenal atau kosong diganti default oleh `mergeWebSettings()` di `src/lib/webSettings.ts`.

## 6. Integrasi layanan

| Layanan | Kegunaan | Status |
|---|---|---|
| Supabase | Auth, database, Storage | **Terkonfirmasi** |
| Vercel | Hosting, Preview per branch, Production dari `main` | **Terkonfirmasi** |
| WhatsApp (`wa.me`, `chat.whatsapp.com`, Channel) | Pemesanan produk, kontak, grup peserta DAD, tautan Channel | **Terkonfirmasi** (tautan keluar saja) |
| Google Maps Embed | Peta di halaman Kontak | **Terkonfirmasi** |
| Google Fonts | Font | **Terkonfirmasi** |
| PWMU.CO | Sumber berita eksternal (tautan + gambar) | **Terkonfirmasi** |
| Unsplash | Gambar placeholder | **Terkonfirmasi** |

Catatan: domain project Supabase ditulis langsung di `next.config.ts` (izin gambar dan header). Bila project Supabase berganti, ubah juga di sana.

## 7. Keputusan desain

1. **BaaS-centric**: data diakses langsung dari browser dan dilindungi RLS.
2. **API server minimal**: hanya untuk operasi yang butuh service role atau kontrol khusus.
3. **Pengaturan tanpa deploy**: maintenance dan pengumuman disimpan di database.
4. **Defense in depth**: role dicek di proxy, Route Handler, dan RLS.

## 8. Deployment

**Terkonfirmasi** (30 Des 2026) dari pengaturan project Vercel (read-only) dan riwayat deployment.

```mermaid title="Diagram deployment"
flowchart LR
  subgraph GH[GitHub: Kaizen-company-App]
    PR[Branch dan Pull Request]
    MAIN[main]
  end
  subgraph VC[Vercel, paket Hobby, Node.js 24]
    PREV[Deployment Preview]
    PROD[Deployment Production]
  end
  subgraph SB[Supabase, paket Free]
    DB[(Postgres + RLS)]
    ST[(Storage: 6 bucket)]
    AU[Auth]
  end
  DEV[Developer] -->|push| PR
  PR -->|merge| MAIN
  PR -->|build otomatis| PREV
  MAIN -->|build otomatis| PROD
  PROD -->|www.imm-kaizen.org| USER[Pengunjung dan pengurus]
  PROD --> DB
  PROD --> ST
  PROD --> AU
  DEV -.->|migrasi SQL manual, dengan persetujuan| DB
```

- Setiap push ke `main` memicu deployment Production. Domain kanonis `www.imm-kaizen.org`; `imm-kaizen.org` dialihkan (308) ke sana.
- Deployment Preview untuk Pull Request **gagal by design**: environment Preview tidak punya URL Supabase, sehingga build berhenti. Ini mencegah Preview terhubung ke database Production ([Keputusan §3](/decisions/#3-project-staging-untuk-vercel-preview)).
- Migrasi database **tidak** dijalankan otomatis oleh deployment. Migrasi diterapkan manual di SQL Editor, setelah disetujui ([Deployment §4](/deployment/#4-prosedur-migrasi-database)).

## 9. Status data

Perubahan status yang dijalankan dashboard. Nilai di dalam tanda kurung adalah nilai yang tersimpan di database.

```mermaid title="Status pendaftar DAD"
stateDiagram-v2
  [*] --> Menunggu: pendaftaran diterima server
  Menunggu: Menunggu (pending)
  Lolos: Lolos Verifikasi (verified)
  Ditolak: Ditolak (rejected)
  Menunggu --> Lolos: panitia memverifikasi
  Menunggu --> Ditolak: panitia menolak
  Lolos --> Ditolak: panitia mengubah status
  Ditolak --> Lolos: panitia mengubah status
  Menunggu --> [*]: dihapus permanen
  Lolos --> [*]: dihapus permanen
  Ditolak --> [*]: dihapus permanen
```

Dashboard tidak menyediakan tombol untuk mengembalikan status ke **Menunggu**.

```mermaid title="Status berita dan agenda"
stateDiagram-v2
  state Berita {
    [*] --> Draft
    Draft --> Terbit: pilih Terbit lalu simpan
    Terbit --> Draft: pilih Draft lalu simpan
  }
  state Agenda {
    [*] --> Aktif
    Aktif --> Selesai: Tandai selesai
    Selesai --> Aktif: tampilkan kembali
  }
```

- Status pendaftar DAD dibatasi constraint `CHECK` di database: hanya `pending`, `verified`, atau `rejected`.
- Status berita (`draft`/`published`), aspirasi (`pending`/`process`/`resolved`), dan agenda (`is_completed`) hanya dijaga oleh dashboard, tanpa constraint database.

## 10. Alur administrator

```mermaid title="Alur kerja administrator"
flowchart TD
  L[Login di /login] --> P{Proxy: sesi valid dan role dashboard?}
  P -- tidak --> X[Kembali ke /login]
  P -- ya --> D[Dashboard]
  D --> K[Kelola konten: berita, agenda, pengurus, produk]
  D --> V[Verifikasi pendaftar DAD]
  D --> A[Tindak lanjut aspirasi]
  D --> S{Super Admin?}
  S -- ya --> U[Pengguna & Akses, Profil Organisasi, Pengaturan Web]
  K --> W[(Supabase: tulis lewat RLS)]
  V --> W
  A --> W
  U --> R[Route Handler server: service role]
  W --> LOG[(system_logs: pelaku diisi trigger)]
```

Langkah kerja per tugas ada di [Panduan Administrator](/admin-guide/).
