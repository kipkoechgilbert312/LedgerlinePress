alter table house_ads add column if not exists target_device text not null default 'all';
alter table house_ads add column if not exists freq_cap int not null default 0;
alter table house_ads add column if not exists daily_cap int not null default 0;
create table if not exists ad_events (
  ad_id text not null, visitor text not null, kind text not null, day date not null,
  n int not null default 1,
  primary key (ad_id, visitor, kind, day)
);
create index if not exists ad_events_report on ad_events (ad_id, day);
