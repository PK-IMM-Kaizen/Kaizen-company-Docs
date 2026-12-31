---
title: "Arsitektur E-Voting"
description: "Komponen Next.js dan Supabase, struktur repository, lapisan akses, dan alur data E-Voting."
related: [evoting/database, evoting/api, evoting/security]
---

Semua isi halaman ini **Terkonfirmasi** dari kode `main` setelah PR #4, kecuali yang diberi label lain.

## 1. Gambaran umum

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 16.4 (App Router), React 19, TypeScript 5 mode `strict` |
| Styling | Tailwind CSS 4, token warna di `src/app/globals.css` |
| Validasi | Zod 4 untuk environment, login, dan form buat pemilihan |
| Backend data | Supabase: Auth, Postgres dengan RLS, Storage |
| Client Supabase | `@supabase/ssr` dan `@supabase/supabase-js` |
| QR code | `qrcode`, dibuat di browser |
| Hosting | Server di LAN organisasi, HTTPS lewat Caddy (`deploy/Caddyfile`) |

Pola utama: **browser tidak memanggil Supabase**. Semua data dibaca Server Component dan ditulis lewat Server Action. Ini berbeda dari [website PK IMM Kaizen](/architecture/), yang dashboard-nya mengakses data langsung dari browser.

```mermaid title="Arsitektur E-Voting"
flowchart LR
  subgraph BR[Browser]
    P[Publik dan pemilih]
    A[Panitia dan auditor]
  end
  subgraph NX[Server Next.js]
    PX[proxy.ts]
    RSC[Server Component]
    SA[Server Action]
    API["/api/health"]
  end
  subgraph SB[Supabase]
    AU[Auth]
    DB[(Postgres, RLS, RPC)]
    ST[Storage]
  end
  P --> PX
  A --> PX
  PX -->|cek sesi| AU
  PX --> RSC
  PX --> SA
  PX --> API
  RSC -->|anon key dan sesi, dibatasi RLS| DB
  SA -->|service role| DB
  SA -->|unggah foto kandidat| ST
  NX -->|foto kandidat lewat /foto| ST
```

## 2. Struktur repository

```text
src/
├── proxy.ts                       # segarkan sesi, jaga /dashboard dan /admin
├── app/
│   ├── (public)/                  # beranda, elections/[slug], results/[slug], history
│   ├── (vote)/vote/[slug]/        # bilik suara
│   │   ├── page.tsx               # cek status dan jadwal
│   │   ├── VotingBoothClient.tsx  # tiga tahap: token, pilih, konfirmasi
│   │   └── actions.ts             # verifikasi token, kirim suara
│   ├── (auth)/login/              # form dan Server Action login/logout
│   ├── (admin)/
│   │   ├── layout.tsx             # requireRole untuk semua halaman panel
│   │   ├── dashboard/
│   │   └── admin/elections/       # actions.ts, new/, [id]/
│   └── api/health/route.ts
├── components/                    # elections/, layout/, ui/
├── lib/
│   ├── env.ts                     # validasi environment
│   ├── auth/guards.ts             # requireRole()
│   ├── queries/archives.ts        # query halaman publik
│   ├── security/tokens.ts         # buat, normalisasi, dan hash token
│   ├── security/audit.ts          # log audit dengan daftar metadata yang diizinkan
│   ├── security/errors.ts         # pesan aman untuk error database
│   ├── security/photo.ts          # periksa dan tulis ulang foto
│   ├── security/rateLimit.ts      # pembatasan percobaan
│   ├── security/csv.ts            # sanitasi sel CSV (belum dipakai)
│   ├── photoUrl.ts                # alamat foto lewat server
│   └── supabase/                  # server.ts, admin.ts, cookies.ts
└── types/database.ts
deploy/Caddyfile                   # HTTPS di LAN
supabase/migrations/               # 0001 sampai 0005
supabase/checks/                   # pemeriksaan database, hanya membaca
tests/                             # tes otomatis
scripts/
├── create-superadmin.mjs
└── import-legacy-archive.mjs
```

