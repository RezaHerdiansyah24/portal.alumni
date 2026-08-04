-- ============================================================
-- GALLERY FEATURE
-- ============================================================

-- 1. Tabel galleries
CREATE TABLE IF NOT EXISTS galleries (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT NOT NULL,
  description  TEXT,
  image_id     TEXT NOT NULL,
  unit         TEXT NOT NULL CHECK (unit IN ('KB','TK','SD','SMP','SMA','Umum')),
  is_featured  BOOLEAN DEFAULT false,
  sort_order   INTEGER DEFAULT 0,
  created_by   UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Index untuk filter unit
CREATE INDEX IF NOT EXISTS idx_galleries_unit ON galleries(unit);
CREATE INDEX IF NOT EXISTS idx_galleries_sort  ON galleries(sort_order);

-- 3. RLS
ALTER TABLE galleries ENABLE ROW LEVEL SECURITY;

-- Semua user bisa baca
CREATE POLICY "galleries_public_read" ON galleries FOR SELECT USING (true);

-- Hanya admin & super_admin yang bisa insert/update/delete
CREATE POLICY "galleries_admin_write" ON galleries FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin','super_admin')
    )
  );

-- 4. Tambah menu_config untuk admin
INSERT INTO menu_config (role, menu_key, label, path, is_visible, always_visible, sort_order)
VALUES ('admin', 'gallery', 'Galeri', '/admin/gallery', true, false, 9)
ON CONFLICT DO NOTHING;

-- 5. Tambah kolom page header bg untuk halaman galeri di landing_settings
ALTER TABLE landing_settings
  ADD COLUMN IF NOT EXISTS gallery_page_bg_type  TEXT DEFAULT 'color',
  ADD COLUMN IF NOT EXISTS gallery_page_bg_value TEXT DEFAULT 'gradient-primary';

-- Update row yang sudah ada agar punya nilai default (kalau kolom baru NULL)
UPDATE landing_settings
SET
  gallery_page_bg_type  = COALESCE(gallery_page_bg_type,  'color'),
  gallery_page_bg_value = COALESCE(gallery_page_bg_value, 'gradient-primary')
WHERE gallery_page_bg_type IS NULL OR gallery_page_bg_value IS NULL;
