-- Content Revival & Growth Engine (additive)

CREATE TABLE IF NOT EXISTS content_revival_campaigns (
  id text PRIMARY KEY,
  source_type text NOT NULL,
  source_id text NOT NULL,
  title text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft',
  priority_score numeric NOT NULL DEFAULT 0,
  diagnosis jsonb NOT NULL DEFAULT '{}'::jsonb,
  problems jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommendations jsonb NOT NULL DEFAULT '[]'::jsonb,
  approved_actions jsonb NOT NULL DEFAULT '[]'::jsonb,
  channels jsonb NOT NULL DEFAULT '[]'::jsonb,
  metrics_before jsonb NOT NULL DEFAULT '{}'::jsonb,
  metrics_after jsonb NOT NULL DEFAULT '{}'::jsonb,
  outcome text NOT NULL DEFAULT 'pending',
  started_at timestamptz,
  paused_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  observation_until timestamptz,
  created_by text,
  updated_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crc_status ON content_revival_campaigns (status, priority_score DESC);
CREATE INDEX IF NOT EXISTS idx_crc_source ON content_revival_campaigns (source_type, source_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_crc_active_unique
  ON content_revival_campaigns (source_type, source_id)
  WHERE status IN ('draft','active','paused','awaiting_approval');

CREATE TABLE IF NOT EXISTS content_revival_actions (
  id text PRIMARY KEY,
  campaign_id text NOT NULL REFERENCES content_revival_campaigns(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  title text NOT NULL DEFAULT '',
  rationale text NOT NULL DEFAULT '',
  expected_impact text NOT NULL DEFAULT '',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'proposed',
  approved_by text,
  approved_at timestamptz,
  executed_at timestamptz,
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cra_campaign ON content_revival_actions (campaign_id, status);

CREATE TABLE IF NOT EXISTS content_revival_events (
  id text PRIMARY KEY,
  campaign_id text NOT NULL,
  event_type text NOT NULL,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  actor_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cre_campaign ON content_revival_events (campaign_id, created_at DESC);

CREATE TABLE IF NOT EXISTS content_media_audit (
  id text PRIMARY KEY,
  source_type text NOT NULL,
  source_id text NOT NULL,
  media_url text NOT NULL,
  status text NOT NULL DEFAULT 'unknown',
  http_status int,
  content_type text,
  checked_at timestamptz NOT NULL DEFAULT now(),
  replacement_url text,
  notes text NOT NULL DEFAULT '',
  UNIQUE (source_type, source_id, media_url)
);
CREATE INDEX IF NOT EXISTS idx_cma_status ON content_media_audit (status);

CREATE TABLE IF NOT EXISTS content_rediscovery_log (
  id text PRIMARY KEY,
  source_type text NOT NULL,
  source_id text NOT NULL,
  channel text NOT NULL,
  audience_key text NOT NULL DEFAULT 'global',
  shown_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crl_source ON content_rediscovery_log (source_type, source_id, shown_at DESC);
CREATE INDEX IF NOT EXISTS idx_crl_audience ON content_rediscovery_log (audience_key, shown_at DESC);
