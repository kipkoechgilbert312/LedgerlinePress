-- ============================================================
-- 0104 Election-style polls (admin-managed)
-- Register to vote · county + constituency · fingerprint anti-double
-- Pay token to unlock results · time limit · auto winner + celebration
-- ============================================================

create table if not exists election_polls (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  question text not null,
  description text not null default '',
  status text not null default 'draft',
  -- draft | active | closed | archived
  starts_at timestamptz,
  ends_at timestamptz,
  results_price_cents int not null default 5000, -- default KSh 50
  currency text not null default 'KES',
  winner_option_id text not null default '',
  winner_announced_at timestamptz,
  celebration_until timestamptz, -- flowers / winner banner period
  celebration_days int not null default 3,
  require_fingerprint boolean not null default true,
  total_votes int not null default 0,
  created_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists election_polls_status_idx on election_polls (status, ends_at);

create table if not exists election_poll_options (
  id text primary key default gen_random_uuid()::text,
  poll_id text not null references election_polls(id) on delete cascade,
  label text not null,
  party text not null default '',
  image_url text not null default '',
  bio text not null default '',
  sort_order int not null default 100,
  vote_count int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists election_poll_options_poll_idx on election_poll_options (poll_id, sort_order);

create table if not exists election_poll_votes (
  id text primary key default gen_random_uuid()::text,
  poll_id text not null references election_polls(id) on delete cascade,
  option_id text not null references election_poll_options(id) on delete cascade,
  user_id text not null,
  county text not null,
  constituency text not null,
  fingerprint_hash text not null default '',
  device_hint text not null default '',
  created_at timestamptz not null default now(),
  unique (poll_id, user_id)
);

create unique index if not exists election_poll_votes_fp_idx
  on election_poll_votes (poll_id, fingerprint_hash)
  where fingerprint_hash <> '';

create index if not exists election_poll_votes_geo_idx
  on election_poll_votes (poll_id, county, constituency);

create table if not exists election_poll_unlocks (
  id text primary key default gen_random_uuid()::text,
  poll_id text not null references election_polls(id) on delete cascade,
  user_id text not null,
  amount_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  checkout_request_id text not null default '',
  status text not null default 'pending', -- pending | paid | failed
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (poll_id, user_id)
);

-- Kenya counties (47) for dropdown
create table if not exists kenya_counties (
  code text primary key,
  name text not null
);

insert into kenya_counties (code, name) values
  ('01','Mombasa'),('02','Kwale'),('03','Kilifi'),('04','Tana River'),('05','Lamu'),
  ('06','Taita-Taveta'),('07','Garissa'),('08','Wajir'),('09','Mandera'),('10','Marsabit'),
  ('11','Isiolo'),('12','Meru'),('13','Tharaka-Nithi'),('14','Embu'),('15','Kitui'),
  ('16','Machakos'),('17','Makueni'),('18','Nyandarua'),('19','Nyeri'),('20','Kirinyaga'),
  ('21','Murang''a'),('22','Kiambu'),('23','Turkana'),('24','West Pokot'),('25','Samburu'),
  ('26','Trans Nzoia'),('27','Uasin Gishu'),('28','Elgeyo-Marakwet'),('29','Nandi'),('30','Baringo'),
  ('31','Laikipia'),('32','Nakuru'),('33','Narok'),('34','Kajiado'),('35','Kericho'),
  ('36','Bomet'),('37','Kakamega'),('38','Vihiga'),('39','Bungoma'),('40','Busia'),
  ('41','Siaya'),('42','Kisumu'),('43','Homa Bay'),('44','Migori'),('45','Kisii'),
  ('46','Nyamira'),('47','Nairobi')
on conflict (code) do nothing;

insert into feature_stk_enabled (feature_key, enabled, min_cents, label) values
  ('polls', true, 100, 'Poll results unlock')
on conflict (feature_key) do nothing;

insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug)
values (
  'polls',
  'Polls',
  'Vote in national polls. Register, pick county & constituency. Unlock live results with a small token.',
  true, true, true, true, true, 48, '🗳️', '/polls', 'polls'
)
on conflict (key) do update set
  description = excluded.description,
  href = excluded.href,
  enabled = true,
  homepage_show = true,
  nav_show = true;

insert into feature_terms (feature_key, title, summary, body_md) values
(
  'polls',
  'How polls work',
  'Register to vote. Choose your county and constituency. One vote per person (fingerprint + account). Pay a small token set by admin to see live results. When voting ends, the winner is announced automatically.',
  E'## Polls on Ledgerline\n\n1. **Register** — only signed-in users can vote.\n2. **County & constituency** — required so dashboards can show geographic breakdowns.\n3. **One vote** — your account and device fingerprint are bound to the poll; voting again (even on another device with the same fingerprint binding) is blocked.\n4. **Results** — totals stay locked until you pay the admin-set token (M-Pesa).\n5. **Deadline** — admin sets the end time; when it passes the system picks the winner and shows a celebration banner for a set number of days.\n\nAdmin creates polls with candidate photos, voting window, results price, and celebration duration.'
)
on conflict (feature_key) do update set
  title = excluded.title,
  summary = excluded.summary,
  body_md = excluded.body_md;

insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order)
values
  ('nav_polls', 'Polls', '/polls', 'top', 'polls', true, 42),
  ('ft_polls', 'Polls', '/polls', 'footer', 'polls', true, 42)
on conflict (id) do nothing;

insert into page_ad_settings (page_key, ads_enabled, label) values
  ('polls', true, 'Polls'),
  ('poll_detail', true, 'Poll detail')
on conflict (page_key) do nothing;
