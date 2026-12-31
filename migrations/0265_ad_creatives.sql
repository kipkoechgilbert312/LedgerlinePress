create table if not exists ad_advertiser_creatives (
  user_id text not null,
  url text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, url)
);
insert into ad_advertiser_creatives (user_id, url)
  select distinct advertiser_user_id, image_url from house_ads where advertiser_user_id <> '' and image_url <> ''
  on conflict do nothing;
