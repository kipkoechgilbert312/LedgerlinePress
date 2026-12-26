alter table security_settings add column if not exists paypal_webhook_id text not null default '';
alter table security_settings add column if not exists image_max_width int not null default 1600;
alter table security_settings add column if not exists image_quality int not null default 82;
