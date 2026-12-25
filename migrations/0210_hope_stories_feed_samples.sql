-- Hope Stories: admin-editable categories + sample published stories (images included)
alter table site_settings add column if not exists hope_categories text not null default '';
alter table site_settings add column if not exists hope_featured_story_id text not null default '';

update site_settings set
  hope_page_title = coalesce(nullif(trim(hope_page_title), ''), 'Hope stories'),
  hope_page_subtitle = coalesce(nullif(trim(hope_page_subtitle), ''), 'Good news from our contributors.'),
  hope_categories = case
    when nullif(trim(hope_categories), '') is null then
      'All,Community,Health,Youth,Education,Kindness,Resilience,Women,Environment,Opportunity,Innovation,Giving'
    else hope_categories
  end
where id = 1;

-- Sample system contributor profile (idempotent)
insert into profiles (user_id, display_name, handle, role, status, referral_code)
values
  ('hope-sample-aisha', 'Aisha Njeri', 'aisha-njeri', 'hope_contributor', 'active', 'hopeaisha01'),
  ('hope-sample-james', 'James Ochieng', 'james-ochieng', 'hope_contributor', 'active', 'hopejames02'),
  ('hope-sample-grace', 'Grace Wambui', 'grace-wambui', 'hope_contributor', 'active', 'hopegrace03'),
  ('hope-sample-david', 'David Kamau', 'david-kamau', 'hope_contributor', 'active', 'hopedavid04'),
  ('hope-sample-mary', 'Mary Atieno', 'mary-atieno', 'hope_contributor', 'active', 'hopemary05'),
  ('hope-sample-peter', 'Peter Mwangi', 'peter-mwangi', 'hope_contributor', 'active', 'hopepeter06')
on conflict (user_id) do update set
  display_name = excluded.display_name,
  handle = excluded.handle,
  referral_code = case
    when profiles.referral_code is null or profiles.referral_code = ''
    then excluded.referral_code
    else profiles.referral_code
  end;

