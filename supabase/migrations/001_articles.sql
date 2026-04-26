-- Core articles table
CREATE TABLE articles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT UNIQUE NOT NULL,
  source TEXT NOT NULL,
  author TEXT,
  published_at TIMESTAMPTZ,
  ingested_at TIMESTAMPTZ DEFAULT now(),
  content_snippet TEXT,
  image_url TEXT,
  category TEXT,
  ai_summary TEXT,
  threat_score INTEGER,
  relevance_score INTEGER,
  is_enriched BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Indexes
CREATE INDEX idx_articles_published ON articles (published_at DESC);
CREATE INDEX idx_articles_url ON articles (url);
CREATE INDEX idx_articles_source ON articles (source);
CREATE INDEX idx_articles_enriched ON articles (is_enriched) WHERE is_enriched = FALSE;

-- Row-level security
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read" ON articles FOR SELECT USING (true);
CREATE POLICY "Service insert" ON articles FOR INSERT WITH CHECK (true);
CREATE POLICY "Service update" ON articles FOR UPDATE USING (true);
