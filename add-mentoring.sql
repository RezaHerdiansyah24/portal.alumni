-- =========================================================
-- MENTORING FEATURE
-- Jalankan di Supabase SQL Editor
-- =========================================================

-- 1. Tabel mentor profiles
CREATE TABLE IF NOT EXISTS mentor_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL, -- e.g. "Software Engineer", "Entrepreneur"
  generation TEXT, -- e.g. "Gen 2015", "Angkatan 2010"
  expertise JSONB DEFAULT '[]'::JSONB, -- array of strings: ["Web Development", "Career Counseling"]
  bio TEXT,
  availability_status TEXT DEFAULT 'available' CHECK (availability_status IN ('available', 'busy', 'unavailable')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  total_sessions INT DEFAULT 0,
  rating_avg DECIMAL(3,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE mentor_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view approved mentors" ON mentor_profiles FOR SELECT USING (status = 'approved');
CREATE POLICY "Users can insert own mentor profile" ON mentor_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own mentor profile" ON mentor_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admin can manage all mentor profiles" ON mentor_profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
);

-- 2. Tabel mentoring sessions / requests
CREATE TABLE IF NOT EXISTS mentoring_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mentor_id UUID NOT NULL REFERENCES mentor_profiles(id) ON DELETE CASCADE,
  mentee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'requested' CHECK (status IN ('requested', 'accepted', 'rejected', 'completed', 'cancelled')),
  scheduled_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE mentoring_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own sessions" ON mentoring_sessions FOR SELECT USING (
  auth.uid() = mentee_id OR 
  EXISTS (SELECT 1 FROM mentor_profiles WHERE id = mentor_id AND user_id = auth.uid())
);
CREATE POLICY "Mentees can insert session requests" ON mentoring_sessions FOR INSERT WITH CHECK (auth.uid() = mentee_id);
CREATE POLICY "Mentors can update their sessions" ON mentoring_sessions FOR UPDATE USING (
  EXISTS (SELECT 1 FROM mentor_profiles WHERE id = mentor_id AND user_id = auth.uid())
);
CREATE POLICY "Admin can manage all sessions" ON mentoring_sessions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
);

-- 3. Insert menu_config untuk mentoring
INSERT INTO menu_config (role, menu_key, label, path, is_visible, always_visible, sort_order)
VALUES 
  ('alumni', 'mentoring', 'Mentoring', '/alumni/mentoring', true, false, 8),
  ('admin', 'mentoring', 'Mentoring', '/admin/mentoring', true, false, 9)
ON CONFLICT DO NOTHING;

-- 4. Trigger untuk updated_at
CREATE OR REPLACE FUNCTION update_mentoring_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_mentor_profiles_updated_at
  BEFORE UPDATE ON mentor_profiles
  FOR EACH ROW EXECUTE FUNCTION update_mentoring_timestamp();

CREATE TRIGGER trg_mentoring_sessions_updated_at
  BEFORE UPDATE ON mentoring_sessions
  FOR EACH ROW EXECUTE FUNCTION update_mentoring_timestamp();
