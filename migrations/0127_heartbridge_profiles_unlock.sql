-- HeartBridge: dating-style profiles, contact unlock, interests, featured stories

alter table site_settings add column if not exists heartbridge_contact_unlock_cents int not null default 10000; -- 100 KES
alter table site_settings add column if not exists heartbridge_bundle_5_cents int not null default 40000;
alter table site_settings add column if not exists heartbridge_bundle_10_cents int not null default 70000;
alter table site_settings add column if not exists heartbridge_min_age int not null default 18;
alter table site_settings add column if not exists heartbridge_tagline text not null default 'Where Hearts Connect and Stories Bring People Together.';

-- Dating / matchmaking profile (extends profiles)
alter table profiles add column if not exists hb_display_age int;
alter table profiles add column if not exists hb_gender text not null default ''; -- woman | man | other
alter table profiles add column if not exists hb_seeking text not null default ''; -- woman | man | any
alter table profiles add column if not exists hb_country text not null default 'Kenya';
alter table profiles add column if not exists hb_county text not null default '';
alter table profiles add column if not exists hb_town text not null default '';
alter table profiles add column if not exists hb_education text not null default '';
alter table profiles add column if not exists hb_occupation text not null default '';
alter table profiles add column if not exists hb_bio text not null default '';
alter table profiles add column if not exists hb_looking_for text not null default '';
alter table profiles add column if not exists hb_intention text not null default ''; -- serious | marriage | friendship
alter table profiles add column if not exists hb_tags text not null default ''; -- comma tags
alter table profiles add column if not exists hb_phone_private text not null default '';
alter table profiles add column if not exists hb_email_private text not null default '';
alter table profiles add column if not exists hb_share_phone boolean not null default false;
alter table profiles add column if not exists hb_share_email boolean not null default false;
alter table profiles add column if not exists hb_profile_public boolean not null default false;
alter table profiles add column if not exists hb_profile_approved boolean not null default false;
alter table profiles add column if not exists hb_photo_approved boolean not null default false;
alter table profiles add column if not exists hb_dob date;
alter table profiles add column if not exists hb_featured boolean not null default false;

create table if not exists heartbridge_profile_likes (
  from_user_id text not null,
  to_user_id text not null,
  created_at timestamptz not null default now(),
  primary key (from_user_id, to_user_id)
);

create table if not exists heartbridge_contact_unlocks (
  id text primary key,
  buyer_id text not null,
  profile_user_id text not null,
  amount_cents int not null,
  method text not null default '',
  status text not null default 'paid', -- pending | paid | refunded
  created_at timestamptz not null default now(),
  unique (buyer_id, profile_user_id)
);
create index if not exists hb_unlock_buyer_idx on heartbridge_contact_unlocks (buyer_id, created_at desc);

create table if not exists heartbridge_comment_reactions (
  comment_id text not null,
  user_id text not null,
  reaction text not null default 'like', -- like | heart | support
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id, reaction)
);

-- Featured flag on stories
alter table heartbridge_requests add column if not exists is_featured boolean not null default false;
