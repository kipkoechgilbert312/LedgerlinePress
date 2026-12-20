-- Site typography + theme font preferences
create table if not exists site_typography (
  id text primary key default 'default',
  -- Site / articles
  body_font text not null default 'Source Sans 3',
  heading_font text not null default 'Fraunces',
  title_size_px int not null default 36,
  h2_size_px int not null default 24,
  h3_size_px int not null default 20,
  body_size_px int not null default 18,
  line_height numeric(4,2) not null default 1.65,
  paragraph_spacing_px int not null default 16,
  heading_spacing_px int not null default 20,
  letter_spacing_em numeric(5,3) not null default 0,
  -- CV builder defaults (users can still override per CV)
  cv_body_font text not null default 'Calibri',
  cv_heading_font text not null default 'Calibri',
  cv_name_size_px int not null default 22,
  cv_section_size_px int not null default 12,
  cv_body_size_px int not null default 10,
  cv_line_height numeric(4,2) not null default 1.35,
  cv_section_spacing_px int not null default 10,
  updated_at timestamptz not null default now(),
  updated_by text not null default ''
);

insert into site_typography (id) values ('default')
on conflict (id) do nothing;
