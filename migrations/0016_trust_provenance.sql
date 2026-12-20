-- Trust, provenance, complaints

alter table articles add column if not exists ai_assisted boolean not null default false;
alter table articles add column if not exists is_opinion boolean not null default false;
alter table articles add column if not exists disclosure text not null default '';
alter table articles add column if not exists sources_note text not null default '';
alter table articles add column if not exists corrected_at timestamptz;

-- Reader reports of inaccuracy / copyright
create table if not exists content_reports (
  id text primary key,
  article_id text,
  kind text not null default 'inaccuracy' check (kind in (
    'inaccuracy', 'plagiarism', 'copyright', 'harassment', 'spam', 'other'
  )),
  reporter_email text not null default '',
  reporter_name text not null default '',
  detail text not null default '',
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists content_reports_status_idx on content_reports (status, created_at desc);

-- Extra policy pages (stored in site_settings for admin editability)
alter table site_settings add column if not exists ethics_text text not null default '';
alter table site_settings add column if not exists copyright_text text not null default '';
alter table site_settings add column if not exists media_kit_text text not null default '';
