-- Expand articles_category_check so admin/author drafts match site sections
-- (politics, football, counties, lifestyle, etc. were missing and blocked inserts).

alter table articles drop constraint if exists articles_category_check;

alter table articles
  add constraint articles_category_check check (
    category in (
      -- original 0074 set
      'world', 'markets', 'culture', 'climate', 'science', 'city',
      'money', 'technology', 'relationships', 'business', 'careers',
      'food', 'health', 'fashion', 'family', 'travel', 'sports',
      'entertainment', 'music', 'education', 'home', 'side-hustles',
      'news', 'environment', 'cars', 'digital-tools', 'motivation',
      'society', 'shopping', 'real-estate', 'true-stories',
      'human-interest', 'digital-marketing', 'agriculture',
      -- common desk / DEFAULT_CATEGORIES + Kenya newsroom
      'politics', 'football', 'counties', 'lifestyle', 'kenya',
      'opinion', 'analysis', 'features', 'investigations',
      'national', 'international', 'economy', 'tech',
      'religion', 'crime', 'weather', 'general',
      'hope', 'community', 'career', 'jobs'
    )
    or category ~ '^[a-z0-9][a-z0-9-]{0,39}$'
  );
