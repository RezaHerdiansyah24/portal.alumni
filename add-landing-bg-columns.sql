-- =========================================================
-- Tambah kolom gambar latar per section ke landing_settings
-- Jalankan di Supabase SQL Editor
-- =========================================================

ALTER TABLE landing_settings
  ADD COLUMN IF NOT EXISTS testimonial_bg_image_id TEXT,
  ADD COLUMN IF NOT EXISTS news_bg_image_id         TEXT,
  ADD COLUMN IF NOT EXISTS jobs_bg_image_id          TEXT,
  ADD COLUMN IF NOT EXISTS podcast_bg_image_id       TEXT,
  ADD COLUMN IF NOT EXISTS business_bg_image_id      TEXT,
  ADD COLUMN IF NOT EXISTS contact_bg_image_id       TEXT;
