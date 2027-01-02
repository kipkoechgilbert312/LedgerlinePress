alter table site_settings add column if not exists email_provider text not null default 'smtp';
create table if not exists email_log (id text primary key, to_address text not null, subject text not null, provider text not null, status text not null, error text not null default '', provider_id text not null default '', created_at timestamptz not null default now());
