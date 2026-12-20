-- HeartBridge / Advice Corner — relationship advice, reconciliation requests, community guidance
-- Monetizable: free to seek advice, premium to post certain stories, teaser/paywall unlocks

-- Settings on site_settings
alter table site_settings add column if not exists heartbridge_enabled boolean not null default true;
alter table site_settings add column if not exists heartbridge_moderation_mode text not null default 'review'; -- open | review
alter table site_settings add column if not exists heartbridge_page_title text not null default 'Advice Corner';
alter table site_settings add column if not exists heartbridge_page_subtitle text not null default 'Share your story. Seek advice. Rebuild bonds.';
alter table site_settings add column if not exists heartbridge_premium_post_cents int not null default 0; -- fee to post premium / real-name stories
alter table site_settings add column if not exists heartbridge_unlock_cents int not null default 50; -- default unlock price (KES cents? use whole KES * 100)
alter table site_settings add column if not exists heartbridge_ads_enabled boolean not null default true;
alter table site_settings add column if not exists heartbridge_guest_advice boolean not null default true; -- guests can comment?
alter table site_settings add column if not exists heartbridge_guidelines_md text not null default '';
alter table site_settings add column if not exists heartbridge_about_md text not null default '';

-- Profile flags
alter table profiles add column if not exists heartbridge_banned boolean not null default false;
alter table profiles add column if not exists heartbridge_ban_reason text not null default '';

create table if not exists heartbridge_requests (
  id text primary key,
  user_id text not null,
  kind text not null default 'advice', -- advice | reconciliation | success
  title text not null default '',
  body text not null default '',           -- full body (or teaser + locked full)
  teaser text not null default '',         -- public teaser that creates suspense
  is_paywalled boolean not null default false,
  unlock_price_cents int not null default 0,
  category text not null default 'family', -- love | marriage | family | friendship | breakup | other
  seeking text not null default '',        -- e.g. "Family reconciliation"
  is_anonymous boolean not null default false,
  is_premium_post boolean not null default false, -- paid to post
  status text not null default 'pending',  -- pending | published | rejected | removed
  likes int not null default 0,
  comments_count int not null default 0,
  shares int not null default 0,
  views int not null default 0,
  image_url text not null default '',      -- optional authorised photo
  image_consent boolean not null default false,
  admin_note text not null default '',
  success_outcome text not null default '', -- for success stories
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hb_req_status_pub_idx on heartbridge_requests (status, published_at desc);
create index if not exists hb_req_kind_cat_idx on heartbridge_requests (kind, category);
create index if not exists hb_req_user_idx on heartbridge_requests (user_id, created_at desc);

create table if not exists heartbridge_comments (
  id text primary key,
  request_id text not null references heartbridge_requests(id) on delete cascade,
  user_id text not null,
  parent_id text not null default '',     -- empty = top-level; else reply to comment
  body text not null default '',
  likes int not null default 0,
  status text not null default 'published', -- published | hidden | pending
  created_at timestamptz not null default now()
);
create index if not exists hb_comments_req_idx on heartbridge_comments (request_id, created_at);
create index if not exists hb_comments_parent_idx on heartbridge_comments (parent_id);

create table if not exists heartbridge_reactions (
  id text primary key,
  request_id text not null,
  user_id text not null,
  reaction text not null default 'like', -- like | heart | support | insight
  created_at timestamptz not null default now(),
  unique (request_id, user_id, reaction)
);
create index if not exists hb_react_req_idx on heartbridge_reactions (request_id);

create table if not exists heartbridge_likes (
  request_id text not null,
  user_id text not null,
  created_at timestamptz not null default now(),
  primary key (request_id, user_id)
);

create table if not exists heartbridge_comment_likes (
  comment_id text not null,
  user_id text not null,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create table if not exists heartbridge_shares (
  id text primary key,
  request_id text not null,
  user_id text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists heartbridge_unlocks (
  id text primary key,
  request_id text not null,
  user_id text not null,
  amount_cents int not null default 0,
  method text not null default '',
  status text not null default 'paid', -- paid | refunded
  created_at timestamptz not null default now(),
  unique (request_id, user_id)
);
create index if not exists hb_unlock_user_idx on heartbridge_unlocks (user_id, created_at desc);

create table if not exists heartbridge_reports (
  id text primary key,
  request_id text not null default '',
  comment_id text not null default '',
  reporter_id text not null,
  reason text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- Optional payment log for premium posts
create table if not exists heartbridge_payments (
  id text primary key,
  user_id text not null,
  request_id text not null default '',
  purpose text not null default 'premium_post', -- premium_post | unlock
  amount_cents int not null,
  method text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