-- 12 sample stories (skip if already seeded by id)
insert into hope_stories (
  id, user_id, title, body, category, status, featured, seeking_help,
  location_name, likes, comments, shares, views, published_at, created_at
)
select * from (values
  ('hope-sample-01', 'hope-sample-aisha', 'From one sewing machine to a village workshop',
   E'When Aisha lost her job, she started with a single borrowed sewing machine on her veranda. Neighbours brought fabric scraps; she taught two teenage girls to hem school uniforms.\n\nTwo years later the workshop employs six women and outfits three primary schools. “Hope is not a speech,” she says. “It is a finished hem and a paid invoice.”',
   'Women', 'published', true, false, 'Nakuru', 42, 6, 11, 890, now() - interval '2 days', now() - interval '2 days'),
  ('hope-sample-02', 'hope-sample-james', 'Clean water returned to Kambi village',
   E'After three dry seasons, James organised youth to repair a broken borehole pump and train families on safe storage. The first clean bucket was celebrated with song.\n\nToday the pump serves 400 households. Maintenance is funded by a small weekly contribution decided in the baraza.',
   'Community', 'published', false, false, 'Turkana', 67, 12, 18, 1204, now() - interval '3 days', now() - interval '3 days'),
  ('hope-sample-03', 'hope-sample-grace', 'Night classes that rewrote secondary futures',
   E'Grace opened free evening classes under a mango tree for students who work by day. With chalk, solar lamps and volunteer teachers, fifteen learners sat KCSE last year—eleven passed.\n\n“We do not wait for a building,” she writes. “We wait for the next willing tutor.”',
   'Education', 'published', false, false, 'Kisumu', 55, 9, 14, 976, now() - interval '4 days', now() - interval '4 days'),
  ('hope-sample-04', 'hope-sample-david', 'A clinic that walks to the patient',
   E'David’s mobile clinic van visits remote settlements every fortnight. Blood-pressure checks, malaria tests and maternal advice happen under a canvas tent.\n\nVolunteers map routes so no mother walks more than three kilometres for care.',
   'Health', 'published', true, false, 'Makueni', 88, 15, 22, 1540, now() - interval '5 days', now() - interval '5 days'),
  ('hope-sample-05', 'hope-sample-mary', 'Youth who turned plastic into pay',
   E'Mary’s recycling club pays teens for sorted plastic that becomes paving tiles. The first courtyard they paved is outside their own school library.\n\n“Litter became lunch money,” one member laughs.',
   'Youth', 'published', false, false, 'Mombasa', 39, 7, 10, 712, now() - interval '6 days', now() - interval '6 days'),
  ('hope-sample-06', 'hope-sample-peter', 'Farmers who share one tractor',
   E'Peter coordinated a tractor cooperative: twelve smallholders book ploughing hours via a simple WhatsApp roster. Yields rose; arguments fell.\n\nThey now save toward a second machine.',
   'Opportunity', 'published', false, false, 'Trans Nzoia', 31, 4, 8, 640, now() - interval '7 days', now() - interval '7 days'),
  ('hope-sample-07', 'hope-sample-aisha', 'The neighbour who cooked for strangers',
   E'During floods, Aisha’s kitchen became a relief station. Meals were free; dignity was not optional—everyone ate at the same table.\n\nDonations of maize and charcoal kept pots boiling for eleven days.',
   'Kindness', 'published', false, false, 'Nairobi', 102, 21, 30, 2100, now() - interval '8 days', now() - interval '8 days'),
  ('hope-sample-08', 'hope-sample-james', 'Standing again after the accident',
   E'James documents his rehabilitation after a road accident—physio, community fundraisers, and the day he walked his daughter to school without a cane.\n\nResilience, he says, is borrowed courage returned with interest.',
   'Resilience', 'published', false, false, 'Eldoret', 74, 18, 16, 1330, now() - interval '9 days', now() - interval '9 days'),
  ('hope-sample-09', 'hope-sample-grace', 'Mangroves planted by schoolchildren',
   E'Grace’s class planted two thousand mangrove seedlings along a creek. Fish returned; floods softened.\n\nEach child named a tree after someone they love.',
   'Environment', 'published', false, false, 'Kilifi', 46, 8, 12, 880, now() - interval '10 days', now() - interval '10 days'),
  ('hope-sample-10', 'hope-sample-david', 'An app that finds open hospital beds',
   E'David’s volunteer coders built a lightweight board showing free maternity beds across five county hospitals. Ambulances waste fewer hours.\n\nThe board is updated by nurses on duty—no expensive servers required.',
   'Innovation', 'published', false, false, 'Nyeri', 58, 11, 19, 1012, now() - interval '11 days', now() - interval '11 days'),
  ('hope-sample-11', 'hope-sample-mary', 'Scholarship that started with a market stall',
   E'Mary sold vegetables to fund one girl’s school fees. That girl now tutors others every Saturday.\n\nGiving multiplied without a formal foundation—only a notebook of names.',
   'Giving', 'published', false, false, 'Thika', 63, 10, 13, 950, now() - interval '12 days', now() - interval '12 days'),
  ('hope-sample-12', 'hope-sample-peter', 'Community library in a shipping container',
   E'Peter converted a donated container into a library with shelves from scrap timber. Children borrow books with a paper card system.\n\nWeekend storytelling draws grandparents and toddlers alike.',
   'Community', 'published', false, false, 'Kitale', 49, 9, 11, 820, now() - interval '13 days', now() - interval '13 days')
) as v(id, user_id, title, body, category, status, featured, seeking_help, location_name, likes, comments, shares, views, published_at, created_at)
where not exists (select 1 from hope_stories h where h.id = v.id);

-- Images (16:9 Unsplash) — one per sample story
insert into hope_story_images (id, story_id, url, caption, sort_order)
select * from (values
  ('hope-img-01', 'hope-sample-01', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80', 'Workshop', 0),
  ('hope-img-02', 'hope-sample-02', 'https://images.unsplash.com/photo-1541544181051-e466b867773c?auto=format&fit=crop&w=1200&q=80', 'Water', 0),
  ('hope-img-03', 'hope-sample-03', 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80', 'Learning', 0),
  ('hope-img-04', 'hope-sample-04', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80', 'Clinic', 0),
  ('hope-img-05', 'hope-sample-05', 'https://images.unsplash.com/photo-1532996122724-e3c354a0b4d5?auto=format&fit=crop&w=1200&q=80', 'Recycling', 0),
  ('hope-img-06', 'hope-sample-06', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3033?auto=format&fit=crop&w=1200&q=80', 'Farm', 0),
  ('hope-img-07', 'hope-sample-07', 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80', 'Shared meal', 0),
  ('hope-img-08', 'hope-sample-08', 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=80', 'Recovery', 0),
  ('hope-img-09', 'hope-sample-09', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80', 'Mangroves', 0),
  ('hope-img-10', 'hope-sample-10', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80', 'Hospital', 0),
  ('hope-img-11', 'hope-sample-11', 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80', 'Market', 0),
  ('hope-img-12', 'hope-sample-12', 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80', 'Library', 0)
) as v(id, story_id, url, caption, sort_order)
where not exists (select 1 from hope_story_images i where i.id = v.id);

update site_settings set hope_featured_story_id = 'hope-sample-01'
where id = 1 and coalesce(nullif(trim(hope_featured_story_id), ''), '') = '';
