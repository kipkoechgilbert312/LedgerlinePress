-- 0074: Expand editorial categories + category landing metadata.
-- Article bodies are seeded by scripts/seed-editorial-content.mjs (run after migrate).

alter table articles drop constraint if exists articles_category_check;

-- Allow legacy + new editorial categories (slug keys)
alter table articles
  add constraint articles_category_check check (
    category in (
      'world', 'markets', 'culture', 'climate', 'science', 'city',
      'money', 'technology', 'relationships', 'business', 'careers',
      'food', 'health', 'fashion', 'family', 'travel', 'sports',
      'entertainment', 'music', 'education', 'home', 'side-hustles',
      'news', 'environment', 'cars', 'digital-tools', 'motivation',
      'society', 'shopping', 'real-estate', 'true-stories',
      'human-interest', 'digital-marketing', 'agriculture'
    )
  );

create table if not exists article_categories (
  slug text primary key,
  name text not null,
  description text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  sort_order int not null default 100,
  enabled boolean not null default true,
  cover_url text not null default '',
  created_at timestamptz not null default now()
);

insert into article_categories (slug, name, description, seo_title, seo_description, sort_order, cover_url) values
  ('money', 'Money & Personal Finance', 'Saving, budgeting, investing basics, debt management and financial freedom for everyday readers.', 'Money & Personal Finance · Ledgerline', 'Practical personal finance guides: budgets, savings, debt and investing basics.', 10, 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200&q=80'),
  ('technology', 'Technology & Innovation', 'AI tools, gadgets, software, cybersecurity and emerging technologies explained clearly.', 'Technology & Innovation · Ledgerline', 'Clear explainers on AI, gadgets, cybersecurity and useful digital tools.', 20, 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80'),
  ('relationships', 'Love, Dating & Relationships', 'Dating advice, marriage, communication and relationship lessons grounded in respect.', 'Love, Dating & Relationships · Ledgerline', 'Respectful relationship guidance on dating, communication and partnership.', 30, 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1200&q=80'),
  ('business', 'Business & Entrepreneurship', 'Starting businesses, leadership, customer service and growth strategies.', 'Business & Entrepreneurship · Ledgerline', 'Practical entrepreneurship: ideas, customers, operations and growth.', 40, 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&q=80'),
  ('careers', 'Careers & Jobs', 'CV writing, interviews, workplace success and career development.', 'Careers & Jobs · Ledgerline', 'Job search skills, interviews, CVs and workplace growth.', 50, 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=80'),
  ('food', 'Food & Recipes', 'Easy recipes, traditional dishes, meal planning and cooking tips.', 'Food & Recipes · Ledgerline', 'Home cooking, meal plans and practical kitchen tips.', 60, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80'),
  ('health', 'Health & Wellness', 'Fitness, sleep, mental wellbeing and healthy habits — educational, not medical advice.', 'Health & Wellness · Ledgerline', 'Evidence-informed wellness habits for sleep, movement and daily health.', 70, 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1200&q=80'),
  ('fashion', 'Fashion & Style', 'Clothing, grooming, trends and affordable personal style.', 'Fashion & Style · Ledgerline', 'Practical style tips, grooming and affordable fashion ideas.', 80, 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80'),
  ('family', 'Family & Parenting', 'Parenting, child development and family relationships.', 'Family & Parenting · Ledgerline', 'Supportive guidance for parents and family life.', 90, 'https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=1200&q=80'),
  ('travel', 'Travel & Tourism', 'Travel guides, destinations, budgets and itineraries.', 'Travel & Tourism · Ledgerline', 'Budget-conscious travel ideas and destination planning.', 100, 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=80'),
  ('sports', 'Sports & Fitness', 'Football, athletics, training and sports culture.', 'Sports & Fitness · Ledgerline', 'Sports analysis, training ideas and athletic culture.', 110, 'https://images.unsplash.com/photo-1461896836934-ffe607ba6851?w=1200&q=80'),
  ('entertainment', 'Entertainment & Celebrities', 'Film, television and entertainment culture with responsible coverage.', 'Entertainment · Ledgerline', 'Film, TV and entertainment culture explainers.', 120, 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&q=80'),
  ('music', 'Music & Artists', 'Releases, artist profiles, concerts and music culture.', 'Music & Artists · Ledgerline', 'Music culture, artist stories and listening guides.', 130, 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&q=80'),
  ('education', 'Education & Learning', 'Study techniques, scholarships, courses and skills.', 'Education & Learning · Ledgerline', 'Study methods, skills and learning resources.', 140, 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&q=80'),
  ('home', 'Home & Living', 'Interior design, organisation, cleaning and household tips.', 'Home & Living · Ledgerline', 'Practical home organisation and living ideas.', 150, 'https://images.unsplash.com/photo-1484101403633-562f8917211b?w=1200&q=80'),
  ('side-hustles', 'Side Hustles & Making Money', 'Freelancing, online work and practical extra-income models.', 'Side Hustles · Ledgerline', 'Legal, practical ways to build extra income streams.', 160, 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80'),
  ('news', 'News & Current Affairs', 'Public-interest explainers and major developments.', 'News & Current Affairs · Ledgerline', 'Clear explainers on public-interest topics.', 170, 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&q=80'),
  ('science', 'Science & Discoveries', 'Space, inventions and scientific breakthroughs explained.', 'Science & Discoveries · Ledgerline', 'Accessible science explainers and discoveries.', 180, 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80'),
  ('environment', 'Environment & Climate', 'Climate, conservation, renewable energy and sustainability.', 'Environment & Climate · Ledgerline', 'Climate and conservation explained for general readers.', 190, 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80'),
  ('cars', 'Cars & Transportation', 'Maintenance, road safety and vehicle technology.', 'Cars & Transportation · Ledgerline', 'Vehicle care, safety and transport technology.', 200, 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80'),
  ('digital-tools', 'Apps, Websites & Digital Tools', 'App reviews, tutorials and productivity tools.', 'Digital Tools · Ledgerline', 'Useful apps and digital productivity guides.', 210, 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1200&q=80'),
  ('motivation', 'Motivation & Personal Development', 'Habits, discipline, resilience and practical life skills.', 'Motivation & Growth · Ledgerline', 'Practical personal development without empty slogans.', 220, 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1200&q=80'),
  ('society', 'Society & Human Behaviour', 'Social trends, psychology and cultural discussions.', 'Society & Behaviour · Ledgerline', 'Thoughtful looks at social trends and human behaviour.', 230, 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=80'),
  ('shopping', 'Shopping & Product Reviews', 'Buying guides and consumer advice.', 'Shopping Guides · Ledgerline', 'Practical buying guides and product research tips.', 240, 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1200&q=80'),
  ('real-estate', 'Real Estate & Property', 'Renting, buying, land and housing markets.', 'Real Estate · Ledgerline', 'Housing, renting and property basics for readers.', 250, 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80'),
  ('culture', 'Culture, Traditions & Lifestyle', 'Cultural practices, identity and community stories.', 'Culture & Lifestyle · Ledgerline', 'Culture, tradition and everyday lifestyle stories.', 260, 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1200&q=80'),
  ('true-stories', 'True Stories, Crime & Mysteries', 'Documented real-life stories and historical mysteries with responsible framing.', 'True Stories · Ledgerline', 'Documented stories and historical mysteries, carefully sourced.', 270, 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=1200&q=80'),
  ('human-interest', 'Inspirational Stories & Human Interest', 'Personal journeys, community heroes and real-life lessons.', 'Human Interest · Ledgerline', 'Human interest stories of resilience and community.', 280, 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=80'),
  ('digital-marketing', 'Digital Marketing & Social Media', 'Content creation, SEO, audience growth and creator monetization.', 'Digital Marketing · Ledgerline', 'Practical digital marketing and content growth guides.', 290, 'https://images.unsplash.com/photo-1432888622747-4eb9a8f2c293?w=1200&q=80'),
  ('agriculture', 'Agriculture & Farming', 'Crops, livestock, agribusiness and practical farming techniques.', 'Agriculture & Farming · Ledgerline', 'Practical farming, markets and agribusiness ideas.', 300, 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1200&q=80')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  cover_url = excluded.cover_url,
  sort_order = excluded.sort_order,
  enabled = true;

alter table articles add column if not exists cover_url text not null default '';
alter table articles add column if not exists news_eligible boolean not null default true;
alter table articles add column if not exists seo_indexable boolean not null default true;
