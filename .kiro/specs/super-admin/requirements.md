# Requirements — Dashboard Super Admin

## Overview
Role baru `super_admin` yang berada di atas `admin`. Super admin memiliki kendali penuh atas konfigurasi sistem, manajemen user, mapping menu per role, branding portal, dan laporan pemasukan. Super admin **tidak** dapat mengubah paket podcast/loker (domain admin biasa).

---

## Requirement 1 — Role & Akses Super Admin

### Acceptance Criteria
- [ ] Tambah nilai `super_admin` ke kolom `role` di tabel `profiles`
- [ ] Route `/super-admin` dilindungi — hanya bisa diakses role `super_admin`
- [ ] Super admin dapat login via halaman `/login` yang sama
- [ ] Super admin tidak diarahkan ke `/admin` atau `/alumni` — langsung ke `/super-admin`
- [ ] Tabel `blocked_users` menyimpan email/id yang diblokir
- [ ] Saat login, sistem cek apakah user ada di `blocked_users` — jika ya, tolak login dengan pesan "Akun Anda telah dinonaktifkan"
- [ ] Saat registrasi, sistem cek `blocked_users` — jika email terdaftar, tolak pendaftaran

---

## Requirement 2 — Manajemen User

### Acceptance Criteria
- [ ] Super admin dapat melihat semua user (alumni + admin) dalam satu tabel
- [ ] Filter berdasarkan role: Semua / Alumni / Admin / Diblokir
- [ ] Super admin dapat mengubah role user: `alumni` → `admin` atau `admin` → `alumni`
- [ ] Super admin dapat **memblokir** akun — user masuk ke `blocked_users`, tidak bisa login dan tidak bisa daftar ulang dengan email yang sama
- [ ] Super admin dapat **membuka blokir** akun — user dihapus dari `blocked_users`
- [ ] Tindakan blokir/ubah role dicatat di tabel `audit_logs` dengan timestamp dan siapa yang melakukan

---

## Requirement 3 — Branding & Konfigurasi Portal

### Acceptance Criteria
- [ ] Super admin dapat mengubah nama institusi (sebelumnya hardcode "Al-Izhar Pondok Labu")
- [ ] Super admin dapat mengubah tagline portal
- [ ] Super admin dapat mengupload logo institusi
- [ ] Super admin dapat mengubah nama-nama unit (sebelumnya KB/TK/SD/SMP/SMA) — jumlah unit bisa ditambah atau dikurangi
- [ ] Semua perubahan branding langsung tercermin di: landing page, navbar, sidebar, footer, halaman register
- [ ] Data branding disimpan di tabel `portal_settings` (terpisah dari `landing_settings`)

---

## Requirement 4 — Konfigurasi Warna Tema

### Acceptance Criteria
- [ ] Super admin dapat mengatur warna primary untuk **sidebar dan navbar dashboard admin** (berlaku global ke semua admin)
- [ ] Super admin dapat mengatur warna primary untuk **sidebar dan navbar dashboard alumni**
- [ ] Ada opsi "Terapkan ke semua" — warna yang sama untuk admin dan alumni sekaligus
- [ ] Pilihan warna menggunakan color picker + preset warna yang sudah tersedia
- [ ] Warna disimpan di tabel `portal_settings` dengan field: `admin_primary_color`, `alumni_primary_color`
- [ ] CSS variable di-inject ke root saat aplikasi load berdasarkan settings ini

---

## Requirement 5 — Mapping Menu per Role

### Acceptance Criteria
- [ ] Super admin dapat melihat daftar semua menu yang tersedia untuk dashboard admin dan dashboard alumni
- [ ] Untuk setiap menu, super admin dapat toggle: **tampilkan / sembunyikan**
- [ ] Konfigurasi menu disimpan di tabel `menu_config` dengan kolom: `menu_key`, `role`, `is_visible`, `label`, `sort_order`
- [ ] Menu yang disembunyikan tidak muncul di sidebar dashboard terkait
- [ ] Perubahan menu config berlaku real-time — sidebar fetch config saat load

**Daftar menu yang bisa dikonfigurasi:**

Dashboard Admin:
- Dashboard (tidak bisa disembunyikan — always visible)
- Data Alumni
- Berita
- Lowongan Kerja
- Podcast
- Testimonial
- Landing Page
- Pengaturan

Dashboard Alumni:
- Dashboard (always visible)
- Profil Saya
- Podcast
- Lowongan Kerja
- Berita

---

## Requirement 6 — Laporan Pemasukan

### Acceptance Criteria
- [ ] Super admin dapat melihat semua transaksi dengan `payment_status = 'paid'`
- [ ] Tampilan berupa tabel dengan kolom: tanggal, nama alumni, jenis (podcast/loker), paket, nominal
- [ ] Filter berdasarkan: periode (bulan/tahun), jenis transaksi (podcast/loker)
- [ ] Ringkasan di atas tabel: total pemasukan bulan ini, total keseluruhan, jumlah transaksi
- [ ] Grafik sederhana: pemasukan per bulan (bar chart atau line chart)
- [ ] Data tidak bisa diedit oleh super admin — hanya baca

---

## Non-Functional Requirements
- Super admin tidak bisa mengubah paket podcast/loker (itu domain admin biasa)
- Semua aksi super admin (blokir, ubah role, ubah menu) tercatat di `audit_logs`
- UI menggunakan style yang konsisten dengan dashboard admin yang sudah ada
