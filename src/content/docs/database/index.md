---
title: "Database"
description: "Tabel, relasi, fungsi, RLS, Storage, dan status migrasi database."
related: [security, deployment, api]
---

Sumber: migrasi di `supabase/migrations/` dan kode repository aplikasi (`main` `ab7cb8b`). Semua isi **Terkonfirmasi** kecuali diberi label lain.

## 1. Gambaran umum

- Database: Supabase Postgres. Semua tabel aplikasi ada di schema `public`.
- **RLS aktif di semua tabel `public`.**
- Fungsi pembantu keamanan ada di schema `private` dan tidak bisa dipanggil sembarangan dari luar.
- Akun pengguna dikelola Supabase Auth (`auth.users`). Data aplikasi untuk akun ada di `public.profiles`.

## 2. Tabel

| Tabel | Isi | Kolom penting |
|---|---|---|
| `profiles` | akun dashboard | `id` (= `auth.users.id`), `email`, `full_name`, `role` (`admin` / `superadmin` / kosong), `is_active` (cermin status, sumber kebenaran = ban di Supabase Auth) |
| `organization_profile` | profil organisasi (satu baris) | `name`, `short_name`, `founded`, `description`, `address`, `email`, `instagram`, `whatsapp`, `logo_url` |
| `news` | berita | `title`, `slug`, `excerpt`, `content`, `category`, `author`, `cover`, `gallery` (array), `status` (`draft`/`published`), `news_type`, `pwmu_url`, `publish_date` |
| `agendas` | agenda kegiatan | `title`, `date`, `month`, `time`, `location`, `image_url`, `is_completed` |
| `pengurus` | pengurus | `name`, `position`, `division`, `is_leader`, `photo` |
| `divisions` | bidang | `name`, `description`, `color`, `photo` |
| `alumni` | alumni | `name`, `batch`, `role`, `achievement`, `bio`, `photo` |
| `products` | produk Ekowir | `name`, `description`, `price`, `category`, `available`, `image`, `is_preorder`, `po_duration`, `dp_amount` |
| `aspirations` | aspirasi publik | `nama`, `kategori`, `pesan`, `status`, `admin_note`, `created_at` |
| `dad_registrations` | pendaftar DAD (**data pribadi**) | data diri, `foto_url` dan `bukti_pembayaran_path` (nama objek Storage, bukan URL), `status` |
| `site_settings` | pengaturan runtime | `key` (`web_settings`, `is_dad_open`), `value` (jsonb) |
| `system_logs` | log aktivitas dashboard | `admin_name`, `user_email`, `action`, `target`, `type`, `module`, `details`, `created_at` |

Catatan kolom:

