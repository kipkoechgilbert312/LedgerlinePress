alter table site_settings add column if not exists advertiser_deposit_cents bigint not null default 0;
