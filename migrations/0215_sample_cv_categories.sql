create table if not exists sample_cv_categories (
  id text primary key,
  key text not null unique,
  label text not null,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into sample_cv_categories (id, key, label, sort_order) values
  ('sc-health', 'health', 'Health CV', 1),
  ('sc-it', 'it', 'IT CV', 2),
  ('sc-finance', 'finance', 'Finance CV', 3),
  ('sc-sales', 'sales', 'Sales CV', 4),
  ('sc-hr', 'hr', 'HR CV', 5),
  ('sc-education', 'education', 'Education CV', 6),
  ('sc-engineering', 'engineering', 'Engineering CV', 7),
  ('sc-marketing', 'marketing', 'Marketing CV', 8),
  ('sc-legal', 'legal', 'Legal CV', 9),
  ('sc-hospitality', 'hospitality', 'Hospitality CV', 10),
  ('sc-media', 'media', 'Media & Journalism CV', 11),
  ('sc-general', 'general', 'General professional', 12)
on conflict (key) do nothing;
