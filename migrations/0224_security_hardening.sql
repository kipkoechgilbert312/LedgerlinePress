create table if not exists security_settings (
  id int primary key default 1 check (id = 1),
  auth_max int not null default 20,
  upload_max int not null default 30,
  comment_max int not null default 40,
  mpesa_callback_token text not null default ''
);
insert into security_settings (id) values (1) on conflict (id) do nothing;

-- Indexes are added only where the column exists, so older schemas do not fail.
do $$
declare t record;
begin
  for t in select table_name, column_name from information_schema.columns
    where table_schema = 'public'
      and (table_name, column_name) in (
        ('articles','author_id'), ('articles','published_at'), ('comments','article_id'),
        ('service_orders','payment_ref'), ('payment_claims','payment_ref'),
        ('employer_premium_orders','payment_ref'), ('sponsored_ads','payment_ref'),
        ('security_events','created_at'), ('rate_limit_buckets','window_start'))
  loop
    execute format('create index if not exists %I on %I (%I)',
      'idx_hard_' || t.table_name || '_' || t.column_name, t.table_name, t.column_name);
  end loop;
end $$;
