-- EventsHub discovery: editor's picks and genuine event-page views.
-- Additive and idempotent.

ALTER TABLE events ADD COLUMN IF NOT EXISTS is_editor_pick boolean NOT NULL DEFAULT false;
ALTER TABLE events ADD COLUMN IF NOT EXISTS editor_pick_order int NOT NULL DEFAULT 0;

-- One row per event, per viewer, per day. The viewer is a hashed device token (never stored raw).
-- A view is recorded only after the page has been visible for a few seconds, and only with
-- analytics consent. Counting one per viewer per day keeps "Most Viewed" honest.
CREATE TABLE IF NOT EXISTS event_page_views (
  event_id text NOT NULL,
  viewer_hash text NOT NULL,
  day date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, viewer_hash, day)
);
CREATE INDEX IF NOT EXISTS idx_epv_event_day ON event_page_views (event_id, day);
