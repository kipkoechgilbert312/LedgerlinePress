-- Plagiarism / uniqueness / AI / spelling gates for articles (admin-configured APIs)

alter table site_settings add column if not exists content_check_enabled boolean not null default true;
alter table site_settings add column if not exists content_auto_approve boolean not null default false;
alter table site_settings add column if not exists content_require_images boolean not null default true;
alter table site_settings add column if not exists content_min_images int not null default 1;
alter table site_settings add column if not exists content_max_plagiarism_pct int not null default 15;
alter table site_settings add column if not exists content_max_ai_pct int not null default 40;
alter table site_settings add column if not exists content_min_uniqueness_pct int not null default 85;
alter table site_settings add column if not exists content_spell_max_issues int not null default 5;
alter table site_settings add column if not exists content_provider text not null default 'none';
  -- none | copyscape | originality | copyleaks | gptzero | custom
alter table site_settings add column if not exists content_api_key text not null default '';
alter table site_settings add column if not exists content_api_secret text not null default '';
alter table site_settings add column if not exists content_api_username text not null default '';
alter table site_settings add column if not exists content_api_base_url text not null default '';
alter table site_settings add column if not exists content_api_extra_json text not null default '{}';
alter table site_settings add column if not exists content_check_on_submit boolean not null default true;

alter table articles add column if not exists content_check_status text not null default 'unchecked'
  check (content_check_status in ('unchecked', 'pending', 'passed', 'failed', 'skipped', 'error'));
alter table articles add column if not exists content_check_score jsonb not null default '{}';
alter table articles add column if not exists content_check_at timestamptz;
alter table articles add column if not exists content_image_count int not null default 0;
