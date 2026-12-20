-- Varient complete parity: quizzes, events, galleries, audio, widgets,
-- bulk import, AI keys, Google News, pay-per-post, badges, email blacklist,
-- author applications, navigation items, multilingual strings.

-- ── Quizzes (trivia + personality) ─────────────────────────────────
create table if not exists quizzes (
  id text primary key,
  title text not null,
  slug text not null unique,
  description text not null default '',
  quiz_type text not null default 'trivia' check (quiz_type in ('trivia','personality')),
  questions_json jsonb not null default '[]',
  -- trivia: [{id,text,options:[{id,label,correct}],explanation}]
  -- personality: [{id,text,options:[{id,label,scores:{trait:n}}]}]
  results_json jsonb not null default '[]',
  -- personality results: [{id,title,description,minScore,maxScore,trait}]
  cover_image text not null default '',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  author_id text,
  views int not null default 0,
  plays int not null default 0,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists quizzes_status_idx on quizzes (status, published_at desc);

create table if not exists quiz_attempts (
  id text primary key,
  quiz_id text not null references quizzes(id) on delete cascade,
  voter_key text not null,
  answers_json jsonb not null default '{}',
  score int not null default 0,
  result_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists quiz_attempts_quiz_idx on quiz_attempts (quiz_id);

-- ── Events ─────────────────────────────────────────────────────────
create table if not exists events (
  id text primary key,
  title text not null,
  slug text not null unique,
  description text not null default '',
  body text not null default '',
  cover_image text not null default '',
  location_name text not null default '',
  location_address text not null default '',
  latitude double precision,
  longitude double precision,
  starts_at timestamptz not null,
  ends_at timestamptz,
  registration_url text not null default '',
  registration_label text not null default 'Register',
  is_online boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','cancelled','archived')),
  author_id text,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists events_starts_idx on events (status, starts_at);

-- ── Galleries / albums ─────────────────────────────────────────────
create table if not exists galleries (
  id text primary key,
  title text not null,
  slug text not null unique,
  description text not null default '',
  cover_image text not null default '',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  author_id text,
  created_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists gallery_items (
  id text primary key,
  gallery_id text not null references galleries(id) on delete cascade,
  image_url text not null,
  caption text not null default '',
  alt_text text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists gallery_items_gallery_idx on gallery_items (gallery_id, sort_order);

-- ── Audio posts metadata (articles can also use audio_json) ────────
alter table articles add column if not exists post_format text not null default 'article';
  -- article | recipe | event | gallery | quiz | audio | video
alter table articles add column if not exists audio_json jsonb not null default '{}';
  -- {url, title, durationSec, transcript, coverImage}
alter table articles add column if not exists event_id text;
alter table articles add column if not exists gallery_id text;
alter table articles add column if not exists quiz_id text;
alter table articles add column if not exists pay_per_post boolean not null default false;
alter table articles add column if not exists pay_per_post_price numeric(12,2) not null default 0;
alter table articles add column if not exists pay_per_post_currency text not null default 'KES';

-- ── Sidebar / custom widgets ───────────────────────────────────────
create table if not exists site_widgets (
  id text primary key,
  title text not null default '',
  widget_type text not null default 'html'
    check (widget_type in ('html','poll','popular','newsletter','custom','breaking')),
  html_content text not null default '',
  config_json jsonb not null default '{}',
  placement text not null default 'sidebar'
    check (placement in ('sidebar','home_top','home_bottom','story_bottom','footer')),
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists site_widgets_place_idx on site_widgets (placement, active, sort_order);

-- ── Navigation builder ─────────────────────────────────────────────
create table if not exists nav_items (
  id text primary key,
  label text not null,
  href text not null default '',
  parent_id text,
  sort_order int not null default 0,
  open_new_tab boolean not null default false,
  is_mega boolean not null default false,
  mega_html text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists nav_items_parent_idx on nav_items (parent_id, sort_order);

-- ── Visual badges ──────────────────────────────────────────────────
create table if not exists badges (
  id text primary key,
  name text not null,
  description text not null default '',
  icon text not null default '★',
  color text not null default '#8B0000',
  role_match text not null default '', -- empty = manual; or role name
  plan_match text not null default '', -- membership plan id/name
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists user_badges (
  user_id text not null,
  badge_id text not null references badges(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- ── Email blacklist ────────────────────────────────────────────────
create table if not exists email_blacklist (
  id text primary key,
  email_or_domain text not null unique,
  reason text not null default '',
  created_by text,
  created_at timestamptz not null default now()
);

-- ── Become an author applications ──────────────────────────────────
create table if not exists author_applications (
  id text primary key,
  user_id text not null,
  display_name text not null default '',
  bio text not null default '',
  samples_url text not null default '',
  topics text not null default '',
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','soft_rejected')),
  admin_note text not null default '',
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists author_applications_status_idx on author_applications (status, created_at desc);

-- ── Pay-per-post purchases ─────────────────────────────────────────
create table if not exists post_purchases (
  id text primary key,
  article_id text not null,
  user_id text not null,
  amount numeric(12,2) not null,
  currency text not null default 'KES',
  provider text not null default 'manual',
  provider_ref text not null default '',
  status text not null default 'completed' check (status in ('pending','completed','refunded')),
  created_at timestamptz not null default now(),
  unique (article_id, user_id)
);
create index if not exists post_purchases_user_idx on post_purchases (user_id);

-- ── Multilingual strings (simple i18n bag) ─────────────────────────
create table if not exists i18n_strings (
  id text primary key,
  locale text not null default 'en',
  key text not null,
  value text not null default '',
  unique (locale, key)
);
create index if not exists i18n_locale_idx on i18n_strings (locale);

-- ── Bulk import jobs log ───────────────────────────────────────────
create table if not exists bulk_import_jobs (
  id text primary key,
  filename text not null default '',
  total_rows int not null default 0,
  success_count int not null default 0,
  error_count int not null default 0,
  errors_json jsonb not null default '[]',
  created_by text,
  created_at timestamptz not null default now()
);

-- ── Site settings parity flags / AI / Google News ──────────────────
alter table site_settings add column if not exists quizzes_enabled boolean not null default true;
alter table site_settings add column if not exists events_enabled boolean not null default true;
alter table site_settings add column if not exists galleries_enabled boolean not null default true;
alter table site_settings add column if not exists audio_posts_enabled boolean not null default true;
alter table site_settings add column if not exists widgets_enabled boolean not null default true;
alter table site_settings add column if not exists pay_per_post_enabled boolean not null default true;
alter table site_settings add column if not exists author_apply_enabled boolean not null default true;
alter table site_settings add column if not exists google_news_enabled boolean not null default true;
alter table site_settings add column if not exists ai_openai_key text not null default '';
alter table site_settings add column if not exists ai_gemini_key text not null default '';
alter table site_settings add column if not exists ai_provider text not null default 'openai'; -- openai | gemini | none
alter table site_settings add column if not exists ai_model text not null default 'gpt-4o-mini';
alter table site_settings add column if not exists default_locale text not null default 'en';
alter table site_settings add column if not exists enabled_locales text not null default '["en"]';
alter table site_settings add column if not exists rtl_locales text not null default '[]';
