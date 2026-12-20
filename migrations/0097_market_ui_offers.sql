
-- Product card offers, ratings display (UI parity with shop apps)
alter table market_listings add column if not exists compare_at_cents int not null default 0;
alter table market_listings add column if not exists badge_text text not null default '';
alter table market_listings add column if not exists brand_name text not null default '';
alter table market_listings add column if not exists rating_avg numeric(3,2) not null default 0;
alter table market_listings add column if not exists rating_count int not null default 0;
alter table market_listings add column if not exists is_promotion boolean not null default false;
alter table market_listings add column if not exists fulfilled_by text not null default '';

-- Extra home-style categories for icon strip
insert into market_categories (id, name, slug, icon, sort_order) values
  ('mc_duvet', 'Duvet & Cover', 'duvet-cover', '🛏️', 15),
  ('mc_mattress', 'Mattress', 'mattress', '🛏️', 16),
  ('mc_furniture', 'Furniture', 'furniture', '🪑', 17),
  ('mc_mosquito', 'Mosquito Net', 'mosquito-net', '🦟', 18),
  ('mc_wardrobe', 'Wardrobe', 'wardrobe', '🚪', 19),
  ('mc_shoe_rack', 'Shoe Rack', 'shoe-rack', '👟', 21),
  ('mc_carpet', 'Carpet', 'carpet', '🪞', 22),
  ('mc_curtain', 'Curtain', 'curtain', '🪟', 23),
  ('mc_tools', 'Tools', 'tools', '🔧', 61),
  ('mc_garden', 'Garden', 'garden', '🌿', 62)
on conflict (id) do nothing;
