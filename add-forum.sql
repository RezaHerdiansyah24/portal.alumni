-- =========================================================
-- FORUM TABLES
-- Jalankan di Supabase SQL Editor
-- =========================================================

-- Forum Posts
CREATE TABLE IF NOT EXISTS forum_posts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id   UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  image_id    TEXT,
  units       TEXT[] NOT NULL DEFAULT '{}',   -- unit yang bisa lihat: ['KB','TK',...]
  status      TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  is_pinned   BOOLEAN DEFAULT false,
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Forum Likes
CREATE TABLE IF NOT EXISTS forum_likes (
  id       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id  UUID REFERENCES forum_posts(id) ON DELETE CASCADE,
  user_id  UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Forum Comments
CREATE TABLE IF NOT EXISTS forum_comments (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id    UUID REFERENCES forum_posts(id) ON DELETE CASCADE,
  author_id  UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE forum_posts     ENABLE ROW LEVEL SECURITY;
ALTER TABLE forum_likes     ENABLE ROW LEVEL SECURITY;
ALTER TABLE forum_comments  ENABLE ROW LEVEL SECURITY;

-- Posts: semua bisa lihat approved
CREATE POLICY "Public view approved posts" ON forum_posts
  FOR SELECT USING (status = 'approved' OR auth.uid() = author_id);

-- Posts: alumni bisa insert
CREATE POLICY "Alumni insert post" ON forum_posts
  FOR INSERT WITH CHECK (auth.uid() = author_id);

-- Posts: alumni bisa update sendiri
CREATE POLICY "Alumni update own post" ON forum_posts
  FOR UPDATE USING (auth.uid() = author_id);

-- Posts: alumni bisa hapus sendiri
CREATE POLICY "Alumni delete own post" ON forum_posts
  FOR DELETE USING (auth.uid() = author_id);

-- Posts: admin kelola semua
CREATE POLICY "Admin manage all posts" ON forum_posts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','super_admin'))
  );

-- Likes: semua bisa lihat
CREATE POLICY "Public view likes" ON forum_likes FOR SELECT USING (true);
CREATE POLICY "Auth insert like" ON forum_likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Auth delete own like" ON forum_likes
  FOR DELETE USING (auth.uid() = user_id);

-- Comments: semua bisa lihat
CREATE POLICY "Public view comments" ON forum_comments FOR SELECT USING (true);
CREATE POLICY "Auth insert comment" ON forum_comments
  FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Auth delete own comment" ON forum_comments
  FOR DELETE USING (auth.uid() = author_id);
CREATE POLICY "Admin delete any comment" ON forum_comments
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','super_admin'))
  );

-- Trigger updated_at
CREATE OR REPLACE FUNCTION update_forum_posts_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_forum_posts_updated_at
  BEFORE UPDATE ON forum_posts
  FOR EACH ROW EXECUTE FUNCTION update_forum_posts_updated_at();

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE forum_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE forum_likes;
ALTER PUBLICATION supabase_realtime ADD TABLE forum_comments;

-- Menu config
INSERT INTO menu_config (menu_key, role, label, path, is_visible, always_visible, sort_order)
VALUES
  ('forum', 'alumni', 'Forum', '/alumni/forum', true, false, 7),
  ('forum', 'admin',  'Forum', '/admin/forum',  true, false, 10)
ON CONFLICT (menu_key, role) DO NOTHING;