- `dad_registrations.bukti_pembayaran_path` punya indeks unik (mencegah satu file dipakai dua baris).
- **Terkonfirmasi tidak dipakai:** `profiles.superadmin` (`text not null default 'admin'`) dan `dad_registrations.status_pembayaran` (`text not null default 'menunggu'`). Keduanya tidak dirujuk kode, policy RLS, maupun fungsi database. Hak akses memakai `profiles.role`; status pendaftaran memakai `dad_registrations.status`. Fungsi bisnis asli kedua kolom tidak diketahui. **Perlu keputusan:** pertahankan atau hapus lewat migrasi ([14 Keputusan §7](/decisions/#7-keputusan-teknis-lain)).
- Daftar kolom lengkap dapat dilihat di Supabase Table Editor atau lewat migrasi; tipe data TypeScript belum dibuat (`src/types/database.ts` masih generik).

## 3. Relasi

| Dari | Ke | Aturan |
|---|---|---|
| `profiles.id` | `auth.users.id` | `ON DELETE CASCADE`: menghapus akun Auth ikut menghapus profilnya |

Tabel lain **tidak punya foreign key**. Hubungan antardata bersifat teks. Contohnya, `pengurus.division` berisi nama bidang dari daftar tetap di kode, bukan id dan bukan rujukan ke `divisions`. Aplikasi harus menjaga konsistensi nilai ini.

Diagram lengkap, relasi logis, rujukan Storage, dan RLS per tabel ada di [ERD Database](/database/erd/).

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "id (cascade)"
  PROFILES {
    uuid id
    text email
    text role
  }
```

## 4. Fungsi dan trigger

| Objek | Fungsi |
|---|---|
| `private.is_admin()`, `private.is_superadmin()` | dipakai policy RLS untuk mengecek role akun yang sedang login |
| `private.dashboard_role()` | role dashboard yang sah; akun yang di-ban di Supabase Auth tidak dianggap punya role |
| `private.can_manage_dad()` | boleh mengelola data DAD: Super Admin, atau Admin yang tidak dibatasi aksesnya ke halaman Pendaftar DAD |
| `public.handle_new_user()` + trigger `on_auth_user_created` | membuat baris `profiles` saat akun Auth dibuat |
| `private.guard_profile_role()` + trigger `guard_profile_role` | mencegah akun memberi role dashboard kepada dirinya sendiri |
| `private.system_logs_set_actor()` + trigger `system_logs_set_actor` | mengisi `admin_name` dan `user_email` di log dari sesi login |
| `private.is_server_audit_log()` | menandai log pengelolaan akun (modul Pengguna & Akses) dan log login (modul Autentikasi) yang hanya boleh ditulis server |
| trigger `system_logs_append_only` dan `system_logs_no_truncate` | log tidak bisa diubah, dihapus, atau dikosongkan; pengecualian hanya untuk pembersihan retensi |
| `private.purge_expired_system_logs()` | menghapus log berumur lebih dari 12 bulan; tidak bisa dipanggil dari API |

Semua fungsi di atas memakai `SECURITY DEFINER` dengan `search_path` kosong. Panduan menulis fungsi baru: [07 Keamanan §5](/security/#5-panduan-mengubah-database).

## 5. RLS dan kebijakan akses

Ringkasan per peran ada di [04 Fitur §3](/features/#3-matriks-hak-akses). Pola umum:

| Pola | Tabel |
|---|---|
| Publik baca, admin tulis | `agendas`, `alumni`, `divisions`, `pengurus`, `products` |
| Publik baca yang terbit, admin tulis | `news` |
| Publik baca, superadmin tulis | `organization_profile`, `site_settings.web_settings` |
| Publik kirim, admin baca dan kelola | `aspirations` |
| Hanya pengelola DAD | `dad_registrations` (tidak ada insert dari browser) |
| Hanya baris sendiri | `profiles` (baca); perubahan role lewat server |
| Superadmin baca semua log; Admin baca dan tambah log konten saja | `system_logs` (log akun dan login hanya ditulis server, tidak bisa diubah atau dihapus) |

Untuk fungsi baru di schema `public`, `private`, dan `storage` milik `postgres`, hak EXECUTE **tidak lagi diberikan otomatis** ke `anon`/`authenticated`. Setiap fungsi baru wajib diberi `GRANT EXECUTE` secara eksplisit ke role yang membutuhkannya.

## 6. Storage

| Bucket | Publik? | Dipakai untuk | Batas |
|---|---|---|---|
| `news_images` | ya | cover dan galeri berita | 10 MB, gambar (jpeg, png, webp, gif, avif) |
| `pengurus_photos` | ya | foto pengurus | 10 MB, gambar |
| `ekowir_images` | ya | gambar produk | 10 MB, gambar |
| `organization-assets` | ya | logo organisasi | 10 MB, gambar |
| `dad_photos` | **tidak** | foto pendaftar DAD | 10 MB, gambar termasuk HEIC/HEIF |
| `dad_payments` | **tidak** | bukti pembayaran DAD | 5 MB, gambar atau PDF |
| `alumni_photos` | – | foto alumni (dipakai kode dashboard alumni) | – |

- Bucket publik bisa dibaca siapa pun lewat URL publik. Unggah, ubah, dan hapus hanya untuk admin.
- Bucket DAD privat: file hanya diunggah lewat signed upload URL dari server, dan dibaca admin lewat signed URL berumur pendek.
- SVG sengaja tidak diizinkan di bucket konten.

## 7. Migrasi

Migrasi **tidak** dijalankan otomatis oleh deployment. Setiap migrasi diterapkan manual oleh pemilik proyek setelah disetujui. Prosedur: [09 Deployment §4](/deployment/#4-prosedur-migrasi-database).

| Migrasi | Isi |
|---|---|
| `20261210000000_security_hardening` | RLS semua tabel + policy Storage |
| `20261211000000_agenda_completed` | kolom `agendas.is_completed` |
| `20261212000000_dashboard_role_respects_ban` | akun yang di-ban kehilangan akses di RLS |
| `20261228000000_profile_role_guard` | guard role akun baru, batas input aspirasi |
| `20261228000100_dad_server_registration` | DAD hanya lewat server, `dad_photos` privat |
| `20261228000200_harden_handle_new_user` | trigger akun baru tidak lagi memberi role |
| `20261228000300_drop_template_storage_policy` | hapus policy Storage sisa template |
| `20261228000400_revoke_excess_table_grants` | cabut hak tabel yang tidak dipakai API |
| `20261228000500_site_settings_jsonb` | `site_settings.value` menjadi jsonb |
| `20261229000100_db_hardening` | pelaku log dari sesi, default EXECUTE dicabut, batas bucket konten |
| `20261230000100_audit_log_protection` | log akun dan login khusus server dan Super Admin, log append-only, retensi 12 bulan |

Untuk beberapa migrasi, folder `supabase/rollback/` berisi SQL rollback.
