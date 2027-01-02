-- One newsletter_sponsorships table. Two earlier migrations defined it with different columns;
-- this adds the columns the sponsor order and the ad system use, and drops the old required name.
alter table newsletter_sponsorships add column if not exists user_id text not null default '';
alter table newsletter_sponsorships add column if not exists brand_name text not null default '';
alter table newsletter_sponsorships add column if not exists blurb text not null default '';
alter table newsletter_sponsorships add column if not exists logo_url text not null default '';
alter table newsletter_sponsorships add column if not exists amount_cents int not null default 0;
alter table newsletter_sponsorships add column if not exists payment_ref text not null default '';
alter table newsletter_sponsorships add column if not exists issue_id text not null default '';
alter table newsletter_sponsorships add column if not exists ad_campaign_id text not null default '';
alter table newsletter_sponsorships add column if not exists clicks int not null default 0;
alter table newsletter_sponsorships alter column sponsor_name set default '';
alter table newsletter_sponsorships alter column sponsor_name drop not null;

-- Featured business gets its own homepage strip, separate from the homepage banner.
update ad_placements set placement_keys = '["directory","home_featured"]' where id = 'pl_featured_business';
update ad_placements set placement_keys = '["home"]' where id = 'pl_homepage';
