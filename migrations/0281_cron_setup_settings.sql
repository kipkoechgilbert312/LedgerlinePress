-- Cron setup managed from the admin desk: public site URL, and a rotatable secret stored only as a hash.
alter table cron_state add column if not exists public_url text not null default '';
alter table cron_state add column if not exists secret_hash text not null default '';
alter table cron_state add column if not exists secret_rotated_at timestamptz;
