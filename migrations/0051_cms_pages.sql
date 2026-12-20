-- Fully CMS-managed public pages + downloadable member guide (admin-editable, not hardcoded)
create table if not exists site_pages (
  slug text primary key,
  title text not null default '',
  summary text not null default '',
  body_md text not null default '',
  updated_at timestamptz not null default now()
);

alter table site_settings add column if not exists member_guide_url text not null default '';
alter table site_settings add column if not exists member_guide_label text not null default 'Download full website guide (PDF)';
alter table site_settings add column if not exists join_benefits_html text not null default '';
alter table site_settings add column if not exists savings_intro_md text not null default '';
