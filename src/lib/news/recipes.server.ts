/**
 * Public recipes hub — list live recipe-format articles with engagement sorts.
 */
import { getSql } from "@/lib/db";
import { parseRecipe } from "./recipes";
import { listRecipeCategories } from "./recipe-admin.server";

export type RecipeCard = {
  id: string;
  slug: string;
  title: string;
  dek: string;
  category: string;
  imageUrl: string;
  authorName: string;
  publishedAt: string | null;
  views: number;
  likes: number;
  shares: number;
  comments: number;
  cuisine: string;
  course: string;
  difficulty: string;
  totalTimeMin: number;
  servings: number;
};

function mapRow(r: any): RecipeCard {
  const recipe = parseRecipe(r.recipe_json);
  const photos = r.photos;
  let imageUrl = String(r.share_image || r.image_url || "");
  if (!imageUrl && photos) {
    try {
      const p = typeof photos === "string" ? JSON.parse(photos) : photos;
      if (Array.isArray(p) && p[0]) {
        imageUrl = typeof p[0] === "string" ? p[0] : String(p[0].url || "");
      }
    } catch { /* */ }
  }
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title || ""),
    dek: String(r.dek || ""),
    category: String(r.category || "food"),
    imageUrl,
    authorName: String(r.author_name || r.display_name || "Chef"),
    publishedAt: r.published_at ? String(r.published_at) : null,
    views: Number(r.views || 0),
    likes: Number(r.likes || 0),
    shares: Number(r.shares || 0),
    comments: Number(r.comments || 0),
    cuisine: recipe.cuisine,
    course: recipe.course,
    difficulty: recipe.difficulty,
    totalTimeMin: recipe.totalTimeMin || recipe.prepTimeMin + recipe.cookTimeMin,
    servings: recipe.servings,
  };
}

const LIVE = `a.status in ('approved','published','live')`;
const IS_RECIPE = `(coalesce(a.post_format,'article') = 'recipe' or a.category = 'food')`;

async function queryRecipes(orderSql: string, limit = 12): Promise<RecipeCard[]> {
  const sql = await getSql();
  try {
    const rows = await sql.query(
      `select a.id, a.slug, a.title, a.dek, a.category, a.published_at,
              coalesce(a.views,0) as views, coalesce(a.likes,0) as likes,
              coalesce(a.shares,0) as shares, coalesce(a.comments,0) as comments,
              coalesce(a.share_image,'') as share_image,
              coalesce(a.recipe_json::text, '{}') as recipe_json,
              coalesce(a.photos::text, '[]') as photos,
              coalesce(p.display_name, p.handle, 'Chef') as author_name
       from articles a
       left join profiles p on p.user_id = a.author_id
       where ${LIVE} and ${IS_RECIPE}
       ${orderSql}
       limit ${Math.max(1, Math.min(48, limit))}`,
    );
    return (((rows as any)?.rows ?? rows ?? []) as any[]).map(mapRow);
  } catch (e) {
    console.error("[queryRecipes]", e);
    return [];
  }
}

/** Live recipes assigned to one admin-managed category, newest first. Slug is passed as a parameter. */
async function queryRecipesInCategory(slug: string, limit = 8): Promise<RecipeCard[]> {
  const sql = await getSql();
  try {
    const rows = await sql.query(
      `select a.id, a.slug, a.title, a.dek, a.category, a.published_at,
              coalesce(a.views,0) as views, coalesce(a.likes,0) as likes,
              coalesce(a.shares,0) as shares, coalesce(a.comments,0) as comments,
              coalesce(a.share_image,'') as share_image,
              coalesce(a.recipe_json::text, '{}') as recipe_json,
              coalesce(a.photos::text, '[]') as photos,
              coalesce(p.display_name, p.handle, 'Chef') as author_name
       from articles a
       left join profiles p on p.user_id = a.author_id
       where ${LIVE} and ${IS_RECIPE} and a.recipe_category_slug = $1
       order by coalesce(a.published_at, a.created_at) desc
       limit ${Math.max(1, Math.min(48, limit))}`,
      [slug],
    );
    return (((rows as any)?.rows ?? rows ?? []) as any[]).map(mapRow);
  } catch (e) {
    console.error("[queryRecipesInCategory]", e);
    return [];
  }
}

export async function listRecipeSections(): Promise<
  { key: string; title: string; subtitle: string; layout: string; stories: RecipeCard[] }[]
