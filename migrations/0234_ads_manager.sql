-- Ads manager: every ad place is a row (no hardcoding), partners and creatives are admin-managed. Idempotent.

-- Site-wide switches, one row.
create table if not exists ad_global_settings (
  id int primary key default 1 check (id = 1),
  ads_enabled boolean not null default true,
  approval_ads_default boolean not null default true,
  updated_by text,
  updated_at timestamptz not null default now()
);
insert into ad_global_settings (id) values (1) on conflict (id) do nothing;

-- Every place an ad can appear on the site. 16 sections x 7 positions = 112 places. Off until an admin turns them on.
create table if not exists ad_slots (
  id text primary key,
  section text not null,
  position text not null,
  label text not null default '',
  enabled boolean not null default false,
  height_px int not null default 250 check (height_px between 40 and 1200),
  sort_order int not null default 100,
  updated_at timestamptz not null default now()
);
insert into ad_slots (id, section, position, label, enabled, height_px, sort_order)
select s.section || '.' || p.pos,
       s.section,
       p.pos,
       initcap(replace(s.section, '_', ' ')) || ' · ' || initcap(replace(p.pos, '_', ' ')),
       false,
       p.h,
       s.ord * 10 + p.ord
from (values
  ('home', 1), ('article', 2), ('jobs', 3), ('community', 4), ('hope', 5), ('entertainment', 6),
  ('events', 7), ('polls', 8), ('services', 9), ('courses', 10), ('directory', 11), ('open_feed', 12),
  ('live', 13), ('creator_studio', 14), ('desk_approval', 15), ('footer', 16)
) as s(section, ord)
cross join (values
  ('top', 1, 250), ('between_1', 2, 250), ('between_2', 3, 250), ('between_3', 4, 250),
  ('between_4', 5, 250), ('middle', 6, 250), ('bottom', 7, 250)
) as p(pos, ord, h)
on conflict (id) do nothing;
create index if not exists ad_slots_section_idx on ad_slots (section, sort_order);

-- Partners (the existing partner table). 33 networks; each can be enabled and given code by admin.
insert into ad_partners (id, name, provider, enabled, notes, sort_order) values
  ('adsense', 'Google AdSense', 'adsense', false, 'Paste the ad unit code from AdSense.', 10),
  ('admanager', 'Google Ad Manager', 'custom', false, 'Paste the tag code from Google Ad Manager.', 11),
  ('adsterra', 'Adsterra', 'adsterra', false, 'Banner, native or smartlink code.', 20),
  ('propeller', 'PropellerAds', 'propeller', false, 'Banner or native tags.', 30),
  ('medianet', 'Media.net', 'medianet', false, 'Paste the media.net unit code.', 40),
  ('hilltop', 'Hilltop', 'hilltop', false, 'Paste the unit code.', 50),
  ('taboola', 'Taboola', 'custom', false, 'Paste the Taboola widget code.', 60),
  ('outbrain', 'Outbrain', 'custom', false, 'Paste the Outbrain widget code.', 70),
  ('mgid', 'MGID', 'custom', false, 'Paste the MGID widget code.', 80),
  ('revcontent', 'Revcontent', 'custom', false, 'Paste the widget code.', 90),
  ('contentad', 'Content.ad', 'custom', false, 'Paste the unit code.', 100),
  ('ezoic', 'Ezoic', 'custom', false, 'Paste the placeholder code.', 110),
  ('mediavine', 'Mediavine', 'custom', false, 'Paste the unit code.', 120),
  ('raptive', 'Raptive', 'custom', false, 'Paste the unit code.', 130),
  ('monumetric', 'Monumetric', 'custom', false, 'Paste the unit code.', 140),
  ('admaven', 'AdMaven', 'custom', false, 'Paste the tag code.', 150),
  ('infolinks', 'Infolinks', 'custom', false, 'Paste the tag code.', 160),
  ('bidvertiser', 'Bidvertiser', 'custom', false, 'Paste the tag code.', 170),
  ('adcash', 'Adcash', 'custom', false, 'Paste the tag code.', 180),
  ('exoclick', 'ExoClick', 'custom', false, 'Paste the tag code.', 190),
  ('clickadu', 'Clickadu', 'custom', false, 'Paste the tag code.', 200),
  ('popads', 'PopAds', 'custom', false, 'Paste the tag code.', 210),
  ('yahoo_gemini', 'Yahoo Gemini', 'custom', false, 'Paste the tag code.', 220),
  ('amazon_aps', 'Amazon Publisher Services', 'custom', false, 'Paste the tag code.', 230),
  ('indexexchange', 'Index Exchange', 'custom', false, 'Paste the tag code.', 240),
  ('magnite', 'Magnite', 'custom', false, 'Paste the tag code.', 250),
  ('pubmatic', 'PubMatic', 'custom', false, 'Paste the tag code.', 260),
  ('sovrn', 'Sovrn', 'custom', false, 'Paste the tag code.', 270),
  ('teads', 'Teads', 'custom', false, 'Paste the tag code.', 280),
  ('triplelift', 'TripleLift', 'custom', false, 'Paste the tag code.', 290),
  ('sharethrough', 'Sharethrough', 'custom', false, 'Paste the tag code.', 300),
  ('snap_audience', 'Snap Audience Network', 'custom', false, 'Paste the tag code.', 310),
  ('meta_audience', 'Meta Audience Network', 'meta', false, 'Paste the placement code.', 320),
  ('house', 'House ads (your own)', 'house', true, 'Your own promotions.', 900),
  ('custom', 'Other partner', 'custom', false, 'Paste any partner code.', 999)
on conflict (id) do nothing;

-- Each place can hold code from any enabled partner. Several creatives per place rotate by weight.
create table if not exists ad_creatives (
  id text primary key,
  slot_id text not null references ad_slots (id) on delete cascade,
  partner_id text not null references ad_partners (id) on delete cascade,
  enabled boolean not null default false,
  html text not null default '',
  weight int not null default 1 check (weight between 1 and 100),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ad_creatives_slot_idx on ad_creatives (slot_id, enabled);

-- Per-creator and per-content switches.
alter table profiles add column if not exists ads_allowed boolean not null default true;
alter table social_posts add column if not exists ads_enabled boolean not null default true;
alter table hope_stories add column if not exists ads_enabled boolean not null default true;
