alter table service_orders add column if not exists delivered_at timestamptz;
alter table service_orders add column if not exists downloaded_at timestamptz;
alter table service_orders add column if not exists download_count int not null default 0;
