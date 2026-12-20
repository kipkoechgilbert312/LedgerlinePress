-- Managed location directory: a hierarchy of database identifiers, not free text.
-- Additive and idempotent. Existing free-text fields are left as they are.
create table if not exists locations (
  id text primary key,
  parent_id text references locations (id) on delete restrict,
  kind text not null check (kind in ('country', 'region', 'district', 'city', 'ward')),
  name text not null,
  slug text not null,
  country_code text not null default '',
  status text not null default 'active' check (status in ('active', 'disabled', 'merged')),
  merged_into_id text references locations (id) on delete restrict,
  sort_order int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint locations_merged_target check (status <> 'merged' or merged_into_id is not null)
);
create unique index if not exists locations_slug_per_parent_idx on locations (coalesce(parent_id, ''), slug);
create index if not exists locations_parent_idx on locations (parent_id);
create index if not exists locations_kind_status_idx on locations (kind, status);

-- A user chooses locations voluntarily. Withdrawing sets withdrawn_at; the row is kept for audit.
create table if not exists profile_locations (
  user_id text not null,
  location_id text not null references locations (id) on delete cascade,
  is_primary boolean not null default false,
  consent_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  primary key (user_id, location_id)
);
create index if not exists profile_locations_location_idx on profile_locations (location_id);
