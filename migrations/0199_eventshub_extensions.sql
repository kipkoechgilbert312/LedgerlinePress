-- Additive EventsHub fields (idempotent)
ALTER TABLE events ADD COLUMN IF NOT EXISTS category text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS organizer_name text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS organizer_contact text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;
ALTER TABLE events ADD COLUMN IF NOT EXISTS is_sponsored boolean DEFAULT false;
ALTER TABLE events ADD COLUMN IF NOT EXISTS is_free boolean DEFAULT true;
ALTER TABLE events ADD COLUMN IF NOT EXISTS price_cents int DEFAULT 0;
ALTER TABLE events ADD COLUMN IF NOT EXISTS currency text DEFAULT 'KES';
ALTER TABLE events ADD COLUMN IF NOT EXISTS capacity int;
ALTER TABLE events ADD COLUMN IF NOT EXISTS registration_count int DEFAULT 0;
ALTER TABLE events ADD COLUMN IF NOT EXISTS online_url text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS registration_deadline timestamptz;
ALTER TABLE events ADD COLUMN IF NOT EXISTS city text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS rejection_note text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS ticket_types_json jsonb DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS event_registrations (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  user_id text,
  attendee_name text NOT NULL DEFAULT '',
  attendee_email text NOT NULL DEFAULT '',
  attendee_phone text DEFAULT '',
  tickets int NOT NULL DEFAULT 1,
  amount_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'registered',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_event_reg_event ON event_registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_events_status_starts ON events(status, starts_at);
CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
