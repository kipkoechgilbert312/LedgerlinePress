/** Server-only: recipe switch, author submission and public recipe listing. */
import { getSql } from "@/lib/db";
import { validateRecipeDraft, recipePayload, recipeBody, RECIPE_SORT_SQL, type RecipeSort } from "./recipe-programme";

const AUTHOR_ROLES = new Set(["author", "columnist", "specialist", "recipe_chef", "editor", "admin", "super_admin"]);
const STAFF_ROLES = new Set(["admin", "super_admin", "editor"]);

const text = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
};

async function roleOf(userId: string): Promise<string> {
  const sql = await getSql();
  const rows = await sql.query(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text((rows[0] as any)?.role).toLowerCase();
}

export async function getRecipeProgramme() {
  try {
    const sql = await getSql();
    const rows = await sql.query(`select recipes_for_authors_enabled from site_settings where id = 1`);
    return { authorRecipesEnabled: (rows[0] as any)?.recipes_for_authors_enabled === true };
  } catch {
    return { authorRecipesEnabled: false };
  }
}

export async function setRecipeProgramme(actorId: string, enabled: boolean) {
  if (!actorId) throw new Error("Sign in required.");
  if (!STAFF_ROLES.has(await roleOf(actorId))) throw new Error("Not authorised.");
  const sql = await getSql();
  await sql.query(`update site_settings set recipes_for_authors_enabled = $1 where id = 1`, [enabled === true]);
  return { authorRecipesEnabled: enabled === true };
}

/** Author submission. Uses the same story pipeline as articles, with the recipe post format. */
export async function submitAuthorRecipe(userId: string, raw: Record<string, unknown>) {
  if (!userId) throw new Error("Sign in to submit a recipe.");
  const settings = await getRecipeProgramme();
  if (!settings.authorRecipesEnabled) throw new Error("Recipe submissions are not open for authors yet.");
  if (!AUTHOR_ROLES.has(await roleOf(userId))) {
    throw new Error("Recipes are for author accounts. Apply to write first.");
  }
  const checked = validateRecipeDraft(raw);
  if (!checked.ok) throw new Error(checked.errors.join(" "));
  const d = checked.value;
  const { saveStory } = await import("./store.server");
  const id = await saveStory(userId, {
    id: "",
    title: d.title,
    dek: d.dek,
    body: recipeBody(d),
    category: d.category,
    submit: d.submit,
    photos: [d.coverUrl],
    postFormat: "recipe",
    recipe: recipePayload(d),
    tags: "recipe",
  });
  return { ok: true, id, status: d.submit ? "submitted" : "draft" };
}

export async function listPublicRecipes(sort: RecipeSort, limit = 24) {
  const sql = await getSql();
  const n = Math.min(60, Math.max(1, num(limit) || 24));
  const rows = await sql.query(
    `select a.id, a.slug, a.title, a.dek, a.category, a.views, a.photos, a.recipe_json,
            to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
            coalesce(nullif(p.display_name, ''), 'Staff') as author_name,
            (select count(*)::int from likes l where l.article_id = a.id) as likes
     from articles a
     left join profiles p on p.user_id = a.author_id
     where a.post_format = 'recipe' and a.status in ('approved','published','live')
     order by ${RECIPE_SORT_SQL[sort]}
     limit $1`,
    [n],
  );
  return (rows as any[]).map((r) => {
    let cover = "";
    try {
      const p = typeof r.photos === "string" ? JSON.parse(r.photos || "[]") : r.photos;
      if (Array.isArray(p) && p.length) cover = text(p[0]);
    } catch {
      cover = "";
    }
    let meta: any = {};
    try {
      meta = typeof r.recipe_json === "string" ? JSON.parse(r.recipe_json || "{}") : r.recipe_json || {};
    } catch {
      meta = {};
    }
    return {
      id: text(r.id),
      slug: text(r.slug),
      title: text(r.title),
      dek: text(r.dek),
      category: text(r.category),
      cover,
      views: num(r.views),
      likes: num(r.likes),
      publishedOn: text(r.published_on),
      authorName: text(r.author_name),
      totalTimeMin: num(meta?.totalTimeMin) || num(meta?.prepTimeMin) + num(meta?.cookTimeMin),
      servings: num(meta?.servings),
      difficulty: text(meta?.difficulty),
    };
  });
}
