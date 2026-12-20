-- Additive support for rediscovery labeling & action honesty
ALTER TABLE content_revival_campaigns ADD COLUMN IF NOT EXISTS classification text;
ALTER TABLE content_revival_campaigns ADD COLUMN IF NOT EXISTS editorial_label text;
ALTER TABLE content_revival_campaigns ADD COLUMN IF NOT EXISTS confidence text;
CREATE INDEX IF NOT EXISTS idx_crc_active_priority ON content_revival_campaigns (status, priority_score DESC);
CREATE INDEX IF NOT EXISTS idx_crl_channel_recent ON content_rediscovery_log (channel, shown_at DESC);
