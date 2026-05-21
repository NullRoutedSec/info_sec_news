-- Lock down RLS so anonymous clients can only READ.
-- Writes happen via the service-role key in the cron API routes (RLS bypassed).
--
-- Run this in the Supabase SQL editor against your project.
-- Safe to re-run: idempotent (drop-if-exists + create).

-- =========================================================================
-- articles: drop the permissive insert/update policies, keep public read
-- =========================================================================
DROP POLICY IF EXISTS "Service insert" ON articles;
DROP POLICY IF EXISTS "Service update" ON articles;
DROP POLICY IF EXISTS "Public read"    ON articles;

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "articles_public_select"
  ON articles FOR SELECT
  TO anon, authenticated
  USING (true);

-- No INSERT/UPDATE/DELETE policies for anon → all writes rejected.
-- service_role bypasses RLS, so cron writes still work.

-- =========================================================================
-- cves: ensure table exists, lock down RLS the same way
-- =========================================================================
CREATE TABLE IF NOT EXISTS cves (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cve_id TEXT UNIQUE NOT NULL,
  description TEXT,
  cvss_score NUMERIC(3,1),
  cvss_vector TEXT,
  severity TEXT,
  published_date TIMESTAMPTZ,
  last_modified TIMESTAMPTZ,
  is_kev BOOLEAN DEFAULT FALSE,
  kev_due_date DATE,
  kev_action TEXT,
  vendor TEXT,
  product TEXT,
  refs JSONB DEFAULT '[]'::jsonb,
  fetched_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cves_published ON cves (published_date DESC);
CREATE INDEX IF NOT EXISTS idx_cves_kev       ON cves (is_kev) WHERE is_kev = TRUE;
CREATE INDEX IF NOT EXISTS idx_cves_severity  ON cves (severity);

ALTER TABLE cves ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cves_public_select" ON cves;
DROP POLICY IF EXISTS "Public read"        ON cves;
DROP POLICY IF EXISTS "Service insert"     ON cves;
DROP POLICY IF EXISTS "Service update"     ON cves;

CREATE POLICY "cves_public_select"
  ON cves FOR SELECT
  TO anon, authenticated
  USING (true);

-- =========================================================================
-- briefings: ensure table exists, lock down RLS the same way
-- =========================================================================
CREATE TABLE IF NOT EXISTS briefings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE UNIQUE NOT NULL,
  content TEXT NOT NULL,
  article_ids UUID[] DEFAULT '{}'::uuid[],
  cve_ids UUID[] DEFAULT '{}'::uuid[],
  generated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_briefings_date ON briefings (date DESC);

ALTER TABLE briefings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "briefings_public_select" ON briefings;
DROP POLICY IF EXISTS "Public read"             ON briefings;
DROP POLICY IF EXISTS "Service insert"          ON briefings;
DROP POLICY IF EXISTS "Service update"          ON briefings;

CREATE POLICY "briefings_public_select"
  ON briefings FOR SELECT
  TO anon, authenticated
  USING (true);
