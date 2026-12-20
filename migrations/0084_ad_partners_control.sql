-- Admin: enable ads + multiple ad partners (AdSense, Adsterra, Propeller, Meta, Media.net, house, custom)

alter table site_settings add column if not exists ad_networks_json text not null default '[]';
alter table site_settings add column if not exists ads_enabled boolean not null default false;

-- Per-placement partner assignment (extend existing)
alter table site_settings add column if not exists ad_placement_home_network text not null default '';
alter table site_settings add column if not exists ad_placement_story_network text not null default '';
alter table site_settings add column if not exists ad_placement_rail_network text not null default '';
alter table site_settings add column if not exists ad_placement_jobs_network text not null default '';
alter table site_settings add column if not exists ad_placement_footer_network text not null default '';
alter table site_settings add column if not exists ad_placement_community_network text not null default '';
alter table site_settings add column if not exists ad_placement_community_left_network text not null default '';
alter table site_settings add column if not exists ad_placement_community_right_network text not null default '';
alter table site_settings add column if not exists ad_placement_open_feed_network text not null default '';
alter table site_settings add column if not exists ad_placement_live_network text not null default '';

-- Optional partner priority / rotation
alter table site_settings add column if not exists ad_partner_rotation_enabled boolean not null default false;
alter table site_settings add column if not exists ad_partner_rotation_json text not null default '{}';

-- Catalog of known partners (admin can enable without full JSON edit)
create table if not exists ad_partners (
  id text primary key,
  name text not null,
  provider text not null, -- adsense | adsterra | propeller | meta | medianet | hilltop | house | custom
  enabled boolean not null default false,
  header_script text not null default '',
  default_html text not null default '',
  adsense_client text not null default '',
  notes text not null default '',
  sort_order int not null default 100,
  updated_at timestamptz not null default now()
);

insert into ad_partners (id, name, provider, enabled, notes, sort_order) values
  ('adsense', 'Google AdSense', 'adsense', false, 'ca-pub-… client + slot IDs per placement', 10),
  ('adsterra', 'Adsterra', 'adsterra', false, 'Paste Smartlink / Native / Banner JS in header or placement HTML', 20),
  ('propeller', 'PropellerAds', 'propeller', false, 'OnClick / Interstitial / Push tags as HTML', 30),
  ('meta', 'Meta Audience Network', 'meta', false, 'Meta / Facebook ad tags', 40),
  ('medianet', 'Media.net', 'medianet', false, 'Contextual ads script', 50),
  ('hilltop', 'HilltopAds', 'hilltop', false, 'Popunder / banner tags', 60),
  ('house', 'House ads', 'house', true, 'Internal promos (no third-party script)', 90),
  ('custom', 'Custom / other', 'custom', false, 'Any partner: full HTML or script', 100)
on conflict (id) do nothing;
