-- Content intelligence, moderation queue, lifecycle, precomputed feeds
-- Safe additive migration — does not drop existing tables

CREATE TABLE IF NOT EXISTS content_moderation_queue (
  id text PRIMARY KEY,
  source_type text NOT NULL,
  source_id text NOT NULL,
  title text NOT NULL DEFAULT '',
  reason text NOT NULL DEFAULT 'review',
  severity text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'pending',
  quality_score numeric,
  tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  flags jsonb NOT NULL DEFAULT '{}'::jsonb,
  submitted_by text,
  reviewed_by text,
  reviewed_at timestamptz,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cmq_status ON content_moderation_queue (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cmq_source ON content_moderation_queue (source_type, source_id);

CREATE TABLE IF NOT EXISTS content_quality_scores (
  id text PRIMARY KEY,
  source_type text NOT NULL,
  source_id text NOT NULL,
  score numeric NOT NULL DEFAULT 0,
  factors jsonb NOT NULL DEFAULT '{}'::jsonb,
  suggested_tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  suggested_category text NOT NULL DEFAULT '',
  is_duplicate boolean NOT NULL DEFAULT false,
  is_spam boolean NOT NULL DEFAULT false,
  is_dead boolean NOT NULL DEFAULT false,
  broken_media boolean NOT NULL DEFAULT false,
  engagement_score numeric NOT NULL DEFAULT 0,
  computed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_type, source_id)
);
CREATE INDEX IF NOT EXISTS idx_cqs_score ON content_quality_scores (score DESC);
CREATE INDEX IF NOT EXISTS idx_cqs_dead ON content_quality_scores (is_dead) WHERE is_dead = true;
CREATE INDEX IF NOT EXISTS idx_cqs_broken ON content_quality_scores (broken_media) WHERE broken_media = true;

CREATE TABLE IF NOT EXISTS content_lifecycle (
  id text PRIMARY KEY,
  source_type text NOT NULL,
  source_id text NOT NULL,
  state text NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  scheduled_at timestamptz,
  archived_at timestamptz,
  expired_at timestamptz,
  removed_at timestamptz,
  last_engagement_at timestamptz,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_type, source_id)
);
CREATE INDEX IF NOT EXISTS idx_cl_state ON content_lifecycle (state);
CREATE INDEX IF NOT EXISTS idx_cl_scheduled ON content_lifecycle (scheduled_at) WHERE scheduled_at IS NOT NULL AND state = 'scheduled';
CREATE INDEX IF NOT EXISTS idx_cl_expired ON content_lifecycle (expired_at) WHERE expired_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS precomputed_feeds (
  feed_key text PRIMARY KEY,
  payload jsonb NOT NULL DEFAULT '[]'::jsonb,
  item_count int NOT NULL DEFAULT 0,
  generated_at timestamptz NOT NULL DEFAULT now(),
  ttl_seconds int NOT NULL DEFAULT 120,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS content_intelligence_runs (
  id text PRIMARY KEY,
  job_name text NOT NULL,
  status text NOT NULL DEFAULT 'ok',
  processed int NOT NULL DEFAULT 0,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

-- Helpful indexes for high-volume list queries (idempotent)
CREATE INDEX IF NOT EXISTS idx_articles_status_published ON articles (status, published_at DESC NULLS LAST)
  WHERE status IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_articles_category_status ON articles (category, status, published_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_jobs_status_expires ON jobs (status, expires_at)
  WHERE expires_at IS NOT NULL;
