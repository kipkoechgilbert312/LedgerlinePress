-- Community Reporter Network + page managers + service access control

alter table site_settings add column if not exists require_registration_for_services boolean not null default true;
alter table site_settings add column if not exists community_reporters_enabled boolean not null default true;
alter table site_settings add column if not exists community_reporters_moderation text not null default 'review'; -- open | review
alter table site_settings add column if not exists community_reporters_rewards_enabled boolean not null default true;
alter table site_settings add column if not exists ads_enabled_sitewide boolean not null default true;

-- Contributor profile flags
alter table profiles add column if not exists community_reporter boolean not null default false;
alter table profiles add column if not exists community_reporter_approved boolean not null default false;
alter table profiles add column if not exists community_reporter_at timestamptz;

create table if not exists community_reporter_submissions (
  id text primary key,
  user_id text not null,
  title text not null default '',
  body text not null default '',
  category text not null default 'local', -- local | photo | video | update | investigation
  location_name text not null default '',
  media_urls text not null default '', -- JSON array of urls
  consent_given boolean not null default false,
  consent_note text not null default '',
  status text not null default 'pending', -- pending | approved | rejected | published
  admin_note text not null default '',
  is_sponsored boolean not null default false,
  reward_cents int not null default 0,
  reward_status text not null default 'none', -- none | pending | paid
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cr_sub_status_idx on community_reporter_submissions (status, created_at desc);
create index if not exists cr_sub_user_idx on community_reporter_submissions (user_id, created_at desc);

-- Admin can assign managers to sections/pages as traffic grows
create table if not exists page_managers (
  id text primary key,
  page_key text not null, -- e.g. heartbridge, sokohub, careerbridge, community_reporters, jobs, ...
  user_id text not null,
  role text not null default 'manager', -- manager | editor | moderator
  can_moderate boolean not null default true,
  can_publish boolean not null default true,
  can_manage_ads boolean not null default false,
  assigned_by text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (page_key, user_id)
);
create index if not exists page_managers_user_idx on page_managers (user_id, active);
create index if not exists page_managers_page_idx on page_managers (page_key, active);
