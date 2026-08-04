-- =========================================================
-- Tabel lamaran pekerjaan (job_applications)
-- Jalankan di Supabase SQL Editor
-- =========================================================

CREATE TABLE IF NOT EXISTS job_applications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id          UUID NOT NULL REFERENCES job_vacancies(id) ON DELETE CASCADE,
  applicant_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT,
  cover_letter    TEXT,
  -- Dokumen: simpan sebagai array of { name, file_id, type }
  documents       JSONB DEFAULT '[]',
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','reviewed','accepted','rejected')),
  notes           TEXT,  -- catatan dari pembuat loker
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(job_id, applicant_id)  -- 1 user hanya bisa melamar 1x per loker
);

-- Index untuk query cepat
CREATE INDEX IF NOT EXISTS job_applications_job_id_idx       ON job_applications(job_id);
CREATE INDEX IF NOT EXISTS job_applications_applicant_id_idx ON job_applications(applicant_id);

-- RLS
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;

-- Alumni hanya bisa lihat lamaran sendiri
CREATE POLICY "applicant_select_own" ON job_applications
  FOR SELECT USING (applicant_id = auth.uid());

-- Alumni bisa insert lamaran sendiri
CREATE POLICY "applicant_insert_own" ON job_applications
  FOR INSERT WITH CHECK (applicant_id = auth.uid());

-- Alumni bisa update lamaran sendiri (selama masih pending)
CREATE POLICY "applicant_update_own" ON job_applications
  FOR UPDATE USING (applicant_id = auth.uid() AND status = 'pending');

-- Pembuat loker bisa lihat semua lamaran ke lowongannya
CREATE POLICY "job_owner_select" ON job_applications
  FOR SELECT USING (
    job_id IN (
      SELECT id FROM job_vacancies WHERE created_by = auth.uid()
    )
  );

-- Pembuat loker bisa update status lamaran (reviewed/accepted/rejected)
CREATE POLICY "job_owner_update_status" ON job_applications
  FOR UPDATE USING (
    job_id IN (
      SELECT id FROM job_vacancies WHERE created_by = auth.uid()
    )
  );

-- Admin bisa lihat dan update semua
CREATE POLICY "admin_all" ON job_applications
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','super_admin'))
  );
