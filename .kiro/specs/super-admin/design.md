# Design — Dashboard Super Admin

## Arsitektur Role

```
super_admin  ←  /super-admin/*  (kendali penuh sistem)
    │
admin        ←  /admin/*        (kelola konten, paket, podcast, loker)
    │
alumni       ←  /alumni/*       (dashboard personal)
```

---

## Database Schema Tambahan

### Modifikasi `profiles`
```sql
ALTER TABLE profiles 
  DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles 
  ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('super_admin', 'admin', 'alumni'));
```

### Tabel `blocked_users`
```sql
CREATE TABLE blocked_users (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES profiles(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  reason      TEXT,
  blocked_by  UUID REFERENCES profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabel `portal_settings`
```sql
CREATE TABLE portal_settings (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- Branding
  institution_name      TEXT DEFAULT 'Al-Izhar Pondok Labu',
  institution_tagline   TEXT DEFAULT 'Portal Alumni Resmi',
  institution_logo_id   TEXT,                           -- image upload
  -- Warna tema
  admin_primary_color   TEXT DEFAULT '#f97316',         -- hex color
  alumni_primary_color  TEXT DEFAULT '#f97316',
  -- Metadata
  updated_by            UUID REFERENCES profiles(id),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabel `units_config` (gantikan hardcode units)
```sql
CREATE TABLE units_config (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  short_name  TEXT NOT NULL,                -- KB, TK, SD, dll
  full_name   TEXT NOT NULL,                -- Kelompok Bermain, dll
  color_class TEXT DEFAULT 'bg-gray-100 text-gray-700',
  sort_order  INT DEFAULT 0,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabel `menu_config`
```sql
CREATE TABLE menu_config (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_key    TEXT NOT NULL,                -- 'alumni', 'news', 'podcast', dll
  role        TEXT NOT NULL CHECK (role IN ('admin', 'alumni')),
  label       TEXT NOT NULL,
  icon        TEXT,                         -- nama icon lucide
  path        TEXT NOT NULL,
  is_visible  BOOLEAN DEFAULT true,
  always_visible BOOLEAN DEFAULT false,     -- true = tidak bisa disembunyikan
  sort_order  INT DEFAULT 0,
  UNIQUE(menu_key, role)
);
```

### Tabel `audit_logs`
```sql
CREATE TABLE audit_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id    UUID REFERENCES profiles(id),
  action      TEXT NOT NULL,                -- 'block_user', 'change_role', 'toggle_menu', dll
  target_id   UUID,                         -- id user/menu yang diubah
  target_type TEXT,                         -- 'user', 'menu', 'settings'
  old_value   JSONB,
  new_value   JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Alur Autentikasi dengan Blokir

```
Login Request
  │
  ▼
supabase.auth.signInWithPassword()
  │
  ▼
fetchProfile(userId)
  │
  ├── cek blocked_users WHERE user_id = id OR email = email
  │     └── jika ditemukan → supabase.auth.signOut() → toast "Akun dinonaktifkan"
  │
  └── cek role:
        super_admin → /super-admin
        admin       → /admin
        alumni      → /alumni

Register Request
  │
  ▼
Sebelum supabase.auth.signUp()
  └── cek blocked_users WHERE email = input_email
        └── jika ditemukan → tolak, tampilkan "Email ini tidak dapat mendaftar"
```

---

## Struktur Halaman Super Admin

```
/super-admin
  ├── /               → SuperAdminDashboard (ringkasan pemasukan + stats)
  ├── /users          → SuperAdminUsers (manajemen user + blokir + ubah role)
  ├── /branding       → SuperAdminBranding (nama, logo, tagline, unit)
  ├── /theme          → SuperAdminTheme (warna sidebar/navbar)
  ├── /menu-config    → SuperAdminMenuConfig (mapping menu per role)
  └── /revenue        → SuperAdminRevenue (laporan pemasukan detail)
```

---

## Komponen & File Baru

| File | Deskripsi |
|---|---|
| `src/layouts/SuperAdminLayout.jsx` | Layout dengan sidebar khusus super admin |
| `src/pages/super-admin/SuperAdminDashboard.jsx` | Ringkasan pemasukan + stats user |
| `src/pages/super-admin/SuperAdminUsers.jsx` | Tabel user + blokir + ubah role |
| `src/pages/super-admin/SuperAdminBranding.jsx` | Form branding + kelola unit |
| `src/pages/super-admin/SuperAdminTheme.jsx` | Color picker tema per role |
| `src/pages/super-admin/SuperAdminMenuConfig.jsx` | Toggle visibilitas menu |
| `src/pages/super-admin/SuperAdminRevenue.jsx` | Tabel + grafik pemasukan |
| `src/contexts/PortalSettingsContext.jsx` | Context untuk portal_settings (warna, branding) |
| `src/hooks/useMenuConfig.js` | Hook fetch menu_config per role |

---

## Implementasi Warna Dinamis

```jsx
// PortalSettingsContext.jsx
// Saat load app, inject CSS variables berdasarkan portal_settings

useEffect(() => {
  if (settings) {
    const root = document.documentElement
    // Convert hex ke HSL untuk Tailwind-compatible
    root.style.setProperty('--color-admin-primary', settings.admin_primary_color)
    root.style.setProperty('--color-alumni-primary', settings.alumni_primary_color)
  }
}, [settings])
```

```css
/* Sidebar admin gunakan var ini */
.sidebar-admin { --primary: var(--color-admin-primary); }
.sidebar-alumni { --primary: var(--color-alumni-primary); }
```

---

## Laporan Pemasukan — Data Flow

```
transactions
  WHERE payment_status = 'paid'
  JOIN profiles (alumni name)
  JOIN podcast_packages / job_packages (nama paket)
  
Group by bulan → grafik bar
Sum amount → total pemasukan
```

---

## Menu Config — Default Data

```sql
INSERT INTO menu_config (menu_key, role, label, path, is_visible, always_visible, sort_order) VALUES
-- Admin menus
('dashboard',     'admin', 'Dashboard',      '/admin',               true, true,  1),
('alumni',        'admin', 'Data Alumni',     '/admin/alumni',        true, false, 2),
('news',          'admin', 'Berita',          '/admin/news',          true, false, 3),
('jobs',          'admin', 'Lowongan Kerja',  '/admin/jobs',          true, false, 4),
('podcast',       'admin', 'Podcast',         '/admin/podcast',       true, false, 5),
('testimonials',  'admin', 'Testimonial',     '/admin/testimonials',  true, false, 6),
('landing',       'admin', 'Landing Page',    '/admin/landing',       true, false, 7),
('settings',      'admin', 'Pengaturan',      '/admin/settings',      true, false, 8),
-- Alumni menus
('dashboard',     'alumni', 'Dashboard',      '/alumni',              true, true,  1),
('profile',       'alumni', 'Profil Saya',    '/alumni/profile',      true, false, 2),
('podcast',       'alumni', 'Podcast',        '/alumni/podcast',      true, false, 3),
('jobs',          'alumni', 'Lowongan Kerja', '/alumni/jobs',         true, false, 4),
('news',          'alumni', 'Berita',         '/alumni/news',         true, false, 5);
```
