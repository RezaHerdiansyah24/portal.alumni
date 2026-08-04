-- =========================================================
-- Portal Alumni Al-Izhar Pondok Labu - Supabase Schema
-- Jalankan query ini di Supabase SQL Editor
-- =========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================
-- UNITS (Master unit sekolah)
-- =========================================================
CREATE TABLE IF NOT EXISTS units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  description TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE units ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Units visible to all" ON units FOR SELECT USING (true);
CREATE POLICY "Admin can manage units" ON units FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Insert default units Al-Izhar
INSERT INTO units (id, name, short_name, sort_order) VALUES
  (uuid_generate_v4(), 'Kelompok Bermain', 'KB', 1),
  (uuid_generate_v4(), 'Taman Kanak-Kanak', 'TK', 2),
  (uuid_generate_v4(), 'Sekolah Dasar', 'SD', 3),
  (uuid_generate_v4(), 'Sekolah Menengah Pertama', 'SMP', 4),
  (uuid_generate_v4(), 'Sekolah Menengah Atas', 'SMA', 5)
ON CONFLICT DO NOTHING;

-- =========================================================
-- PROFILES (extends auth.users)
-- =========================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  major TEXT,
  graduation_year INT,
  address TEXT,
  current_job TEXT,
  current_company TEXT,
  bio TEXT,
  avatar_url TEXT,
  units TEXT[] DEFAULT '{}',   -- array of unit short_names, e.g. ['SMP','SMA']
  role TEXT NOT NULL DEFAULT 'alumni' CHECK (role IN ('admin', 'alumni')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- =========================================================
-- TESTIMONIALS
-- =========================================================
CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT NOT NULL,
  author_id UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Approved testimonials visible to all" ON testimonials FOR SELECT USING (status = 'approved' OR auth.uid() = author_id);
CREATE POLICY "Alumni can insert own testimonial" ON testimonials FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Alumni can update own testimonial" ON testimonials FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Admin can manage all testimonials" ON testimonials FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =========================================================
-- LANDING_SETTINGS
-- =========================================================
CREATE TABLE IF NOT EXISTS landing_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_name TEXT DEFAULT 'Portal Alumni Al-Izhar',
  site_tagline TEXT DEFAULT 'Al-Izhar Pondok Labu',
  hero_title TEXT DEFAULT 'Selamat Datang di Rumah',
  hero_title_highlight TEXT DEFAULT 'Para Alumni Al-Izhar',
  hero_subtitle TEXT DEFAULT 'Satu pintu bagi lulusan Al-Izhar Pondok Labu untuk berbagi informasi, lowongan kerja, podcast inspiratif, dan tetap terhubung dengan keluarga besar Al-Izhar.',
  hero_cta TEXT DEFAULT 'Masuk Portal',
  hero_badge TEXT DEFAULT 'Portal Resmi Alumni',
  hero_image_id TEXT,
  about_title TEXT DEFAULT 'Website Alumni Al-Izhar Pondok Labu',
  about_description TEXT DEFAULT 'Website Alumni adalah portal bagi seluruh alumni Al-Izhar Pondok Labu yang telah dinyatakan lulus. Di sini tersedia berbagai informasi dan sistem informasi yang berguna untuk pendataan alumni serta berbagi cerita sukses.',
  about_image_id TEXT,
  stat_alumni TEXT DEFAULT '5,000+',
  stat_jobs TEXT DEFAULT '200+',
  stat_podcast TEXT DEFAULT '50+',
  contact_email TEXT DEFAULT 'alumni@al-izhar.sch.id',
  contact_phone TEXT DEFAULT '+62 21 7884 7884',
  contact_address TEXT DEFAULT 'Jl. RS Fatmawati No.37, Pondok Labu, Jakarta Selatan',
  footer_description TEXT DEFAULT 'Portal resmi alumni Al-Izhar Pondok Labu — KB, TK, SD, SMP, SMA. Tetap terhubung, berkembang, dan berbagi inspirasi.',
  nav_items JSONB DEFAULT '[
    {"label": "Beranda", "href": "#beranda"},
    {"label": "Tentang", "href": "#tentang"},
    {"label": "Berita", "href": "#berita"},
    {"label": "Job Vacancy", "href": "#jobs"},
    {"label": "Podcast", "href": "#podcast"},
    {"label": "Kontak Kami", "href": "#kontak"}
  ]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE landing_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read landing settings" ON landing_settings FOR SELECT USING (true);
