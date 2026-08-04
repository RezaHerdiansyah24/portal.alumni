-- =========================================================
-- BUSINESSES TABLE — Bisnis/Usaha Alumni
-- Jalankan di Supabase SQL Editor
-- =========================================================

CREATE TABLE IF NOT EXISTS businesses (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id         UUID REFERENCES profiles(id) ON DELETE CASCADE,

  -- Identitas Bisnis
  name             TEXT NOT NULL,
  tagline          TEXT,                    -- slogan singkat
  description      TEXT,                    -- deskripsi lengkap
  cover_image_id   TEXT,                    -- foto utama / banner
  logo_id          TEXT,                    -- logo bisnis

  -- Kategori & Status
  category         TEXT DEFAULT 'Umum',     -- Kuliner, Teknologi, Fashion, dsb.
  stage            TEXT DEFAULT 'Aktif',    -- Rintisan / Aktif / Berkembang / Tutup
  founded_year     INT,

  -- Pendiri & Tim
  founder_name     TEXT,                    -- nama founder (default: nama alumni)
  team_size        TEXT,                    -- '1-5', '6-20', '20+'

  -- Lokasi
  city             TEXT,
  province         TEXT,
  country          TEXT DEFAULT 'Indonesia',
  full_address     TEXT,

  -- Kontak
  email            TEXT,
  phone            TEXT,
  whatsapp         TEXT,
  website_url      TEXT,

  -- Media Sosial
  instagram_url    TEXT,
  linkedin_url     TEXT,
  tiktok_url       TEXT,

  -- Produk/Layanan
  products_summary TEXT,                   -- ringkasan produk/layanan
  price_range      TEXT,                   -- 'Budget', 'Menengah', 'Premium'

  -- Pencapaian & Portofolio
  achievements     TEXT,                   -- penghargaan / pencapaian
  clients_info     TEXT,                   -- info klien / partner

  -- Publish
  status           TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  is_featured      BOOLEAN DEFAULT false,  -- featured di landing page
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

-- Semua bisa lihat bisnis approved
CREATE POLICY "Public can view approved businesses" ON businesses
  FOR SELECT USING (status = 'approved' OR auth.uid() = owner_id);

-- Alumni bisa insert bisnis milik sendiri
CREATE POLICY "Alumni can insert own business" ON businesses
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Alumni bisa update bisnis milik sendiri
CREATE POLICY "Alumni can update own business" ON businesses
  FOR UPDATE USING (auth.uid() = owner_id);

-- Alumni bisa hapus bisnis milik sendiri
CREATE POLICY "Alumni can delete own business" ON businesses
  FOR DELETE USING (auth.uid() = owner_id);

-- Admin bisa kelola semua
CREATE POLICY "Admin can manage all businesses" ON businesses
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','super_admin'))
  );

-- Trigger updated_at
CREATE OR REPLACE FUNCTION update_businesses_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_businesses_updated_at
  BEFORE UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION update_businesses_updated_at();

-- Tambah menu bisnis ke menu_config
INSERT INTO menu_config (menu_key, role, label, path, is_visible, always_visible, sort_order)
VALUES
  ('business', 'alumni', 'Bisnis Saya', '/alumni/business', true, false, 6),
  ('business', 'admin',  'Bisnis Alumni', '/admin/business', true, false, 3)
ON CONFLICT (menu_key, role) DO NOTHING;
