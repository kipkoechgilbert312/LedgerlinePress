alter table house_ads add column if not exists max_impressions int not null default 0; -- 0 = no limit
