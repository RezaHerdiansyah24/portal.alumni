# Implementation Plan: Dashboard Super Admin

## Overview

Implementasi fitur Dashboard Super Admin yang mencakup manajemen database, autentikasi, branding, tema, konfigurasi menu, dan laporan pemasukan.

## Tasks

- [x] 1. Database Schema
  - [x] 1.1 Modifikasi kolom `role` di `profiles` — tambah nilai `super_admin`
  - [x] 1.2 Buat tabel `blocked_users`
  - [x] 1.3 Buat tabel `portal_settings` + insert row default
  - [x] 1.4 Buat tabel `units_config` + insert 5 unit default
  - [x] 1.5 Buat tabel `menu_config` + insert default semua menu admin & alumni
  - [x] 1.6 Buat tabel `audit_logs`
  - [x] 1.7 Tambah RLS policies untuk semua tabel baru
  - [x] 1.8 Tambah trigger `updated_at` untuk `portal_settings`

- [x] 2. Autentikasi: Cek Blokir
  - [x] 2.1 Update `AuthContext.fetchProfile` — setelah fetch profile, cek `blocked_users`
  - [x] 2.2 Jika user ada di `blocked_users`: signOut + set state `blocked` + tampilkan `BlockedBanner` di App.jsx
  - [x] 2.3 Update `RegisterPage` — sebelum `signUp`, query `blocked_users` dengan email input
  - [x] 2.4 Update `App.jsx` — tambah route `/super-admin` untuk role `super_admin`, `BlockedBanner` overlay, helper `getDashboardPath`
  - [x] 2.5 Update redirect setelah login: `super_admin` → `/super-admin` via `getDashboardPath`

- [x] 3. PortalSettingsContext
  - [x] 3.1 Buat `src/contexts/PortalSettingsContext.jsx` — fetch portal_settings + units_config, inject CSS variables
  - [x] 3.2 Update `main.jsx` — wrap dengan `PortalSettingsProvider` via `AppWithProviders`
  - [x] 3.3 Update `RegisterPage` — units dari context, nama institusi dari context
  - [x] 3.4 Update `AlumniProfile` — units dari context, label unit dinamis
  - [x] 3.5 Update `Navbar` — siteName, siteTagline, logoUrl dari context + `getDashboardPath`
  - [x] 3.6 Update `Footer` — siteName, siteTagline, logoUrl, unit badges dari context

- [x] 4. useMenuConfig Hook
  - [x] 4.1 Buat `src/hooks/useMenuConfig.js` — fetch menu_config per role, fallback hardcode
  - [x] 4.2 Update `AdminLayout.jsx` — nav items dari `useMenuConfig('admin')`, nama dari context
  - [x] 4.3 Update `AlumniLayout.jsx` — nav items dari `useMenuConfig('alumni')`, nama dari context

- [x] 5. SuperAdminLayout
  - [x] 5.1 Buat `src/layouts/SuperAdminLayout.jsx` — sidebar gelap/premium dengan menu lengkap

- [x] 6. SuperAdminDashboard
  - [x] 6.1 Buat `src/pages/super-admin/SuperAdminDashboard.jsx` — stats + transaksi terbaru + quick links

- [x] 7. SuperAdminUsers
  - [x] 7.1 Buat `src/pages/super-admin/SuperAdminUsers.jsx` — tabel user + blokir + ubah role + audit log

- [x] 8. SuperAdminBranding
  - [x] 8.1 Buat `src/pages/super-admin/SuperAdminBranding.jsx` — form branding + kelola unit

- [x] 9. SuperAdminTheme
  - [x] 9.1 Buat `src/pages/super-admin/SuperAdminTheme.jsx` — color picker + preset + preview + simpan

- [x] 10. SuperAdminMenuConfig
  - [x] 10.1 Buat `src/pages/super-admin/SuperAdminMenuConfig.jsx` — toggle menu per role + audit log

- [x] 11. SuperAdminRevenue
  - [x] 11.1 Buat `src/pages/super-admin/SuperAdminRevenue.jsx` — stats + bar chart + tabel transaksi paid

- [x] 12. Update App.jsx Routing
  - [x] 12.1 Tambah lazy import semua halaman super admin
  - [x] 12.2 Tambah route `/super-admin` dengan `ProtectedRoute role="super_admin"`
  - [x] 12.3 Update redirect login untuk role `super_admin`
  - [x] 12.4 Update `ProtectedRoute` — handle `getDashboardPath` untuk semua role

## Task Dependency Graph

```
1 (Database Schema)
└── 2 (Autentikasi)
    └── 3 (PortalSettingsContext)
        ├── 4 (useMenuConfig Hook)
        │   ├── 5 (SuperAdminLayout)
        │   │   ├── 6 (SuperAdminDashboard)
        │   │   ├── 7 (SuperAdminUsers)
        │   │   ├── 8 (SuperAdminBranding)
        │   │   ├── 9 (SuperAdminTheme)
        │   │   ├── 10 (SuperAdminMenuConfig)
        │   │   └── 11 (SuperAdminRevenue)
        └── 12 (Update App.jsx Routing)
```

## Notes

- Semua task sudah selesai diimplementasikan.
- Super admin tidak bisa diblokir atau diubah rolenya oleh sesama super_admin.
- Akun super admin dibuat manual via Supabase SQL atau script Node.js.
