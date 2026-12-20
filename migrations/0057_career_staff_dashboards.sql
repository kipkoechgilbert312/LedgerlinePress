-- ============================================================
-- 0057 Career applications (internal hire), role dashboards,
-- payment verification for non-M-Pesa / foreign payers
-- ============================================================

-- Staff capability grants (beyond base profile.role)
create table if not exists staff_capabilities (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  capability text not null, -- predictions | classifieds | courses | ads_pages | directory | newsletter | community | analytics | subscribers | cleaner | house_ads
  granted_by text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, capability)
);
create index if not exists staff_capabilities_user_idx on staff_capabilities (user_id);

-- Career positions (internal - NOT employer jobs board)
create table if not exists career_positions (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  slug text not null unique,
  department text not null default '',
  location text not null default 'Remote / Kenya',
  employment_type text not null default 'contract', -- full_time | part_time | contract | volunteer
  summary text not null default '',
  requirements_md text not null default '',
  responsibilities_md text not null default '',
  role_on_hire text not null default 'editor', -- profile role to assign when hired
  capabilities_json text not null default '[]', -- capabilities to grant on hire
  status text not null default 'open', -- open | closed | draft
  show_as_ad boolean not null default false,
  sort_order int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Career applications
create table if not exists career_applications (
  id text primary key default gen_random_uuid()::text,
  position_id text not null default '',
  user_id text not null default '',
  full_name text not null,
  email text not null,
  phone text not null default '',
  city text not null default '',
  country text not null default '',
  skills text not null default '',
  qualifications_md text not null default '',
  experience_md text not null default '',
  cover_md text not null default '',
  portfolio_url text not null default '',
  cv_url text not null default '',
  status text not null default 'submitted', -- submitted | reviewing | interview | hired | rejected
  admin_note text not null default '',
  hired_user_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists career_apps_status_idx on career_applications (status, created_at desc);

-- Payment verification queue (non-M-Pesa, foreign, manual methods)
create table if not exists payment_verifications (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  feature_key text not null default '',
  ref_id text not null default '',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  method_code text not null default '',
  proof_url text not null default '',
  proof_ref text not null default '', -- transaction id / reference
  payer_note text not null default '',
  country text not null default '',
  status text not null default 'pending', -- pending | approved | rejected
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists payment_verifications_status_idx on payment_verifications (status, created_at desc);

-- Auto-confirm settings per feature (admin)
create table if not exists feature_auto_payment (
  feature_key text primary key,
  auto_confirm_stk boolean not null default true, -- STK callback auto unlocks
  require_verify_non_mpesa boolean not null default true,
  require_verify_foreign boolean not null default true,
  enabled boolean not null default true
);

insert into feature_auto_payment (feature_key, auto_confirm_stk, require_verify_non_mpesa, require_verify_foreign) values
  ('courses', true, true, true),
  ('classifieds', true, true, true),
  ('ads', true, true, true),
  ('predictions', true, true, true),
  ('newsletter', true, true, true),
  ('directory', true, true, true),
  ('cv', true, true, true),
  ('jobs', true, true, true),
  ('tips', true, true, true),
  ('author_verify', true, true, true),
  ('events', true, true, true)
on conflict (feature_key) do nothing;

insert into feature_stk_enabled (feature_key, enabled, min_cents, label)
values ('cv', true, 100, 'CV builder service')
on conflict (feature_key) do nothing;

insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug)
values
  ('career', 'Careers', 'Join the Ledgerline team. Apply for open roles.', true, false, false, true, false, 130, '🧑‍💼', '/careers', 'career')
on conflict (key) do nothing;

insert into feature_terms (feature_key, title, summary, body_md) values
('career', 'How careers work', 'Apply for internal positions. Different from the public Jobs board.',
E'## Careers at Ledgerline\n\n- **Careers** = work with our team (predictions, classifieds, courses, ads, etc.).\n- **Jobs** = employer job board for the public.\n- Fill the application form with skills and qualifications.\n- Admin reviews and may hire you into a staff role with a role dashboard.\n- Hiring does not guarantee paid employment terms — offer details are confirmed separately.')
on conflict (feature_key) do nothing;

insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order) values
  ('ft_careers', 'Careers', '/careers', 'footer', 'career', true, 15)
on conflict (id) do nothing;

insert into page_ad_settings (page_key, ads_enabled, label) values
  ('careers', true, 'Careers page')
on conflict (page_key) do nothing;

-- Sample open positions
insert into career_positions (id, title, slug, department, location, employment_type, summary, requirements_md, responsibilities_md, role_on_hire, capabilities_json, status, show_as_ad, sort_order) values
  ('cp_pred', 'Football predictions editor', 'football-predictions-editor', 'Sport', 'Remote / Kenya', 'part_time',
   'Curate and publish match tips and analysis tables.',
   E'- Strong football knowledge (Kenya + international)\n- Clear writing in English\n- Reliable on match days',
   E'- Publish predictions\n- Update results\n- Monitor performance of unlocks',
   'editor', '["predictions","analytics"]', 'open', true, 10),
  ('cp_class', 'Classifieds moderator', 'classifieds-moderator', 'Marketplace', 'Remote', 'contract',
   'Review and approve classified listings; keep the marketplace safe.',
   E'- Attention to detail\n- Fair judgment\n- Basic phone/internet',
   E'- Moderate listings\n- Handle reports\n- Feature premium ads when approved',
   'editor', '["classifieds","analytics"]', 'open', true, 20),
  ('cp_courses', 'Courses coordinator', 'courses-coordinator', 'Learning', 'Remote', 'part_time',
   'Help publish course notes and exams.',
   E'- Organized\n- Comfortable with online learning content',
   E'- Add notes and exam questions\n- Support learners when assigned',
   'editor', '["courses"]', 'open', false, 30)
on conflict (id) do nothing;
