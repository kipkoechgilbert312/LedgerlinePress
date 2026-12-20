-- Community feed ad monetization (in-feed + side rails, non-overlapping)
alter table site_settings add column if not exists social_ads_enabled boolean not null default false;
alter table site_settings add column if not exists social_ads_every_n_posts int not null default 4;
alter table site_settings add column if not exists social_ads_first_after int not null default 2;
alter table site_settings add column if not exists social_ads_max_per_page int not null default 4;
alter table site_settings add column if not exists social_ads_show_left_rail boolean not null default true;
alter table site_settings add column if not exists social_ads_show_right_rail boolean not null default true;
alter table site_settings add column if not exists social_ads_show_below_post boolean not null default true;
alter table site_settings add column if not exists social_ads_show_feed_top boolean not null default true;
alter table site_settings add column if not exists ad_placement_community_network text not null default '';
alter table site_settings add column if not exists ad_placement_community_left_network text not null default '';
alter table site_settings add column if not exists ad_placement_community_right_network text not null default '';