> {
  const [
    trending,
    mostRead,
    newest,
    quick,
    comfort,
    weekend,
    breakfast,
    dinner,
    dessert,
    healthy,
    street,
    chefPicks,
  ] = await Promise.all([
    queryRecipes(`order by (coalesce(a.views,0) + coalesce(a.likes,0)*4 + coalesce(a.shares,0)*6) desc, a.published_at desc`, 10),
    queryRecipes(`order by coalesce(a.views,0) desc, a.published_at desc`, 10),
    queryRecipes(`order by coalesce(a.published_at, a.created_at) desc`, 12),
    queryRecipes(`order by (case when coalesce(a.recipe_json->>'totalTimeMin','') ~ '^[0-9]+$' then (a.recipe_json->>'totalTimeMin')::int else 999 end) asc, a.published_at desc`, 8),
    queryRecipes(`order by coalesce(a.likes,0) desc, a.published_at desc`, 8),
    queryRecipes(`order by coalesce(a.shares,0) desc, a.published_at desc`, 8),
    queryRecipes(`order by a.published_at desc`, 8), // filtered client-side by course when possible
    queryRecipes(`order by a.published_at desc`, 8),
    queryRecipes(`order by a.published_at desc`, 8),
    queryRecipes(`order by coalesce(a.likes,0) desc`, 8),
    queryRecipes(`order by coalesce(a.views,0) desc`, 8),
    queryRecipes(`order by a.featured desc nulls last, coalesce(a.likes,0) desc`, 8),
  ]);

  const byCourse = (list: RecipeCard[], needle: string) =>
    list.filter((s) => (s.course || "").toLowerCase().includes(needle) || (s.title || "").toLowerCase().includes(needle));

  // Categories the admin has enabled, each filled with its own live recipes. Empty ones are hidden.
  const categories = await listRecipeCategories(false).catch(() => []);
  const categorySections = (
    await Promise.all(
      categories.map(async (c) => ({
        key: `cat-${c.slug}`,
        title: c.label,
        subtitle: c.description || `Recipes in ${c.label}`,
        layout: "grid",
        stories: await queryRecipesInCategory(c.slug),
      })),
    )
  ).filter((s) => s.stories.length > 0);

  const sections = [
    { key: "trending", title: "Trending recipes", subtitle: "What the kitchen is cooking right now", layout: "grid", stories: trending },
    { key: "most-read", title: "Most read this week", subtitle: "Readers keep coming back for these", layout: "compact", stories: mostRead },
    { key: "just-plated", title: "Just plated", subtitle: "Fresh from the newsroom kitchen", layout: "lead", stories: newest },
    ...categorySections,
    { key: "quick-weeknight", title: "Quick weeknight wins", subtitle: "On the table in under an hour", layout: "grid", stories: quick },
    { key: "comfort-bowls", title: "Comfort bowls", subtitle: "Warm, filling, unforgettable", layout: "grid", stories: comfort },
    { key: "weekend-feasts", title: "Weekend feasts", subtitle: "Worth the extra time", layout: "grid", stories: weekend },
    { key: "breakfast-table", title: "Breakfast table", subtitle: "Start the day delicious", layout: "grid", stories: byCourse(breakfast, "break") },
    { key: "dinner-tonight", title: "Dinner tonight", subtitle: "Main courses worth sharing", layout: "grid", stories: byCourse(dinner, "dinner").length ? byCourse(dinner, "dinner") : dinner },
    { key: "sweet-finish", title: "Sweet finish", subtitle: "Desserts that steal the show", layout: "grid", stories: byCourse(dessert, "dessert").length ? byCourse(dessert, "dessert") : dessert.slice(0, 6) },
    { key: "lighter-bites", title: "Lighter bites", subtitle: "Fresh, bright, feel-good plates", layout: "grid", stories: healthy },
    { key: "street-favourites", title: "Street favourites", subtitle: "Bold flavours from the street", layout: "grid", stories: street },
    { key: "chef-picks", title: "Chef's picks", subtitle: "Editor and chef favourites", layout: "lead", stories: chefPicks },
    { key: "reader-loved", title: "Reader loved", subtitle: "Highest likes from the community", layout: "compact", stories: [...comfort].sort((a, b) => b.likes - a.likes) },
    { key: "most-shared", title: "Most shared recipes", subtitle: "Passed around family chats", layout: "compact", stories: [...weekend].sort((a, b) => b.shares - a.shares) },
    { key: "beginner-friendly", title: "Beginner friendly", subtitle: "Easy steps, big flavour", layout: "grid", stories: newest.filter((s) => s.difficulty === "easy" || !s.difficulty) },
    { key: "crowd-pleasers", title: "Crowd pleasers", subtitle: "Perfect for guests", layout: "grid", stories: trending.slice(0, 8) },
    { key: "one-pot", title: "One-pot wonders", subtitle: "Less washing, more tasting", layout: "grid", stories: quick },
    { key: "meal-prep", title: "Meal prep heroes", subtitle: "Cook once, eat well all week", layout: "grid", stories: mostRead.slice(0, 8) },
    { key: "holiday-table", title: "Holiday table", subtitle: "Celebration-worthy dishes", layout: "grid", stories: chefPicks },
    { key: "kids-approve", title: "Kids approve", subtitle: "Family plates that disappear", layout: "grid", stories: comfort },
    { key: "spicy-heat", title: "Bring the heat", subtitle: "For spice lovers", layout: "grid", stories: street },
    { key: "budget-plates", title: "Budget plates", subtitle: "Big taste, smart spend", layout: "grid", stories: quick },
    { key: "pantry-raid", title: "Pantry raid", subtitle: "Cook with what you have", layout: "grid", stories: newest },
    { key: "grill-smoke", title: "Grill & smoke", subtitle: "Fire, char and aroma", layout: "grid", stories: weekend },
    { key: "baking-lab", title: "Baking lab", subtitle: "Breads, cakes and pastry", layout: "grid", stories: dessert },
    { key: "soup-season", title: "Soup season", subtitle: "Bowls that hug back", layout: "grid", stories: comfort },
    { key: "salad-bowl", title: "Salad bowl", subtitle: "Crunch, colour, freshness", layout: "grid", stories: healthy },
    { key: "sauce-masters", title: "Sauce masters", subtitle: "The secret is in the sauce", layout: "compact", stories: mostRead },
    { key: "global-table", title: "Global table", subtitle: "Flavours from every corner", layout: "grid", stories: trending },
    { key: "kenyan-classics", title: "Kenyan classics", subtitle: "Home favourites, elevated", layout: "grid", stories: newest },
    { key: "ugali-and-more", title: "Staples & sides", subtitle: "The plates beside the main", layout: "grid", stories: quick },
    { key: "tea-time", title: "Tea time treats", subtitle: "Bites with your chai", layout: "grid", stories: dessert },
    { key: "late-night", title: "Late-night cravings", subtitle: "When the kitchen calls at 11", layout: "compact", stories: street },
    { key: "date-night", title: "Date-night dinner", subtitle: "Impress without stress", layout: "lead", stories: chefPicks },
    { key: "party-platters", title: "Party platters", subtitle: "Shareable and stunning", layout: "grid", stories: weekend },
    { key: "slow-cook", title: "Slow & low", subtitle: "Patience pays in flavour", layout: "grid", stories: comfort },
    { key: "air-fryer", title: "Crispy shortcuts", subtitle: "Modern tools, classic taste", layout: "grid", stories: quick },
    { key: "vegan-forward", title: "Plant forward", subtitle: "Vegetables in the spotlight", layout: "grid", stories: healthy },
    { key: "protein-packed", title: "Protein packed", subtitle: "Fuel for busy days", layout: "grid", stories: dinner },
    { key: "five-ingredient", title: "Five-ingredient magic", subtitle: "Minimal list, maximum joy", layout: "grid", stories: quick },
    { key: "make-ahead", title: "Make-ahead stars", subtitle: "Prep now, relax later", layout: "grid", stories: mostRead },
    { key: "leftover-love", title: "Leftover love", subtitle: "Second-day brilliance", layout: "compact", stories: newest },
    { key: "picnic-pack", title: "Picnic pack", subtitle: "Travel-friendly delicious", layout: "grid", stories: street },
    { key: "rainy-day", title: "Rainy-day cooking", subtitle: "Stay in, cook something good", layout: "grid", stories: comfort },
    { key: "celebration-cakes", title: "Celebration cakes", subtitle: "Birthdays and big moments", layout: "grid", stories: dessert },
    { key: "sizzling-skillet", title: "Sizzling skillet", subtitle: "One pan, full flavour", layout: "grid", stories: dinner },
    { key: "heritage-recipes", title: "Heritage recipes", subtitle: "Passed down, still loved", layout: "lead", stories: chefPicks },
    { key: "new-on-the-menu", title: "New on the menu", subtitle: "Latest from recipe chefs", layout: "grid", stories: newest },
    { key: "editor-shortlist", title: "Editor shortlist", subtitle: "Curated by the food desk", layout: "compact", stories: trending },
    { key: "must-try-now", title: "Must-try now", subtitle: "Don't scroll past these", layout: "lead", stories: mostRead.slice(0, 6) },
    { key: "yummy-roundup", title: "Yummy roundup", subtitle: "A full plate of favourites", layout: "grid", stories: trending },
  ];

  // Drop empty sections so the page stays dense and appetising
  return sections.filter((s) => s.stories && s.stories.length > 0);
}

export async function listAllRecipes(limit = 36): Promise<RecipeCard[]> {
  return queryRecipes(`order by coalesce(a.published_at, a.created_at) desc`, limit);
}

/**
 * Homepage recipe strip — round-robin: the newest pool is rotated every 30 minutes
 * so every recipe gets visible over time (no hardcoded picks).
 */
export async function listHomeRecipes(limit = 8): Promise<RecipeCard[]> {
  const pool = await queryRecipes(`order by coalesce(a.published_at, a.created_at) desc`, 24);
  if (!pool.length) return [];
  const bucket = Math.floor(Date.now() / (30 * 60 * 1000));
  const start = bucket % pool.length;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)];
  return rotated.slice(0, Math.max(1, Math.min(12, limit)));
}

