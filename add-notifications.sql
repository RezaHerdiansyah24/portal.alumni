-- =========================================================
-- NOTIFICATIONS TABLE
-- Jalankan di Supabase SQL Editor
-- =========================================================

CREATE TABLE IF NOT EXISTS notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  body       TEXT,
  type       TEXT DEFAULT 'info',   -- 'info' | 'success' | 'warning' | 'error'
  is_read    BOOLEAN DEFAULT false,
  link       TEXT,                   -- optional deep-link path
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- User hanya bisa baca notifikasi miliknya
CREATE POLICY "Users read own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

-- User hanya bisa update (mark read) notifikasi miliknya
CREATE POLICY "Users update own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Admin/super_admin bisa insert ke siapa saja
CREATE POLICY "Admin can insert notifications" ON notifications
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','super_admin'))
    OR auth.uid() = user_id
  );

-- User bisa hapus notifikasi sendiri
CREATE POLICY "Users delete own notifications" ON notifications
  FOR DELETE USING (auth.uid() = user_id);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
