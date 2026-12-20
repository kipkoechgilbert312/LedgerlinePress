-- Compatibility bridge: legacy Content Revival Engine -> Content Intelligence.
-- Additive and idempotent. Preserve existing legacy columns and records.

-- Campaigns: retain the 0187 structure and add 0186 application fields.
ALTER TABLE content_revival_campaigns
  ADD COLUMN IF NOT EXISTS objective text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tenant_id text,
  ADD COLUMN IF NOT EXISTS ended_at timestamptz,
  ADD COLUMN IF NOT EXISTS notes text NOT NULL DEFAULT '';

-- Actions: support the current Content Intelligence application.
ALTER TABLE content_revival_actions
  ALTER COLUMN campaign_id DROP NOT NULL,
  ALTER COLUMN action_type DROP NOT NULL;

ALTER TABLE content_revival_actions
  ADD COLUMN IF NOT EXISTS content_type text NOT NULL DEFAULT 'article',
  ADD COLUMN IF NOT EXISTS content_id text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS content_slug text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS content_title text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS classification text NOT NULL DEFAULT 'underexposed',
  ADD COLUMN IF NOT EXISTS strategy text NOT NULL DEFAULT 'homepage_rediscovery',
  ADD COLUMN IF NOT EXISTS label_key text NOT NULL DEFAULT 'worth_revisiting',
  ADD COLUMN IF NOT EXISTS evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS proposal text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS result_note text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS error_detail text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS executed_by text,
  ADD COLUMN IF NOT EXISTS baseline jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS measured jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS priority integer NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS frequency_cap integer NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS impressions_served integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_shown_at timestamptz,
  ADD COLUMN IF NOT EXISTS expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS cra_status_idx
  ON content_revival_actions (status, priority, last_shown_at);
CREATE INDEX IF NOT EXISTS cra_content_idx
  ON content_revival_actions (content_type, content_id);
CREATE INDEX IF NOT EXISTS cra_label_idx
  ON content_revival_actions (label_key, status);

-- Events: current application records events against actions, not campaigns.
ALTER TABLE content_revival_events
  ALTER COLUMN campaign_id DROP NOT NULL;

ALTER TABLE content_revival_events
  ADD COLUMN IF NOT EXISTS action_id text;

ALTER TABLE content_revival_events
  ALTER COLUMN detail TYPE text
  USING CASE
    WHEN jsonb_typeof(detail) = 'string' THEN detail #>> '{}'
    ELSE detail::text
  END;

ALTER TABLE content_revival_events
  ALTER COLUMN detail SET DEFAULT '';

CREATE INDEX IF NOT EXISTS cre_action_idx
  ON content_revival_events (action_id, created_at DESC);

-- Media: preserve the legacy MIME value under mime_type.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'content_media_audit'
      AND column_name = 'content_type'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'content_media_audit'
      AND column_name = 'mime_type'
  ) THEN
    ALTER TABLE content_media_audit
      RENAME COLUMN content_type TO mime_type;
  END IF;
END $$;

ALTER TABLE content_media_audit
  ALTER COLUMN source_type DROP NOT NULL,
  ALTER COLUMN source_id DROP NOT NULL;

ALTER TABLE content_media_audit
  ADD COLUMN IF NOT EXISTS content_type text NOT NULL DEFAULT 'article',
  ADD COLUMN IF NOT EXISTS content_id text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS field_name text NOT NULL DEFAULT 'cover_url',
  ADD COLUMN IF NOT EXISTS mime_type text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS failure_reason text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS suggested_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS repaired_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS repaired_by text;

CREATE UNIQUE INDEX IF NOT EXISTS cma_content_field_unique
  ON content_media_audit (content_type, content_id, field_name);

-- Rediscovery: retain legacy channel/audience/shown_at fields.
ALTER TABLE content_rediscovery_log
  ALTER COLUMN source_type DROP NOT NULL,
  ALTER COLUMN source_id DROP NOT NULL,
  ALTER COLUMN channel DROP NOT NULL;

ALTER TABLE content_rediscovery_log
  ADD COLUMN IF NOT EXISTS action_id text,
  ADD COLUMN IF NOT EXISTS placement text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS viewer_key text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS event_type text NOT NULL DEFAULT 'impression',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS crl_action_idx
  ON content_rediscovery_log (action_id, created_at DESC);
CREATE INDEX IF NOT EXISTS crl_viewer_idx
  ON content_rediscovery_log (viewer_key, action_id, event_type);