CREATE POLICY "Only admin can update landing settings" ON landing_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

INSERT INTO landing_settings (id) VALUES (uuid_generate_v4())
ON CONFLICT DO NOTHING;

-- =========================================================
-- NEWS
-- =========================================================
CREATE TABLE IF NOT EXISTS news (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT,
  category TEXT DEFAULT 'Berita',
  image_id TEXT,
  status TEXT DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published news visible to all" ON news FOR SELECT USING (status = 'published' OR auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage news" ON news FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =========================================================
-- PODCAST_PACKAGES
-- =========================================================
CREATE TABLE IF NOT EXISTS podcast_packages (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  price       INTEGER NOT NULL DEFAULT 0,  -- 0 = gratis
  description TEXT,
  features    TEXT[] DEFAULT '{}',         -- ['1 episode tayang', 'Durasi bebas', ...]
  is_active   BOOLEAN DEFAULT true,
  sort_order  INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE podcast_packages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Podcast packages visible to all" ON podcast_packages FOR SELECT USING (true);
CREATE POLICY "Admin can manage podcast packages" ON podcast_packages FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Default paket podcast
INSERT INTO podcast_packages (name, price, description, features, sort_order) VALUES
  ('Gratis',    0,       'Podcast gratis dengan review admin',   ARRAY['1 episode tayang', 'Durasi bebas', 'Review admin 1-3 hari'], 1),
  ('Basic',     50000,   'Tayang lebih cepat tanpa antrian',     ARRAY['1 episode tayang', 'Durasi bebas', 'Prioritas review', 'Badge Alumni'], 2),
  ('Premium',   150000,  'Fitur lengkap untuk konten terbaik',   ARRAY['3 episode tayang', 'Durasi bebas', 'Prioritas utama', 'Badge Alumni', 'Featured di landing page'], 3)
ON CONFLICT DO NOTHING;

-- =========================================================
-- JOB_PACKAGES
-- =========================================================
CREATE TABLE IF NOT EXISTS job_packages (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  price         INTEGER NOT NULL DEFAULT 0,
  duration_days INTEGER NOT NULL DEFAULT 30,  -- masa tayang loker dalam hari
  description   TEXT,
  features      TEXT[] DEFAULT '{}',
  is_active     BOOLEAN DEFAULT true,
  sort_order    INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE job_packages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Job packages visible to all" ON job_packages FOR SELECT USING (true);
CREATE POLICY "Admin can manage job packages" ON job_packages FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Default paket loker
INSERT INTO job_packages (name, price, duration_days, description, features, sort_order) VALUES
  ('Gratis',   0,      7,  'Tayang 7 hari gratis',           ARRAY['Tayang 7 hari', 'Review admin', 'Tampil di halaman loker'], 1),
  ('Standard', 75000,  30, 'Tayang 30 hari harga terjangkau', ARRAY['Tayang 30 hari', 'Prioritas tampil', 'Badge Loker Baru'], 2),
  ('Pro',      175000, 60, 'Tayang 60 hari untuk rekrutmen panjang', ARRAY['Tayang 60 hari', 'Prioritas utama', 'Badge Loker Baru', 'Featured di landing page'], 3)
ON CONFLICT DO NOTHING;

-- =========================================================
-- JOB_VACANCIES
-- =========================================================
CREATE TABLE IF NOT EXISTS job_vacancies (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  company          TEXT NOT NULL,
  location         TEXT,
  type             TEXT DEFAULT 'Full-time',
  salary           TEXT,
  description      TEXT,
  -- status diperluas: active/closed tetap ada untuk backward compat
  status           TEXT DEFAULT 'pending_review'
                     CHECK (status IN (
                       'pending_review',   -- menunggu review admin (paket gratis)
                       'pending_payment',  -- menunggu verifikasi bayar
                       'active',           -- tayang normal
                       'rejected',         -- ditolak admin
                       'expired',          -- melewati expires_at, masih tampil dengan badge
                       'expired_hidden',   -- expired > 30 hari, disembunyikan dari publik
                       'closed',           -- ditutup oleh alumni/admin
                       'draft'
                     )),
  rejection_reason TEXT,
  package_id       UUID REFERENCES job_packages(id),
  transaction_id   UUID,                   -- diisi setelah transaksi dibuat
  activated_at     TIMESTAMPTZ,            -- waktu admin mengaktifkan
  expires_at       TIMESTAMPTZ,            -- activated_at + duration_days
  created_by       UUID REFERENCES profiles(id),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE job_vacancies ENABLE ROW LEVEL SECURITY;
-- Publik hanya lihat yang active/expired (expired masih tampil dengan badge)
CREATE POLICY "Jobs visible to public" ON job_vacancies FOR SELECT
  USING (status IN ('active', 'expired') OR auth.uid() = created_by);
CREATE POLICY "Alumni can manage own jobs" ON job_vacancies FOR ALL USING (auth.uid() = created_by);
CREATE POLICY "Admin can manage all jobs" ON job_vacancies FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =========================================================
-- PODCASTS
-- =========================================================
CREATE TABLE IF NOT EXISTS podcasts (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  description      TEXT,
  host             TEXT,
  duration         TEXT,
  audio_url        TEXT,                   -- dipertahankan untuk backward compat
  video_url        TEXT,                   -- URL YouTube atau video, field utama untuk konten baru
  cover_image_id   TEXT,
  status           TEXT DEFAULT 'pending_review'
                     CHECK (status IN (
                       'pending_review',   -- menunggu review admin (paket gratis)
                       'pending_payment',  -- menunggu verifikasi bayar
                       'active',           -- tayang
                       'rejected',         -- ditolak
                       'draft'
                     )),
  rejection_reason TEXT,
  package_id       UUID REFERENCES podcast_packages(id),
  transaction_id   UUID,                   -- diisi setelah transaksi dibuat
  activated_at     TIMESTAMPTZ,
  created_by       UUID REFERENCES profiles(id),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE podcasts ENABLE ROW LEVEL SECURITY;
-- Publik hanya lihat yang active
CREATE POLICY "Active podcasts visible to all" ON podcasts FOR SELECT
  USING (status = 'active' OR auth.uid() = created_by);
CREATE POLICY "Alumni can manage own podcasts" ON podcasts FOR ALL USING (auth.uid() = created_by);
CREATE POLICY "Admin can manage all podcasts" ON podcasts FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =========================================================
-- TRANSACTIONS
-- =========================================================
CREATE TABLE IF NOT EXISTS transactions (
  id                        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                   UUID NOT NULL REFERENCES profiles(id),
  type                      TEXT NOT NULL CHECK (type IN ('podcast', 'job')),
  reference_id              UUID,           -- id podcast atau job_vacancy (diisi setelah insert)
  package_id                UUID NOT NULL,  -- id dari podcast_packages / job_packages
  package_snapshot          JSONB,          -- snapshot {name, price, duration_days} saat transaksi
  amount                    INTEGER NOT NULL DEFAULT 0,
  payment_method            TEXT NOT NULL DEFAULT 'manual_transfer'
                              CHECK (payment_method IN ('manual_transfer', 'midtrans', 'free')),
  payment_status            TEXT NOT NULL DEFAULT 'pending'
                              CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  proof_url                 TEXT,           -- URL foto/file bukti transfer
  rejection_reason          TEXT,
  -- Kolom siap Midtrans (nullable, diisi saat integrasi aktif)
  midtrans_order_id         TEXT,
  payment_gateway_response  JSONB,
  created_at                TIMESTAMPTZ DEFAULT NOW(),
  updated_at                TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own transactions" ON transactions FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Admin see all transactions" ON transactions FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Users insert own transactions" ON transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own transactions" ON transactions FOR UPDATE
  USING (auth.uid() = user_id AND payment_status = 'pending');
CREATE POLICY "Admin update all transactions" ON transactions FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- =========================================================
-- TRIGGER: Auto-update updated_at
-- =========================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at       BEFORE UPDATE ON profiles        FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_news_updated_at           BEFORE UPDATE ON news             FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_jobs_updated_at           BEFORE UPDATE ON job_vacancies    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_podcasts_updated_at       BEFORE UPDATE ON podcasts         FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_landing_updated_at        BEFORE UPDATE ON landing_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_podcast_pkg_updated_at    BEFORE UPDATE ON podcast_packages FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_job_pkg_updated_at        BEFORE UPDATE ON job_packages     FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_transactions_updated_at   BEFORE UPDATE ON transactions     FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =========================================================
-- FOREIGN KEY: transaction_id (ditambah setelah kedua tabel ada)
-- =========================================================
ALTER TABLE podcasts      ADD CONSTRAINT fk_podcast_transaction
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL;
ALTER TABLE job_vacancies ADD CONSTRAINT fk_job_transaction
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL;

-- =========================================================
-- MIGRASI DATA EXISTING
-- Jalankan ini SEKALI jika sudah ada data sebelum schema update.
-- Podcast & loker lama diset ke 'active' agar tidak hilang dari tampilan.
-- =========================================================
-- UPDATE podcasts      SET status = 'active' WHERE status = 'published';
-- UPDATE job_vacancies SET status = 'active' WHERE status IN ('active', 'closed');
-- (Untuk loker lama yang closed, biarkan atau set ke 'closed' secara manual)

-- =========================================================
-- BUAT USER ADMIN
-- Setelah daftar via UI, jalankan ini:
-- UPDATE profiles SET role = 'admin' WHERE email = 'email-admin-anda@example.com';
-- =========================================================


-- #########################################################
-- =========================================================
-- SUPER ADMIN MODULE
-- Jalankan bagian ini setelah schema utama sudah berjalan.
-- =========================================================
-- #########################################################

-- =========================================================
-- 1. MODIFIKASI ROLE: tambah nilai 'super_admin'
-- =========================================================
ALTER TABLE profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('super_admin', 'admin', 'alumni'));

-- Buat super admin pertama (jalankan setelah buat user via Auth Dashboard):
-- UPDATE profiles SET role = 'super_admin' WHERE email = 'super@al-izhar.sch.id';

-- =========================================================
-- 2. BLOCKED_USERS — daftar hitam akun
-- =========================================================
CREATE TABLE IF NOT EXISTS blocked_users (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES profiles(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  reason      TEXT,
  blocked_by  UUID REFERENCES profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admin manage blocked users" ON blocked_users FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin'));
CREATE POLICY "Super admin select blocked users" ON blocked_users FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
-- Auth check saat login (anon perlu bisa cek email)
CREATE POLICY "Anyone can check blocked email" ON blocked_users FOR SELECT
  USING (true);

-- =========================================================
-- 3. PORTAL_SETTINGS — branding & warna tema
-- =========================================================
CREATE TABLE IF NOT EXISTS portal_settings (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- Branding institusi
  institution_name      TEXT    DEFAULT 'Al-Izhar Pondok Labu',
  institution_tagline   TEXT    DEFAULT 'Portal Alumni Resmi',
  institution_logo_id   TEXT,
  -- Warna tema (hex color)
  admin_primary_color   TEXT    DEFAULT '#f97316',
  alumni_primary_color  TEXT    DEFAULT '#f97316',
  -- Metadata
  updated_by            UUID    REFERENCES profiles(id),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE portal_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read portal settings" ON portal_settings
  FOR SELECT USING (true);
CREATE POLICY "Super admin can update portal settings" ON portal_settings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
  );

-- Insert row default
INSERT INTO portal_settings (id)
  VALUES (uuid_generate_v4())
  ON CONFLICT DO NOTHING;

-- =========================================================
-- 4. UNITS_CONFIG — unit sekolah yang bisa dikonfigurasi
-- =========================================================
CREATE TABLE IF NOT EXISTS units_config (
  id          UUID    PRIMARY KEY DEFAULT uuid_generate_v4(),
  short_name  TEXT    NOT NULL,
  full_name   TEXT    NOT NULL,
  color_class TEXT    DEFAULT 'bg-gray-100 text-gray-700',
  sort_order  INT     DEFAULT 0,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE units_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read units config" ON units_config
  FOR SELECT USING (true);
CREATE POLICY "Super admin can manage units config" ON units_config
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
  );

-- Insert 5 unit default Al-Izhar
INSERT INTO units_config (short_name, full_name, color_class, sort_order) VALUES
  ('KB',  'Kelompok Bermain',        'bg-pink-100 text-pink-700',       1),
  ('TK',  'Taman Kanak-Kanak',       'bg-purple-100 text-purple-700',   2),
  ('SD',  'Sekolah Dasar',           'bg-blue-100 text-blue-700',       3),
  ('SMP', 'Sekolah Menengah Pertama','bg-green-100 text-green-700',      4),
  ('SMA', 'Sekolah Menengah Atas',   'bg-orange-100 text-orange-700',   5)
ON CONFLICT DO NOTHING;

-- =========================================================
-- 5. MENU_CONFIG — visibilitas menu per role
-- =========================================================
CREATE TABLE IF NOT EXISTS menu_config (
  id             UUID    PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_key       TEXT    NOT NULL,
  role           TEXT    NOT NULL CHECK (role IN ('admin', 'alumni')),
  label          TEXT    NOT NULL,
  path           TEXT    NOT NULL,
  is_visible     BOOLEAN DEFAULT true,
  always_visible BOOLEAN DEFAULT false,  -- true = tidak bisa disembunyikan
  sort_order     INT     DEFAULT 0,
  UNIQUE(menu_key, role)
);

ALTER TABLE menu_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read menu config" ON menu_config
  FOR SELECT USING (true);
CREATE POLICY "Super admin can manage menu config" ON menu_config
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
  );

-- Insert default menu admin
INSERT INTO menu_config (menu_key, role, label, path, is_visible, always_visible, sort_order) VALUES
  ('dashboard',    'admin', 'Dashboard',      '/admin',              true, true,  1),
  ('alumni',       'admin', 'Data Alumni',    '/admin/alumni',       true, false, 2),
  ('news',         'admin', 'Berita',         '/admin/news',         true, false, 3),
  ('jobs',         'admin', 'Lowongan Kerja', '/admin/jobs',         true, false, 4),
  ('podcast',      'admin', 'Podcast',        '/admin/podcast',      true, false, 5),
  ('testimonials', 'admin', 'Testimonial',    '/admin/testimonials', true, false, 6),
  ('landing',      'admin', 'Landing Page',   '/admin/landing',      true, false, 7),
  ('settings',     'admin', 'Pengaturan',     '/admin/settings',     true, false, 8),
  ('profile',      'admin', 'Profil Saya',    '/admin/profile',      true, false, 9)
ON CONFLICT (menu_key, role) DO NOTHING;

-- Insert default menu alumni
INSERT INTO menu_config (menu_key, role, label, path, is_visible, always_visible, sort_order) VALUES
  ('dashboard', 'alumni', 'Dashboard',      '/alumni',          true, true,  1),
  ('profile',   'alumni', 'Profil Saya',    '/alumni/profile',  true, false, 2),
  ('podcast',   'alumni', 'Podcast',        '/alumni/podcast',  true, false, 3),
  ('jobs',      'alumni', 'Lowongan Kerja', '/alumni/jobs',     true, false, 4),
  ('news',      'alumni', 'Berita',         '/alumni/news',     true, false, 5)
ON CONFLICT (menu_key, role) DO NOTHING;

-- =========================================================
-- 6. AUDIT_LOGS — rekaman aksi super admin
-- =========================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id    UUID REFERENCES profiles(id),
  action      TEXT NOT NULL,   -- 'block_user','unblock_user','change_role','toggle_menu','update_branding','update_theme'
  target_id   UUID,
  target_type TEXT,            -- 'user','menu','settings'
  old_value   JSONB,
  new_value   JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admin can read audit logs" ON audit_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
  );
CREATE POLICY "Super admin can insert audit logs" ON audit_logs
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
  );

-- =========================================================
-- 7. TRIGGER: updated_at untuk portal_settings
-- =========================================================
CREATE TRIGGER trg_portal_settings_updated_at
  BEFORE UPDATE ON portal_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =========================================================
-- 8. UPDATE RLS: transactions — super admin bisa lihat semua
-- =========================================================
CREATE POLICY "Super admin see all transactions" ON transactions FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin'));

-- =========================================================
-- BUAT USER SUPER ADMIN
-- 1. Buat user via Supabase Dashboard → Authentication → Users → Add user
-- 2. Jalankan query ini dengan email yang sesuai:
--    UPDATE profiles SET role = 'super_admin' WHERE email = 'super@al-izhar.sch.id';
-- =========================================================
