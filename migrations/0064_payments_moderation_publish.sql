-- Global + per-user payment gates, content moderation, admin publish-as

alter table site_settings add column if not exists payments_enabled boolean not null default true;
alter table site_settings add column if not exists deposits_enabled boolean not null default true;
alter table site_settings add column if not exists withdrawals_enabled boolean not null default true;
alter table site_settings add column if not exists ugc_verification_enabled boolean not null default true;
alter table site_settings add column if not exists ugc_auto_approve boolean not null default false;
alter table site_settings add column if not exists default_publish_as text not null default 'ledgerlinepress'; -- ledgerlinepress | self | user:<id>

-- Per-person payment overrides
create table if not exists user_payment_gates (
  user_id text primary key,
  payments_enabled boolean, -- null = inherit global
  deposits_enabled boolean,
  withdrawals_enabled boolean,
  note text not null default '',
  updated_at timestamptz not null default now()
);

-- Content moderation policy (admin-editable)
create table if not exists content_moderation_rules (
  id text primary key default gen_random_uuid()::text,
  rule_key text not null unique,
  title text not null,
  description text not null default '',
  severity text not null default 'block', -- block | review | allow
  enabled boolean not null default true,
  examples text not null default '',
  sort_order int not null default 100
);

insert into content_moderation_rules (id, rule_key, title, description, severity, sort_order, examples) values
  ('cm_illegal', 'illegal', 'Illegal activity', 'No content promoting illegal activity.', 'block', 10, ''),
  ('cm_full_nude', 'full_nudity', 'Full nudity', 'Fully nude sexual content is not allowed.', 'block', 20, ''),
  ('cm_partial', 'partial_nudity', 'Partial / suggestive', 'Suggestive or partially clothed content may be allowed if enabled; still subject to review.', 'review', 30, 'beachwear, artistic partial'),
  ('cm_hate', 'hate', 'Hate and harassment', 'Hate speech and targeted harassment are not allowed.', 'block', 40, ''),
  ('cm_spam', 'spam', 'Spam and scams', 'Spam, phishing, and scam listings are not allowed.', 'block', 50, ''),
  ('cm_violence', 'extreme_violence', 'Extreme violence', 'Graphic extreme violence may be blocked or reviewed.', 'review', 60, '')
on conflict (rule_key) do nothing;

-- UGC verification queue (classifieds, posts, jobs from non-admin users)
create table if not exists content_verification_queue (
  id text primary key default gen_random_uuid()::text,
  content_type text not null, -- story | classified | job | social_post | directory | course
  content_id text not null,
  user_id text not null default '',
  title text not null default '',
  body_preview text not null default '',
  status text not null default 'pending', -- pending | approved | rejected | auto_approved
  flags text not null default '[]', -- JSON matched rule keys
  reviewer_id text not null default '',
  review_note text not null default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists content_verification_status_idx on content_verification_queue (status, created_at desc);

-- Optional blocked keyword list
create table if not exists content_blocked_terms (
  id text primary key default gen_random_uuid()::text,
  term text not null unique,
  severity text not null default 'block',
  enabled boolean not null default true
);
