-- Additive support for rediscovery labeling & action honesty.
-- Indexes use columns the application actually writes (see content-intelligence.server.ts).
ALTER TABLE content_revival_campaigns ADD COLUMN IF NOT EXISTS classification text;
ALTER TABLE content_revival_campaigns ADD COLUMN IF NOT EXISTS editorial_label text;
ALTER TABLE content_revival_campaigns ADD COLUMN IF NOT EXISTS confidence text;
CREATE INDEX IF NOT EXISTS idx_crc_status_updated ON content_revival_campaigns (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_crl_placement_recent ON content_rediscovery_log (placement, created_at DESC);
