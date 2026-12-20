-- Article qualifying window for reader rewards. Additive and idempotent.
-- Default is lifetime (enabled), so no existing article stops earning on deploy.
alter table site_settings add column if not exists evergreen_qualifying_enabled boolean not null default true;
alter table site_settings add column if not exists qualifying_window_days int not null default 30;
