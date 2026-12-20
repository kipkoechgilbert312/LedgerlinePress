-- Admin-managed homepage service rail (round-robin)
create table if not exists home_service_rail (
  id text primary key,
  label text not null,
  href text not null,
  lane text not null default 'service',
  weight int not null default 1,
  active boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- Seed from known hubs if empty
insert into home_service_rail (id, label, href, lane, weight, active, sort_order)
select * from (values
  ('polls', 'Elections & Polls', '/polls', 'poll', 1, true, 10),
  ('reporters', 'Community Reporters', '/reporters', 'reporter', 1, true, 20),
  ('jobs', 'CareerBridge', '/jobs', 'job', 1, true, 30),
  ('soko', 'SokoHub', '/classifieds', 'classified', 1, true, 40),
  ('heart', 'HeartBridge', '/heartbridge/home', 'heartbridge', 1, true, 50),
  ('hope', 'Hope Stories', '/hope', 'hope', 1, true, 60),
  ('biz', 'BizConnect', '/directory', 'directory', 1, true, 70),
  ('study', 'StudyHub', '/courses', 'course', 1, true, 80),
  ('events', 'EventsHub', '/events', 'event', 1, true, 90),
  ('skills', 'SkillMarket', '/services', 'service', 1, true, 100),
  ('tools', 'Kenya Tools', '/tools', 'service', 1, true, 110),
  ('football', 'Football', '/rooms/football', 'service', 1, true, 120),
  ('openfeed', 'Open Feed', '/open-feed', 'service', 1, true, 130),
  ('promote', 'Promote', '/promote', 'promoted', 1, true, 140),
  ('ads', 'Advertise', '/advertise', 'sponsored', 1, true, 150),
  ('premium', 'Premium', '/premium', 'premium', 1, true, 160),
  ('quiz', 'Quiz', '/quiz', 'service', 1, true, 170)
) as v(id, label, href, lane, weight, active, sort_order)
where not exists (select 1 from home_service_rail limit 1);
