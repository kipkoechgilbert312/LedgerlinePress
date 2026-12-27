create table if not exists franchise_rates (id int primary key, post int, view int, "like" int, comment int, share int, updated_at timestamptz not null default now());
