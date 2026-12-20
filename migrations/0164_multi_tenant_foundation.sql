-- Multi-tenant foundation: shared DB + shared schema + tenant_id isolation
-- Platform owner = LedgerlinePress super admin. Each media org is a tenant.

create table if not exists tenants (
  id text primary key,
  slug text not null unique,
  name text not null,
  display_name text not null default '',
  status text not null default 'active'
    check (status in ('active', 'suspended', 'pending', 'deleted')),
  plan text not null default 'starter',
  -- Branding
  logo_url text not null default '',
  primary_color text not null default '',
  tagline text not null default '',
  -- Domains
  custom_domain text not null default '',
  subdomain text not null default '',
  -- Contact / billing
  contact_email text not null default '',
  billing_email text not null default '',
  country text not null default 'Kenya',
  timezone text not null default 'Africa/Nairobi',
  currency text not null default 'KES',
  -- Settings JSON (feature flags, limits)
  settings_json text not null default '{}',
  -- Ownership
  owner_user_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tenants_slug_idx on tenants (slug);
create index if not exists tenants_status_idx on tenants (status);
create index if not exists tenants_domain_idx on tenants (custom_domain) where custom_domain <> '';
create index if not exists tenants_subdomain_idx on tenants (subdomain) where subdomain <> '';

-- Membership: which users belong to which tenant, with which role
create table if not exists tenant_members (
  id text primary key,
  tenant_id text not null references tenants (id) on delete cascade,
  user_id text not null,
  role text not null default 'member'
    check (role in (
      'owner', 'admin', 'editor', 'author', 'reporter', 'employer',
      'subscriber', 'member', 'accountant', 'support'
    )),
  status text not null default 'active' check (status in ('active', 'invited', 'suspended', 'removed')),
  invited_email text not null default '',
  invited_by text not null default '',
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create index if not exists tenant_members_user_idx on tenant_members (user_id);
create index if not exists tenant_members_tenant_idx on tenant_members (tenant_id);

-- Default platform tenant (existing single-site data belongs here)
insert into tenants (
  id, slug, name, display_name, status, plan, subdomain, tagline, country, timezone, currency
) values (
  'tenant-ledgerline',
  'ledgerline',
  'LedgerlinePress',
  'LedgerlinePress',
  'active',
  'platform',
  'www',
  'News, jobs & local stories',
  'Kenya',
  'Africa/Nairobi',
  'KES'
) on conflict (id) do nothing;

insert into tenants (id, slug, name, display_name, status, plan, subdomain, tagline)
values
  ('tenant-demo-nairobi', 'nairobi-news', 'Nairobi News', 'Nairobi News', 'active', 'starter', 'nairobi', 'Capital coverage'),
  ('tenant-demo-mombasa', 'mombasa-daily', 'Mombasa Daily', 'Mombasa Daily', 'active', 'starter', 'mombasa', 'Coastal news'),
  ('tenant-demo-kisumu', 'kisumu-times', 'Kisumu Times', 'Kisumu Times', 'active', 'starter', 'kisumu', 'Lake region')
on conflict (id) do nothing;

-- tenant_id on core tables (nullable first, then backfill, then default)
alter table profiles add column if not exists tenant_id text not null default 'tenant-ledgerline';
alter table profiles add column if not exists home_tenant_id text not null default 'tenant-ledgerline';

alter table articles add column if not exists tenant_id text not null default 'tenant-ledgerline';

do $$ begin
  alter table jobs add column if not exists tenant_id text not null default 'tenant-ledgerline';
exception when undefined_table then null;
end $$;

-- site_settings stays global for platform; per-tenant settings live on tenants.settings_json
-- Optional tenant-scoped settings rows
create table if not exists tenant_settings (
  tenant_id text primary key references tenants (id) on delete cascade,
  site_name text not null default '',
  tagline text not null default '',
  contact_email text not null default '',
  about_text text not null default '',
  currency text not null default 'KES',
  ads_enabled boolean not null default false,
  settings_json text not null default '{}',
  updated_at timestamptz not null default now()
);

insert into tenant_settings (tenant_id, site_name, tagline, currency)
select id, display_name, tagline, currency from tenants
on conflict (tenant_id) do nothing;

-- Indexes for isolation
create index if not exists profiles_tenant_idx on profiles (tenant_id);
create index if not exists articles_tenant_idx on articles (tenant_id, status, published_at desc);
do $$ begin
  create index if not exists jobs_tenant_idx on jobs (tenant_id, status);
exception when undefined_table then null;
end $$;

-- Backfill safety
update profiles set tenant_id = 'tenant-ledgerline' where tenant_id is null or tenant_id = '';
update profiles set home_tenant_id = coalesce(nullif(home_tenant_id, ''), tenant_id, 'tenant-ledgerline');
update articles set tenant_id = 'tenant-ledgerline' where tenant_id is null or tenant_id = '';
do $$ begin
  update jobs set tenant_id = 'tenant-ledgerline' where tenant_id is null or tenant_id = '';
exception when undefined_table then null;
end $$;
