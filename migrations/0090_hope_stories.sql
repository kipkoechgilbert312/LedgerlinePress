-- Hope Stories: real assistance / survival stories, help requests, monetization, verification

-- Feature settings
alter table site_settings add column if not exists hope_enabled boolean not null default true;
alter table site_settings add column if not exists hope_premium_required boolean not null default false;
alter table site_settings add column if not exists hope_dashboard_premium boolean not null default false;
alter table site_settings add column if not exists hope_posting_requires_verified boolean not null default true;
alter table site_settings add column if not exists hope_earnings_enabled boolean not null default true;
alter table site_settings add column if not exists hope_help_requests_enabled boolean not null default true;
alter table site_settings add column if not exists hope_moderation_mode text not null default 'review'; -- open | review
alter table site_settings add column if not exists hope_page_title text not null default 'Hope Stories';
alter table site_settings add column if not exists hope_page_subtitle text not null default 'Real stories of help, survival, and solidarity.';
alter table site_settings add column if not exists hope_terms_md text not null default '';

-- Verification for hope posters
alter table profiles add column if not exists hope_verified boolean not null default false;
alter table profiles add column if not exists hope_verified_at timestamptz;
alter table profiles add column if not exists hope_banned boolean not null default false;
alter table profiles add column if not exists hope_ban_reason text not null default '';
alter table profiles add column if not exists hope_earnings_allowed boolean not null default false;

create table if not exists hope_verification_requests (
  id text primary key,
  user_id text not null,
  full_name text not null default '',
  id_document_url text not null default '',
  proof_note text not null default '',
  status text not null default 'pending', -- pending | approved | rejected
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text not null default ''
);
create index if not exists hope_verification_user_idx on hope_verification_requests (user_id, created_at desc);

create table if not exists hope_stories (
  id text primary key,
  user_id text not null,
  title text not null default '',
  body text not null default '',
  category text not null default 'assistance', -- assistance | survival | medical | education | community | other
  status text not null default 'pending', -- pending | published | rejected | removed
  seeking_help boolean not null default false,
  help_goal_cents int not null default 0,
  help_received_cents int not null default 0,
  help_currency text not null default 'KES',
  payment_method text not null default '',
  payment_details text not null default '',
  location_name text not null default '',
  likes int not null default 0,
  comments int not null default 0,
  shares int not null default 0,
  views int not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists hope_stories_status_idx on hope_stories (status, published_at desc);
create index if not exists hope_stories_user_idx on hope_stories (user_id, created_at desc);
create index if not exists hope_stories_search_idx on hope_stories using gin (
  to_tsvector('english', coalesce(title,'') || ' ' || coalesce(body,'') || ' ' || coalesce(location_name,''))
);

create table if not exists hope_story_images (
  id text primary key,
  story_id text not null references hope_stories(id) on delete cascade,
  url text not null,
  sort_order int not null default 0,
  caption text not null default ''
);
create index if not exists hope_story_images_story_idx on hope_story_images (story_id, sort_order);

create table if not exists hope_likes (
  story_id text not null,
  user_id text not null,
  created_at timestamptz not null default now(),
  primary key (story_id, user_id)
);

create table if not exists hope_comments (
  id text primary key,
  story_id text not null references hope_stories(id) on delete cascade,
  user_id text not null,
  parent_id text not null default '', -- reply to comment
  body text not null,
  status text not null default 'visible', -- visible | hidden | removed
  created_at timestamptz not null default now()
);
create index if not exists hope_comments_story_idx on hope_comments (story_id, created_at);
create index if not exists hope_comments_parent_idx on hope_comments (parent_id);

create table if not exists hope_shares (
  id text primary key,
  story_id text not null,
  user_id text not null,
  created_at timestamptz not null default now()
);

create table if not exists hope_help_contributions (
  id text primary key,
  story_id text not null references hope_stories(id) on delete cascade,
  from_user_id text not null default '',
  amount_cents int not null,
  method text not null default '',
  status text not null default 'pledged', -- pledged | paid | cancelled
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists hope_reports (
  id text primary key,
  story_id text not null default '',
  comment_id text not null default '',
  reporter_id text not null,
  reason text not null default '',
  status text not null default 'open', -- open | reviewed | dismissed | actioned
  created_at timestamptz not null default now()
);

-- Default terms
update site_settings set hope_terms_md = coalesce(nullif(hope_terms_md, ''),
E'# Hope Stories — Terms of use\n\n1. **Truthfulness** — Post only real people, real events, and real photos you have permission to share.\n2. **No scams** — Fraud, fake medical claims, or misleading fundraising will result in permanent ban and possible legal referral.\n3. **Verification** — Posting and receiving help may require identity verification approved by moderators.\n4. **Consent** — You must have consent from people shown in photos and named in stories.\n5. **Help requests** — Payment details are between you and well-wishers; Ledgerline is not a bank or escrow unless stated.\n6. **Moderation** — We may remove content, suspend accounts, or withhold earnings for policy violations.\n7. **Earnings** — If monetization is enabled, platform fees and tax may apply as set by the administrator.\n8. **Privacy** — Do not post others'' private documents without consent.\n\nBy posting you agree to these terms and our general site policies.'
)
where id = 1;
