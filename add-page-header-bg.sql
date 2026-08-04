-- =========================================================
-- Tambah kolom background halaman publik ke landing_settings
-- Tiap halaman: _type ('color' atau 'image') + _value (hex/image_id)
-- Jalankan di Supabase SQL Editor
-- =========================================================

ALTER TABLE landing_settings
  -- Jobs Page
  ADD COLUMN IF NOT EXISTS jobs_page_bg_type    TEXT DEFAULT 'color',
  ADD COLUMN IF NOT EXISTS jobs_page_bg_value   TEXT DEFAULT 'gradient-dark',
  -- News Page
  ADD COLUMN IF NOT EXISTS news_page_bg_type    TEXT DEFAULT 'color',
  ADD COLUMN IF NOT EXISTS news_page_bg_value   TEXT DEFAULT 'gradient-dark',
  -- Podcast Page
  ADD COLUMN IF NOT EXISTS podcast_page_bg_type  TEXT DEFAULT 'color',
  ADD COLUMN IF NOT EXISTS podcast_page_bg_value TEXT DEFAULT 'gradient-purple',
  -- Mentoring Page
  ADD COLUMN IF NOT EXISTS mentoring_page_bg_type  TEXT DEFAULT 'color',
  ADD COLUMN IF NOT EXISTS mentoring_page_bg_value TEXT DEFAULT 'gradient-primary',
  -- Forum Page
  ADD COLUMN IF NOT EXISTS forum_page_bg_type    TEXT DEFAULT 'color',
  ADD COLUMN IF NOT EXISTS forum_page_bg_value   TEXT DEFAULT 'gradient-primary',
  -- Business Page
  ADD COLUMN IF NOT EXISTS business_page_bg_type  TEXT DEFAULT 'color',
  ADD COLUMN IF NOT EXISTS business_page_bg_value TEXT DEFAULT 'gradient-dark';
