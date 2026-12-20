-- Auto-confirm service payments + configurable CV section order

alter table site_settings add column if not exists services_auto_confirm boolean not null default true;
alter table site_settings add column if not exists services_auto_download boolean not null default true;
-- JSON array of section keys controlling CV builder order, e.g.
-- ["header","summary","skillsProfile","experience","competence","education","languages","certifications","referees"]
alter table site_settings add column if not exists cv_section_order text not null default
  '["header","summary","skillsProfile","experience","competence","education","languages","certifications","referees"]';

-- Structured referees stored in order payload; no schema change needed for payload jsonb
