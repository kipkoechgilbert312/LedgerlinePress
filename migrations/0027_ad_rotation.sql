-- Auto-rotate ads across networks / creative units

alter table site_settings add column if not exists ad_rotation_enabled boolean not null default true;
alter table site_settings add column if not exists ad_rotation_interval_sec int not null default 30;
alter table site_settings add column if not exists ad_rotation_mode text not null default 'round_robin';
  -- round_robin | random
alter table site_settings add column if not exists ad_rotation_pool text not null default '{}';
/*
  Optional explicit pools per placement:
  {
    "story": ["adsterra-health", "adsense-default", "adsterra-tech"],
    "jobs": ["adsterra-jobs", "jobs-house"],
    "home": ["adsense-default"]
  }
  When empty, rotation uses all enabled networks that have that placement filled.
*/