File `.md` di root repository aplikasi adalah dokumen **perencanaan**. Sebagian isinya berbeda dari kode. Perbedaannya dicatat di [Keputusan dan Riwayat §4](/evoting/decisions/#4-perbedaan-dokumen-perencanaan-dan-kode).

## 3. Lapisan akses

### 3.1 Client Supabase

| Client | File | Hak akses | Dipakai untuk |
|---|---|---|---|
| Server | `src/lib/supabase/server.ts` | anon key dan sesi pengguna, **dibatasi RLS** | semua pembacaan halaman, login, logout |
| Admin | `src/lib/supabase/admin.ts` | service role, **melewati RLS** | semua penulisan, verifikasi token, `cast_vote()`, log audit |

Karena penulisan memakai service role, RLS tidak memeriksa penulisan itu. Untuk operasi panel, pemeriksaan role dilakukan `requireRole()` di baris pertama setiap Server Action. Jangan menambah Server Action panel tanpa pemeriksaan ini.

### 3.2 Urutan pemeriksaan

| Lapisan | Yang diperiksa |
|---|---|
| `proxy.ts` | Sesi valid untuk `/dashboard` dan `/admin`. Role **tidak** dicek di sini |
| Layout panel | Role `super_admin`, `election_admin`, atau `auditor` |
| Server Action panel | Role `super_admin` atau `election_admin` |
| Database | Grant dan RLS untuk pembacaan; constraint, trigger, dan `cast_vote()` untuk integritas, termasuk terhadap service role |

Bila Supabase belum dikonfigurasi, halaman publik tetap terbuka dengan pesan kosong, sedangkan panel dialihkan ke `/login`.

## 4. Alur utama

### 4.1 Memberikan suara

```mermaid title="Pemungutan suara"
sequenceDiagram
  participant P as Browser pemilih
  participant S as Server Action
  participant D as Postgres
  P->>S: verifyVoterTokenAction(electionId, token)
  S->>S: normalisasi, HMAC-SHA256 dengan pepper
  S->>D: baca elections dan voter_tokens
  S-->>P: valid atau pesan error
  P->>P: pilih kandidat, tinjau
  P->>S: submitVoteAction(electionId, token, pilihan)
  S->>D: rpc cast_vote(election, hash, pilihan)
  Note over D: satu transaksi
  D->>D: cek status dan jadwal
  D->>D: kunci baris token (FOR UPDATE)
  D->>D: cek pilihan, simpan votes
  D->>D: tandai token terpakai
  D-->>S: berhasil atau error
  S-->>P: berhasil, kembali ke halaman token
```

- Token dikirim dua kali: saat verifikasi dan saat mengirim suara. Verifikasi **tidak** memesan token.
- Bila dua perangkat mengirim token yang sama, transaksi kedua menunggu kunci, lalu ditolak karena token sudah terpakai.
- Suara tidak dicatat di log audit, supaya waktunya tidak bisa dicocokkan dengan pemilih.
- Bila koneksi putus saat mengirim, bilik meminta pemilih mengirim ulang. Token yang sama tidak bisa menghasilkan dua suara.

### 4.2 Membuat token

```mermaid title="Pembuatan token"
sequenceDiagram
  participant A as Panitia
  participant S as generateTokensAction
  participant D as Postgres
  A->>S: jumlah (1-500)
  S->>S: requireRole
  loop setiap token
    S->>S: 10 karakter acak (crypto.randomInt)
    S->>S: hash dan 4 karakter terakhir
  end
  S->>D: simpan token_hash dan token_hint
  S->>D: audit_logs: generate_voter_tokens
  S-->>A: kode asli, ditampilkan satu kali
```

### 4.3 Login panel

```mermaid title="Login panel"
sequenceDiagram
  participant A as Pengguna
  participant L as loginAction
  participant U as Supabase Auth
  participant D as Postgres
  A->>L: email dan kata sandi
  L->>D: hitung percobaan (rate_limit_hit)
  L->>U: signInWithPassword
  L->>D: baca profiles.role
  alt role panel
    L->>D: audit_logs: admin_login_success
    L-->>A: alihkan ke /dashboard
  else tanpa role panel
    L->>U: signOut
    L-->>A: pesan tidak punya hak akses
  end
```

Setelah login, pengguna selalu masuk ke `/dashboard`. Parameter `next` yang ditambahkan `proxy.ts` belum dipakai.

### 4.4 Menampilkan hasil

1. Halaman memeriksa `status` dan `result_visibility`.
2. Bila boleh tampil, server memanggil `get_election_results()` dengan sesi pengunjung.
3. Fungsi database memeriksa visibilitas sekali lagi, lalu menghitung dari `votes` atau membaca snapshot.
4. Bila RPC gagal atau kosong, halaman membaca `archive_result_snapshots`.

## 5. Deployment

Perangkat di LAN membuka Caddy lewat HTTPS. Caddy meneruskan ke Next.js di `127.0.0.1:3210` pada server yang sama.

- Server **tetap membutuhkan internet**, karena database dan Auth ada di Supabase. Perangkat bilik tidak.
- `vercel.json` masih ada di repository, tetapi hosting publik bukan cara deployment resmi.

Langkahnya ada di [Deployment](/evoting/deployment/).

## 6. Tampilan

| Token | Terang | Gelap |
|---|---|---|
| Warna utama | `#661718` (maroon) | `#e28b27` (oranye) |
| Aksen | `#e28b27`, `#f9cc57` | `#f9cc57` |
| Latar | `#faf8f6` | `#10090a` |

- Tema mengikuti pengaturan perangkat. Pilihan pengguna disimpan di browser (`evoting-theme`).
- Palet mengikuti warna organisasi. Aturan website ada di [Design System](/design-system/).
