-- Backward-compatible article counters.
alter table articles add column if not exists likes integer not null default 0;
alter table articles add column if not exists comments integer not null default 0;

-- Recipes kitchen: sample yummy recipes + nav/me directory entries
-- Recipes use post_format = 'recipe' and go through the same approval/earnings pipeline as articles.

insert into profiles (
  user_id, display_name, handle, bio, role, status, referral_code, application_status
) values (
  'recipe-chef-desk',
  'Ledgerline Kitchen',
  'kitchen',
  'House recipe chef — sample and staff recipes for the kitchen desk.',
  'recipe_chef',
  'active',
  'kitchen',
  'approved'
) on conflict (user_id) do update set role = 'recipe_chef', application_status = 'approved';

-- Helper: ensure food category is allowed (best-effort; admin may override)
-- Sample recipes (12)
insert into articles (
  id, author_id, title, slug, dek, body, category, status, monetized, featured,
  views, likes, shares, comments, published_at, post_format, recipe_json, photos
) values
(
  'recipe-sukuma-wiki',
  'recipe-chef-desk',
  'Sukuma wiki with garlic and tomato — 15-minute side',
  'sukuma-wiki-garlic-tomato',
  'Crisp greens, soft tomato, and a hit of garlic. The everyday Kenyan side that never gets old.',
  $b$A plate of ugali is only half a meal until the sukuma arrives. This version keeps the leaves bright and the garlic fragrant — ready in a quarter of an hour.$b$,
  'food', 'approved', true, true, 4200, 186, 54, 22, now() - interval '2 days',
  'recipe',
  '{"prepTimeMin":5,"cookTimeMin":10,"totalTimeMin":15,"servings":4,"difficulty":"easy","cuisine":"Kenyan","course":"side","calories":90,"ingredients":["1 bunch sukuma wiki (collard greens), washed and sliced","2 tbsp cooking oil","3 cloves garlic, minced","1 medium tomato, chopped","1/2 tsp salt","Pinch of black pepper"],"steps":["Heat oil in a wide pan over medium heat.","Add garlic and stir 30 seconds until fragrant.","Add tomato; cook 2 minutes until soft.","Add sukuma, salt and pepper. Toss until leaves wilt but stay bright, 5–7 minutes.","Serve hot beside ugali, rice or chapati."],"tips":"Do not overcook — bright green tastes fresher than army green.","nutritionNote":"Approx. 90 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800"]'
),
(
  'recipe-pilau-ya-nyama',
  'recipe-chef-desk',
  'Classic beef pilau with whole spices',
  'classic-beef-pilau',
  'Fragrant rice, tender beef, and the warm spice mix that defines a Kenyan celebration plate.',
  $b$Pilau is the dish that fills the house before the guests arrive. Toast the spices properly and the rest is patience.$b$,
  'food', 'approved', true, true, 9100, 412, 128, 61, now() - interval '5 days',
  'recipe',
  '{"prepTimeMin":20,"cookTimeMin":55,"totalTimeMin":75,"servings":6,"difficulty":"medium","cuisine":"Kenyan","course":"dinner","calories":520,"ingredients":["500g beef, cubed","3 cups basmati or pishori rice, rinsed","2 large onions, sliced","3 tbsp pilau masala","4 cloves garlic, crushed","1 thumb ginger, grated","2 tomatoes, blended","4 cups beef stock","3 tbsp oil","Salt to taste","2 bay leaves"],"steps":["Brown beef in oil; set aside.","In the same pot, caramelise onions until deep gold.","Add garlic, ginger and pilau masala; toast 1 minute.","Return beef, add tomatoes; cook 5 minutes.","Add rice, stock, bay leaves and salt. Bring to a boil.","Cover tightly; simmer on low 25–30 minutes until rice is tender.","Rest 10 minutes, fluff and serve."],"tips":"Toast spices in oil — that is where the aroma lives.","nutritionNote":"Approx. 520 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800"]'
),
(
  'recipe-mandazi',
  'recipe-chef-desk',
  'Cardamom mandazi — soft, golden, tea-time ready',
  'cardamom-mandazi',
  'Lightly sweet East African doughnuts with a whisper of cardamom. Perfect with chai.',
  $b$Weekend mornings start with dough resting on the counter and oil warming. Mandazi reward a soft hand and hot oil.$b$,
  'food', 'approved', true, false, 6300, 298, 91, 44, now() - interval '1 day',
  'recipe',
  '{"prepTimeMin":20,"cookTimeMin":20,"totalTimeMin":90,"servings":12,"difficulty":"easy","cuisine":"East African","course":"breakfast","calories":180,"ingredients":["3 cups flour","1/2 cup sugar","1 tsp instant yeast","1 tsp ground cardamom","1/4 tsp salt","1 cup warm milk or coconut milk","2 tbsp oil or melted butter","Oil for deep frying"],"steps":["Mix dry ingredients.","Add milk and oil; knead into a soft dough.","Cover and rise 45–60 minutes.","Roll to 1 cm thickness; cut triangles or squares.","Fry in medium-hot oil until deep golden on both sides.","Drain on paper; serve warm with chai."],"tips":"Oil too hot browns the outside before the inside cooks — medium heat wins.","nutritionNote":"Approx. 180 kcal each."}'::jsonb,
  '["https://images.unsplash.com/photo-1603532648955-039310d9ed75?w=800"]'
),
(
  'recipe-chapati',
  'recipe-chef-desk',
  'Soft layered chapati (the fold method)',
  'soft-layered-chapati',
  'Pull-apart layers, slight char, and the comfort of a perfect round.',
  $b$Chapati is technique more than recipe. Warm water, rest, and a confident roll make the difference.$b$,
  'food', 'approved', true, false, 7800, 355, 102, 38, now() - interval '3 days',
  'recipe',
  '{"prepTimeMin":25,"cookTimeMin":25,"totalTimeMin":70,"servings":8,"difficulty":"medium","cuisine":"East African","course":"side","calories":160,"ingredients":["3 cups flour","1 tsp salt","2 tbsp oil","About 1 cup warm water","Extra oil for brushing"],"steps":["Mix flour, salt and oil. Add water gradually to a soft dough.","Knead 5 minutes; rest 20 minutes under a cloth.","Divide into balls. Roll each, brush oil, fold or roll into a spiral, rest 5 minutes.","Roll thin rounds.","Cook on a hot dry tava; press edges for layers. Lightly oil if desired.","Stack in a covered dish to stay soft."],"tips":"Rest the dough — gluten needs time to relax.","nutritionNote":"Approx. 160 kcal per chapati."}'::jsonb,
  '["https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800"]'
),
(
  'recipe-githeri',
  'recipe-chef-desk',
  'One-pot githeri with coconut and greens',
  'one-pot-githeri-coconut',
  'Maize and beans, simmered until creamy, finished with coconut and sukuma.',
  $b$Githeri is the original meal-prep hero. A big pot feeds the week and only gets better overnight.$b$,
  'food', 'approved', true, false, 5100, 221, 67, 29, now() - interval '6 days',
  'recipe',
  '{"prepTimeMin":15,"cookTimeMin":90,"totalTimeMin":105,"servings":6,"difficulty":"easy","cuisine":"Kenyan","course":"dinner","calories":380,"ingredients":["2 cups dry maize (or 4 cups pre-boiled)","2 cups dry beans (or 4 cups pre-boiled)","1 onion, chopped","2 tomatoes, chopped","1 cup coconut milk","2 cups chopped sukuma or spinach","2 tbsp oil","Salt, cumin, paprika"],"steps":["If using dry grains, soak overnight and boil until tender.","In a pot, sauté onion in oil; add tomatoes and spices.","Add maize, beans and enough water or stock to cover. Simmer 20 minutes.","Stir in coconut milk and greens; cook 5 more minutes.","Taste for salt; serve hot."],"tips":"Pre-boiled frozen maize and beans cut this to 30 minutes.","nutritionNote":"Approx. 380 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800"]'
),
(
  'recipe-nyama-choma',
  'recipe-chef-desk',
  'Nyama choma — salt, fire, and patience',
  'nyama-choma-salt-fire',
  'Goat or beef, simply seasoned, grilled until the edges crisp and the centre stays juicy.',
  $b$The best nyama choma is not complicated. Good meat, steady heat, and time to rest after the fire.$b$,
  'food', 'approved', true, true, 11200, 520, 180, 73, now() - interval '4 days',
  'recipe',
  '{"prepTimeMin":15,"cookTimeMin":60,"totalTimeMin":75,"servings":6,"difficulty":"medium","cuisine":"Kenyan","course":"dinner","calories":450,"ingredients":["1.5 kg goat or beef (shoulder or ribs)","2 tbsp coarse salt","1 tsp black pepper","1 lemon (optional)","Oil for light brushing"],"steps":["Pat meat dry. Season generously with salt and pepper. Rest 20 minutes.","Prepare a medium charcoal fire — not raging flames.","Grill slowly, turning often, until cooked through with charred edges (45–70 min depending on cut).","Rest 10 minutes; chop and serve with ugali, kachumbari and fresh lemon."],"tips":"Resist heavy marinades — salt and smoke are the stars.","nutritionNote":"Approx. 450 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800"]'
),
(
  'recipe-kachumbari',
  'recipe-chef-desk',
  'Kachumbari that stays crisp',
  'kachumbari-crisp',
  'Tomato, onion, chilli and coriander — the cool contrast every grilled plate needs.',
  $b$Salt draws water from tomatoes. Salt at the last minute and your kachumbari stays bright.$b$,
  'food', 'approved', true, false, 3400, 142, 39, 18, now() - interval '8 days',
  'recipe',
  '{"prepTimeMin":10,"cookTimeMin":0,"totalTimeMin":10,"servings":4,"difficulty":"easy","cuisine":"East African","course":"side","calories":35,"ingredients":["3 ripe tomatoes, diced","1 red onion, thinly sliced","1 green chilli, minced (optional)","Handful fresh coriander","Juice of 1 lime or lemon","Salt just before serving"],"steps":["Rinse onion in cold water if you want milder bite; drain well.","Combine tomato, onion, chilli and coriander.","Add citrus. Salt only when serving so it stays crisp."],"tips":"Seed the tomatoes if you need less liquid on the plate.","nutritionNote":"Approx. 35 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800"]'
),
(
  'recipe-ugali',
  'recipe-chef-desk',
  'Firm ugali — the foundation plate',
  'firm-ugali-foundation',
  'Smooth, sliceable ugali that holds a dent from the spoon and stands up to stew.',
  $b$Ratio and arm strength. Once you feel the dough pull from the sides of the pot, you are close.$b$,
  'food', 'approved', true, false, 8900, 310, 88, 41, now() - interval '7 days',
  'recipe',
  '{"prepTimeMin":5,"cookTimeMin":20,"totalTimeMin":25,"servings":4,"difficulty":"easy","cuisine":"Kenyan","course":"side","calories":220,"ingredients":["2 cups white maize flour (unga)","3–3.5 cups water","Pinch of salt (optional)"],"steps":["Bring water to a rolling boil in a heavy pot.","Rain in half the flour while stirring vigorously to avoid lumps.","Add remaining flour gradually; keep stirring and pressing.","Reduce heat; knead with a wooden spoon 5–8 minutes until firm and smooth.","Shape into a mound; serve hot."],"tips":"A heavier pot holds heat and gives a better crust at the bottom.","nutritionNote":"Approx. 220 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800"]'
),
(
  'recipe-samosa',
  'recipe-chef-desk',
  'Crispy beef samosas (party batch)',
  'crispy-beef-samosas',
  'Golden triangles with spiced mince — the snack tray that empties first.',
  $b$Seal the edges with flour paste and fry in batches so the oil stays hot.$b$,
  'food', 'approved', true, false, 7200, 401, 145, 52, now() - interval '9 days',
  'recipe',
  '{"prepTimeMin":40,"cookTimeMin":30,"totalTimeMin":70,"servings":20,"difficulty":"medium","cuisine":"East African","course":"snack","calories":140,"ingredients":["500g minced beef","2 onions, finely chopped","2 tsp garam masala","1 tsp cumin","1 tsp chilli flakes","2 potatoes, boiled and diced (optional)","Samosa pastry sheets or homemade dough","Oil for frying","Salt"],"steps":["Cook mince with onions and spices until dry and fragrant; cool.","Fold pastry into cones; fill and seal with flour-water paste.","Fry in medium-hot oil until deep golden.","Drain; serve with chutney or chilli sauce."],"tips":"Cool the filling completely — hot filling steams the pastry open.","nutritionNote":"Approx. 140 kcal each."}'::jsonb,
  '["https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800"]'
),
(
  'recipe-coconut-rice',
  'recipe-chef-desk',
  'Coconut rice with toasted cashews',
  'coconut-rice-cashews',
  'Creamy, fragrant rice with a crunch of cashews — weeknight elegance.',
  $b$Rinse the rice well and keep the lid on. Coconut milk burns if you stir too often.$b$,
  'food', 'approved', true, false, 4800, 198, 56, 24, now() - interval '10 days',
  'recipe',
  '{"prepTimeMin":10,"cookTimeMin":25,"totalTimeMin":35,"servings":4,"difficulty":"easy","cuisine":"Coastal","course":"dinner","calories":410,"ingredients":["2 cups rice","1 cup coconut milk","2 cups water","1 tsp salt","1/2 cup cashews, toasted","2 tbsp oil or ghee","Optional: cardamom pod"],"steps":["Rinse rice until water runs clearer.","Sauté rice in oil 1 minute.","Add coconut milk, water, salt and cardamom.","Bring to boil, cover, simmer low 18 minutes.","Rest 5 minutes; fluff and top with cashews."],"tips":"Toast cashews separately so they stay crunchy.","nutritionNote":"Approx. 410 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1516684669134-de6f7c473a2a?w=800"]'
),
(
  'recipe-mukimo',
  'recipe-chef-desk',
  'Mukimo — mashed potato, maize and greens',
  'mukimo-potato-maize-greens',
  'A highland classic: creamy, green-flecked and perfect under stew.',
  $b$Boil everything in one pot when you can. The starch from the potatoes binds the mash.$b$,
  'food', 'approved', true, false, 3900, 167, 48, 19, now() - interval '11 days',
  'recipe',
  '{"prepTimeMin":15,"cookTimeMin":35,"totalTimeMin":50,"servings":5,"difficulty":"easy","cuisine":"Kenyan","course":"side","calories":280,"ingredients":["6 potatoes, peeled","1 cup boiled maize","2 cups pumpkin leaves or spinach","1 tbsp butter or oil","Salt"],"steps":["Boil potatoes until soft; add maize for the last 10 minutes.","Steam or boil greens briefly; chop.","Mash potatoes and maize with butter and salt.","Fold in greens. Serve with stew or nyama."],"tips":"Do not make it soup — drain well before mashing.","nutritionNote":"Approx. 280 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800"]'
),
(
  'recipe-fish-coconut',
  'recipe-chef-desk',
  'Coastal fish in coconut curry',
  'coastal-fish-coconut-curry',
  'Tender fish simmered in coconut, chilli and coriander — Mombasa on a plate.',
  $b$Add the fish late so it flakes instead of falling apart. Serve with coconut rice.$b$,
  'food', 'approved', true, true, 5600, 244, 71, 33, now() - interval '12 days',
  'recipe',
  '{"prepTimeMin":20,"cookTimeMin":30,"totalTimeMin":50,"servings":4,"difficulty":"medium","cuisine":"Coastal Kenyan","course":"dinner","calories":390,"ingredients":["600g firm white fish fillets","1 onion, sliced","2 tomatoes, chopped","1 cup coconut milk","1 tbsp curry powder","2 cloves garlic","1 chilli","Coriander, lime, oil, salt"],"steps":["Sauté onion, garlic and chilli in oil.","Add tomatoes and curry powder; cook until thick.","Pour in coconut milk; simmer 5 minutes.","Slide in fish; cook gently 8–10 minutes.","Finish with lime and coriander."],"tips":"Pat fish dry and salt lightly before it hits the sauce.","nutritionNote":"Approx. 390 kcal per serving."}'::jsonb,
  '["https://images.unsplash.com/photo-1534604973900-c43cbd022a3f?w=800"]'
)
on conflict (id) do nothing;
-- Intentionally DO NOTHING: sample seeds must never overwrite production edits.

-- Topics nav: Recipes
insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
values
  ('topic_recipes', 'Recipes', '/recipes', 'topics', true, 85, 'lifestyle'),
  ('top_recipes', 'Recipes kitchen', '/recipes', 'top', true, 55, 'product')
on conflict (id) do update set
  href = excluded.href,
  label = excluded.label,
  location = excluded.location,
  enabled = true;

-- Me directory kitchen links (if me_directory table exists — best effort)
do $$
begin
  if exists (select 1 from information_schema.tables where table_name = 'me_directory_links') then
    insert into me_directory_links (id, group_key, label, href, sort_order, enabled)
    values
      ('me_recipes', 'kitchen', 'Recipes kitchen', '/recipes', 10, true),
      ('me_food', 'kitchen', 'Food section', '/section/food', 20, true),
      ('me_post_recipe', 'kitchen', 'Post a recipe', '/author/dashboard', 30, true)
    on conflict (id) do update set enabled = true, label = excluded.label, href = excluded.href;
  end if;
exception when others then null;
end $$;
