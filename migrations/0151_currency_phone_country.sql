-- Country/phone on profiles + FX manual rates + cache
alter table profiles add column if not exists country_code text default '';
alter table profiles add column if not exists country_name text default '';
alter table profiles add column if not exists phone text default '';
alter table site_settings add column if not exists fx_base_currency text default 'KES';
alter table site_settings add column if not exists fx_api_url text default 'https://open.er-api.com/v6/latest/KES';
alter table site_settings add column if not exists fx_manual_rates jsonb default '{}'::jsonb;
create table if not exists fx_rates_cache (
  id int primary key default 1,
  base text not null default 'KES',
  rates jsonb not null default '{}'::jsonb,
  fetched_at timestamptz
);
