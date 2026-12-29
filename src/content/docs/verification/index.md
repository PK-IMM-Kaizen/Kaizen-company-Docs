---
title: "Status Verifikasi"
description: "Cara dokumentasi ini diverifikasi terhadap kode, dan arti label status."
related: [contributing, changelog, decisions]
---

Halaman ini menjelaskan bagaimana isi dokumentasi dicocokkan dengan implementasi, dan apa arti label status yang dipakai di seluruh portal.

## 1. Acuan

- Dokumentasi mengacu pada kode `main` repository aplikasi, commit `ab7cb8b` (30 Des 2026).
- Setiap pernyataan teknis dicocokkan dengan kode, migrasi di `supabase/migrations/`, atau perilaku halaman publik yang bisa diamati siapa pun.
- Fitur dari Pull Request yang belum di-merge tidak ditulis sebagai fitur aktif.
- Bila `main` berubah, cek ulang halaman yang terdampak dan catat di [CHANGELOG](/changelog/).

## 2. Arti label

| Label | Arti |
|---|---|
| **Terkonfirmasi** | sudah dicocokkan dengan kode atau perilaku halaman publik |
| **Belum terverifikasi** | belum ada bukti yang cukup |
| **Direncanakan** | belum ada di `main` |
| **Perlu keputusan** | menunggu pemilik proyek ([Keputusan Proyek](/decisions/)) |

## 3. Yang tidak dimuat di portal publik

Repository dokumentasi dan aplikasi bersifat publik. Karena itu portal ini sengaja **tidak** memuat:

- kondisi konfigurasi Production (hosting, Auth, Storage, dan kontrol keamanan);
- status backup, ukuran data, dan jumlah data;
- kelemahan yang belum diperbaiki dan hasil audit keamanan;
- akun, nama pengelola, dan data pribadi.

Informasi tersebut dikelola langsung oleh pemilik proyek dan maintainer. Masalah keamanan dilaporkan lewat [kanal pelaporan keamanan](/security/#7-melaporkan-masalah-keamanan).
