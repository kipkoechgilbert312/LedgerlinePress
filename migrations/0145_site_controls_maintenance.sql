-- Site-wide controls: registration lock, dashboard disables, scheduled maintenance

alter table site_settings add column if not exists registration_disabled boolean not null default false;
alter table site_settings add column if not exists all_dashboards_disabled boolean not null default false;
alter table site_settings add column if not exists disabled_dashboards text not null default '[]'; -- JSON string array of keys
alter table site_settings add column if not exists maintenance_starts_at timestamptz;
alter table site_settings add column if not exists maintenance_ends_at timestamptz;
alter table site_settings add column if not exists maintenance_notify_sent boolean not null default false;
alter table site_settings add column if not exists maintenance_notify_message text not null default '';

-- Known dashboard keys (user-facing dashboards, not staff desk)
-- heartbridge, reporters, classifieds, sokohub, jobs, courses, open_feed, community, earn, services, account
