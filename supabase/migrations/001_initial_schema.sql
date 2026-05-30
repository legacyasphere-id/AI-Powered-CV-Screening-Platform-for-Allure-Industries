-- ============================================================
-- AI-Powered CV Screening Platform — Initial Schema
-- Allure Industries
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: jobs
-- ============================================================
CREATE TABLE IF NOT EXISTS jobs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title         TEXT NOT NULL,
  requirements  JSONB NOT NULL DEFAULT '{}',
  nice_to_have  JSONB NOT NULL DEFAULT '[]',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: candidates
-- ============================================================
CREATE TABLE IF NOT EXISTS candidates (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name                  TEXT NOT NULL,
  email                 TEXT,
  phone                 TEXT,
  location              TEXT,
  education             JSONB NOT NULL DEFAULT '[]',
  experience_years      NUMERIC(4,1) NOT NULL DEFAULT 0,
  skills                JSONB NOT NULL DEFAULT '[]',
  experiences           JSONB NOT NULL DEFAULT '[]',
  certifications        JSONB NOT NULL DEFAULT '[]',
  raw_cv_text           TEXT,
  extraction_confidence NUMERIC(5,2) DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: submissions
-- ============================================================
CREATE TABLE IF NOT EXISTS submissions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  candidate_id  UUID REFERENCES candidates(id) ON DELETE CASCADE,
  status        TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  cv_file_path  TEXT,
  processed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: matches
-- ============================================================
CREATE TABLE IF NOT EXISTS matches (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  candidate_id      UUID REFERENCES candidates(id) ON DELETE CASCADE,
  job_id            UUID REFERENCES jobs(id) ON DELETE CASCADE,
  skill_score       NUMERIC(5,2) NOT NULL DEFAULT 0,
  experience_score  NUMERIC(5,2) NOT NULL DEFAULT 0,
  education_score   NUMERIC(5,2) NOT NULL DEFAULT 0,
  bonus_score       NUMERIC(5,2) NOT NULL DEFAULT 0,
  final_score       NUMERIC(5,2) NOT NULL DEFAULT 0,
  reasoning         JSONB NOT NULL DEFAULT '{}',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(candidate_id, job_id)
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_matches_job_id       ON matches(job_id);
CREATE INDEX IF NOT EXISTS idx_matches_final_score  ON matches(final_score DESC);
CREATE INDEX IF NOT EXISTS idx_candidates_name      ON candidates(name);
CREATE INDEX IF NOT EXISTS idx_submissions_status   ON submissions(status);

-- ============================================================
-- ROW LEVEL SECURITY (optional for demo — disabled)
-- ============================================================
ALTER TABLE jobs        ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates  ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches     ENABLE ROW LEVEL SECURITY;

-- Allow anonymous read/write for demo purposes
CREATE POLICY "allow_all_jobs"        ON jobs        FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_candidates"  ON candidates  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_submissions" ON submissions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_matches"     ON matches     FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- STORAGE BUCKET: cvs
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('cvs', 'cvs', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "allow_cv_uploads"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'cvs');

CREATE POLICY "allow_cv_reads"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'cvs');
