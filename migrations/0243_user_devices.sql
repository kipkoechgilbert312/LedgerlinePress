create table if not exists user_devices (user_id text not null, device text not null, seen_at timestamptz not null default now(), primary key (user_id, device));
create index if not exists user_devices_device_idx on user_devices (device);
