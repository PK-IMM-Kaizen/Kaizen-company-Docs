---
title: "API dan Server Action E-Voting"
description: "Route Handler, Server Action, fungsi RPC, validasi, response, dan pesan error E-Voting."
related: [evoting/architecture, evoting/features, evoting/security]
---

Semua isi halaman ini **Terkonfirmasi** dari kode `main` setelah PR #4.

E-Voting hanya punya **satu** endpoint HTTP, yaitu `/api/health`. Operasi lain berjalan lewat Server Action Next.js dan fungsi database. Rute `/api/vote` dan `/api/export` yang disebut di dokumen perencanaan **tidak ada**.

## 1. Aturan umum

| Aturan | Keterangan |
|---|---|
| Pemanggilan | Server Action dipanggil dari form dan komponen aplikasi, bukan sebagai API publik. ID action bisa berubah setiap build |
| Asal permintaan | Next.js mencocokkan `Origin` dengan host aplikasi dan menolak yang berbeda. Tidak ada `allowedOrigins` tambahan |
| Ukuran | Maksimal 4,5 MB per permintaan. Foto maksimal 4 MB |
| Autentikasi panel | Sesi Supabase di cookie |
| Otorisasi panel | `requireRole()` membaca `profiles.role`. Bila tidak sesuai, pengguna dialihkan ke `/login` |
| Autentikasi pemilih | Token, tanpa sesi. Token dikirim lagi saat suara dikirim |
| Error | Dikembalikan sebagai teks di dalam hasil action, bukan kode status HTTP khusus. Detail database tidak ditampilkan |
| Pembatasan | Login, token salah, dan operasi panel dihitung ([Keamanan §1](/evoting/security/#1-autentikasi)) |

## 2. `GET /api/health`

Publik, tanpa autentikasi. Contoh response `200`:

```json
{
  "status": "ok",
  "supabaseConfigured": true,
  "timestamp": "2026-12-31T10:58:28.446Z"
}
```

`supabaseConfigured` hanya menunjukkan bahwa URL dan anon key **terisi**. Endpoint ini tidak menguji koneksi database.

## 3. Server Action

### 3.1 Pemilih

File: `src/app/(vote)/vote/[slug]/actions.ts`

| Action | Parameter | Hasil |
|---|---|---|
| `verifyVoterTokenAction` | `electionId`, `rawToken` | `{ valid, error? }` |
| `submitVoteAction` | `electionId`, `rawToken`, `selections` | `{ success, error?, tokenUsed?, uncertain? }`. `uncertain` berarti jawaban database tidak diterima, dan pengiriman ulang aman |

```ts title="Bentuk selections"
type Selections = {
  position_id: string;     // uuid jabatan
  candidate_ids: string[]; // uuid kandidat, sesuai batas jabatan
}[];
```

Array wajib memuat semua jabatan dalam pemilihan. Arti pesan untuk pemilih ada di [Panduan Pemilih §3](/evoting/user-guide/#3-arti-pesan-di-bilik-suara).

### 3.2 Login

File: `src/app/(auth)/login/actions.ts`

| Action | Input | Berhasil | Gagal |
|---|---|---|---|
| `loginAction` | `email`, `password` (minimal 6 karakter) | alihkan ke `/dashboard` | `{ error }` |
| `logoutAction` | – | alihkan ke `/login` | – |

### 3.3 Panel

File: `src/app/(admin)/admin/elections/actions.ts`. Semua action wajib role `super_admin` atau `election_admin`.

| Action | Input form | Hasil | Log audit |
|---|---|---|---|
| `createElectionAction` | `title`, `slug?`, `description?`, `status`, `result_visibility`, `starts_at`, `ends_at`, `position_title`, `min_choices`, `max_choices` | alihkan ke halaman kelola | `create_election` |
| `updateElectionScheduleAction` | `status`, `result_visibility`, `starts_at`, `ends_at` | `{ success }` | `update_election_schedule` |
| `addCandidateAction` | `candidate_number`, `name`, `vision?`, `mission?`, `photo?` | `{ success }` | `add_candidate` |
| `generateTokensAction` | `count` (1–500) | `{ generatedTokens }` | `generate_voter_tokens` |
| `revokeTokenAction` | ID token | `{ error? }` | `revoke_voter_token` |
| `deleteElectionAction` | – | alihkan ke `/dashboard` | `soft_delete_election` |

| Pesan error | Penyebab |
|---|---|
| "Judul pemilihan minimal 3 karakter." | Judul terlalu pendek |
| "Maksimal pilihan tidak boleh lebih kecil dari minimal pilihan." | Batas pilihan terbalik |
| "Waktu selesai harus lebih akhir daripada waktu mulai." | Jadwal terbalik |
| "Pemilihan berstatus arsip bersifat read-only dan tidak dapat diubah." | Pemilihan sudah diarsipkan |
| "Nama kandidat dan nomor urut valid wajib diisi." | Nama kosong atau nomor kurang dari 1 |
| "Ukuran foto maksimal 4 MB." | Foto terlalu besar |
| "File foto tidak valid. Gunakan JPG, PNG, atau WEBP." | Isi file bukan gambar yang didukung |
| "Gagal mengunggah foto. Kandidat belum disimpan, coba lagi." | Ditolak Supabase Storage |
| "Jabatan dan kandidat tidak dapat diubah karena sudah ada suara yang masuk." | Pemungutan suara sudah berjalan |
| "Terlalu banyak operasi dalam waktu singkat. Coba lagi dalam 10 menit." | Batas operasi panel terlewati |
| "Jumlah token per batch harus antara 1 hingga 500." | Jumlah tidak valid |
| "Arsip historis tidak dapat dihapus." | Pemilihan impor dari sistem lama |
| "Slug URL sudah dipakai pemilihan lain (termasuk yang sudah dihapus). Isi slug lain." | Slug sudah dipakai |
| "Nomor urut sudah dipakai kandidat lain di jabatan ini." | Nomor urut sudah dipakai |

## 4. Fungsi database (RPC)

### 4.1 `cast_vote`

Hanya bisa dipanggil service role.

```sql title="Contoh pemanggilan (nilai tiruan)"
select public.cast_vote(
  p_election_id => '00000000-0000-0000-0000-000000000001',
  p_token_hash  => '<hash token>',
  p_selections  => '[{
    "position_id": "00000000-0000-0000-0000-000000000002",
    "candidate_ids": ["00000000-0000-0000-0000-000000000003"]
  }]'::jsonb
);
```

Response berhasil:

```json
{ "success": true }
```

| Error | Diuji lokal |
|---|---|
| "Pemilihan tidak ditemukan." | ya |
| "Pemilihan ini belum memiliki jabatan." | ya |
| "Pemilihan saat ini tidak berstatus aktif." | ya |
| "Waktu pemilihan belum dimulai." / "Waktu pemilihan telah berakhir." | ya |
| "Token tidak valid untuk pemilihan ini." | ya |
| "Token ini telah dinonaktifkan oleh panitia." | ya |
| "Token ini sudah pernah digunakan untuk memilih." | ya |
| "Format pilihan suara tidak valid." | – |
| "Jumlah jabatan yang dipilih tidak sesuai." | – |
| "Pilihan untuk salah satu jabatan tidak lengkap." | ya |
| "Terdapat duplikasi kandidat dalam satu jabatan." | ya |
| "Jumlah pilihan kandidat tidak memenuhi batas jabatan." | ya |
| "Terdapat kandidat yang tidak valid untuk jabatan ini." | ya |

### 4.2 `get_election_results`

Parameter: `p_election_id` (uuid). Satu baris per kandidat:

| Kolom | Tipe | Isi |
|---|---|---|
| `position_id`, `candidate_id` | uuid | jabatan dan kandidat |
| `vote_count` | bigint | jumlah suara |
| `total_tokens_issued` | bigint | token tidak dicabut; nilainya sama di setiap baris |
| `total_tokens_used` | bigint | token terpakai; nilainya sama di setiap baris |

Hasil kosong berarti pemilihan tidak ada, sudah dihapus, atau hasilnya belum boleh dilihat.

## 5. Menambah operasi baru

1. Pakai Server Action untuk operasi dari UI. Tambahkan Route Handler hanya bila dibutuhkan pihak di luar aplikasi.
2. Untuk operasi panel, panggil `requireRole()` sebelum hal lain.
3. Validasi semua input di server dengan Zod.
4. Tulis `audit_logs` tanpa token, kata sandi, atau pilihan kandidat.
5. Panggil `revalidatePath()` untuk halaman yang terdampak.
6. Perbarui halaman ini.
