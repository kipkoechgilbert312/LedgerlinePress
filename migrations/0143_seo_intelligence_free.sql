-- SEO Intelligence (free tier): GSC cache, PSI results, audits, recommendations
-- Fixed: unique index uses expressions (PostgreSQL does not allow COALESCE in table UNIQUE)

create table if not exists seo_intelligence_settings (
  id int primary key default 1 check (id = 1),
  gsc_service_account_json text not null default '',
  gsc_site_url text not null default '',
  gsc_service_account_email text not null default '',
  psi_api_key text not null default '',
  site_origin text not null default '',
  last_gsc_sync_at timestamptz,
  last_audit_at timestamptz,
  updated_at timestamptz not null default now()
);
insert into seo_intelligence_settings (id) values (1) on conflict (id) do nothing;

create table if not exists seo_gsc_rows (
  id text primary key,
  site_url text not null default '',
  date date not null,
  query text,
  page text,
  country text,
  device text,
  row_type text not null default 'query', -- query | page | date
  clicks numeric not null default 0,
  impressions numeric not null default 0,
  ctr numeric not null default 0,
  position numeric not null default 0,
  fetched_at timestamptz not null default now()
);

drop index if exists idx_seo_gsc_rows_unique;
create unique index if not exists idx_seo_gsc_rows_unique
  on seo_gsc_rows (
    site_url,
    date,
    coalesce(query, ''),
    coalesce(page, ''),
    coalesce(country, ''),
    coalesce(device, ''),
    row_type
  );
create index if not exists idx_seo_gsc_date on seo_gsc_rows (date desc);
create index if not exists idx_seo_gsc_query on seo_gsc_rows (query) where query is not null;
create index if not exists idx_seo_gsc_page on seo_gsc_rows (page) where page is not null;

create table if not exists seo_psi_results (
  id text primary key,
  url text not null,
  strategy text not null default 'mobile', -- mobile | desktop
  performance_score numeric,
  seo_score numeric,
  accessibility_score numeric,
  best_practices_score numeric,
  lcp_ms numeric,
  cls numeric,
  inp_ms numeric,
  raw_json text not null default '',
  fetched_at timestamptz not null default now()
);
create index if not exists idx_seo_psi_url on seo_psi_results (url, strategy, fetched_at desc);

create table if not exists seo_audit_runs (
  id text primary key,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  pages_checked int not null default 0,
  issues_found int not null default 0,
  status text not null default 'running',
  note text not null default ''
);

create table if not exists seo_audit_issues (
  id text primary key,
  run_id text not null references seo_audit_runs(id) on delete cascade,
  url text not null default '',
  issue_type text not null default '', -- missing_title | missing_description | missing_h1 | noindex | http_error
  severity text not null default 'warn', -- info | warn | error
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_seo_audit_issues_run on seo_audit_issues (run_id);

create table if not exists seo_content_recommendations (
  id text primary key,
  query text not null default '',
  page text not null default '',
  opportunity_score numeric not null default 0,
  reason text not null default '',
  status text not null default 'open', -- open | done | dismissed
  clicks numeric not null default 0,
  impressions numeric not null default 0,
  ctr numeric not null default 0,
  position numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_seo_recs_status on seo_content_recommendations (status, opportunity_score desc);
