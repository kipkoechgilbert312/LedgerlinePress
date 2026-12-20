-- Multi-AI partners (Grok/xAI, OpenAI, Anthropic, custom) + role assignment + editorial reviews

create table if not exists ai_partners (
  id text primary key default gen_random_uuid()::text,
  key text not null unique, -- grok | openai | anthropic | custom_xxx
  label text not null,
  provider text not null default 'openai_compatible', -- xai | openai | anthropic | openai_compatible
  base_url text not null default '',
  model text not null default '',
  api_key_enc text not null default '', -- store key; prefer env override AI_KEY_<KEY>
  enabled boolean not null default false,
  priority int not null default 100,
  notes text not null default '',
  updated_at timestamptz not null default now()
);

insert into ai_partners (id, key, label, provider, base_url, model, enabled, priority) values
  ('aip-grok', 'grok', 'Grok (xAI)', 'xai', 'https://api.x.ai/v1', 'grok-2-latest', true, 10),
  ('aip-openai', 'openai', 'OpenAI', 'openai', 'https://api.openai.com/v1', 'gpt-4o-mini', false, 20),
  ('aip-anthropic', 'anthropic', 'Anthropic Claude', 'anthropic', 'https://api.anthropic.com/v1', 'claude-3-5-sonnet-latest', false, 30)
on conflict (key) do nothing;

-- Roles: editor, writer, verifier, classified_mod, support
create table if not exists ai_role_config (
  role_key text primary key,
  label text not null,
  enabled boolean not null default false,
  partner_id text not null default '', -- empty = highest priority enabled partner
  system_prompt text not null default '',
  extra_instructions text not null default '',
  auto_apply_decision boolean not null default false, -- if true, APPROVED can set article approved
  updated_at timestamptz not null default now()
);

insert into ai_role_config (role_key, label, enabled, auto_apply_decision) values
  ('editor', 'Article editor & approval assistant', true, false),
  ('writer', 'Article writer & image researcher', false, false),
  ('verifier', 'General site verification assistant', false, false),
  ('classified_mod', 'Classifieds policy assistant', false, false),
  ('support', 'Support reply assistant', false, false)
on conflict (role_key) do nothing;

create table if not exists ai_editorial_reviews (
  id text primary key default gen_random_uuid()::text,
  article_id text not null,
  partner_key text not null default '',
  role_key text not null default 'editor',
  decision text not null default '', -- APPROVED | APPROVED_WITH_MINOR_EDITS | REVISE_AND_RESUBMIT | MAJOR_REVISIONS | REJECTED | ERROR
  overall_quality text not null default '',
  report_md text not null default '',
  author_message text not null default '',
  raw_json text not null default '',
  visible_to_author boolean not null default true, -- author sees feedback as "Editorial review" not AI
  created_at timestamptz not null default now()
);
create index if not exists ai_ed_rev_article_idx on ai_editorial_reviews (article_id, created_at desc);

alter table articles add column if not exists ai_review_status text not null default '';
alter table articles add column if not exists ai_review_decision text not null default '';
alter table articles add column if not exists ai_review_at timestamptz;

create table if not exists ai_write_jobs (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  topic text not null,
  category text not null default '',
  word_target int not null default 800,
  status text not null default 'pending', -- pending | done | failed
  result_json text not null default '',
  partner_key text not null default '',
  created_at timestamptz not null default now()
);
