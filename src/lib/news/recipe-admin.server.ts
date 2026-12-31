/**
 * Admin: recipe categories CRUD + list pending recipe articles for approval.
 */
import { getSql } from "@/lib/db";
import { parseRecipe } from "./recipes";

export type RecipeCategory = {
  id: string;
  slug: string;
  label: string;
  description: string;
  sort_order: number;
  enabled: boolean;
  seo_title: string;
  seo_description: string;
};

async function ensureCategories() {
  const sql = await getSql();
  await sql.query(`create table if not exists recipe_categories (id text primary key, slug text not null unique, label text not null, description text not null default '', sort_order int not null default 100, enabled boolean not null default true, seo_title text not null default '', seo_description text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now())`);
}

export async function listRecipeCategories(all = false): Promise<RecipeCategory[]> {
  await ensureCategories();
  const sql = await getSql();
  try {
    const rows = all
      ? await sql`select * from recipe_categories order by sort_order, label`
      : await sql`select * from recipe_categories where enabled = true order by sort_order, label`;
    return (rows || []).map((r: any) => ({
      id: String(r.id),
      slug: String(r.slug),
      label: String(r.label),
      description: String(r.description || ""),
      sort_order: Number(r.sort_order || 100),
      enabled: r.enabled !== false,
      seo_title: String(r.seo_title || ""),
      seo_description: String(r.seo_description || ""),
    }));
  } catch (e) {
    if (all) throw e;
    return [];
  }
}

export async function saveRecipeCategory(input: {
  id?: string;
  slug: string;
  label: string;
  description?: string;
  sortOrder?: number;
  enabled?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}): Promise<{ ok: boolean; id: string }> {
  await ensureCategories();
  const sql = await getSql();
  const id = String(input.id || `rc_${Date.now().toString(36)}`);
  const slug = String(input.slug || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  if (!slug || !input.label) throw new Error("Slug and label required");
  await sql`
    insert into recipe_categories (id, slug, label, description, sort_order, enabled, seo_title, seo_description, updated_at)
    values (
      ${id}, ${slug}, ${input.label}, ${input.description || ""},
      ${input.sortOrder ?? 100}, ${input.enabled !== false},
      ${input.seoTitle || ""}, ${input.seoDescription || ""}, now()
    )
    on conflict (id) do update set
      slug = excluded.slug,
      label = excluded.label,
      description = excluded.description,
      sort_order = excluded.sort_order,
      enabled = excluded.enabled,
      seo_title = excluded.seo_title,
      seo_description = excluded.seo_description,
      updated_at = now()
  `;
  return { ok: true, id };
}

export async function deleteRecipeCategory(id: string): Promise<{ ok: boolean }> {
  const sql = await getSql();
  await sql`delete from recipe_categories where id = ${id}`;
  return { ok: true };
}

export async function listPendingRecipes(limit = 40): Promise<any[]> {
  const sql = await getSql();
  try {
    const rows = await sql`
      select a.id, a.slug, a.title, a.status, a.category, a.recipe_category_slug,
             a.created_at, a.updated_at, a.author_id,
             coalesce(p.display_name, p.handle, 'Author') as author_name
      from articles a
      left join profiles p on p.user_id = a.author_id
      where coalesce(a.post_format, 'article') = 'recipe'
        and a.status in ('pending', 'revision', 'review', 'submitted', 'under_review', 'draft')
      order by a.updated_at desc
      limit ${Math.min(100, Math.max(1, limit))}
    `;
    return rows || [];
  } catch {
    return [];
  }
}

export async function listPublishedRecipesAdmin(limit = 50): Promise<any[]> {
  const sql = await getSql();
  try {
    const rows = await sql`
      select a.id, a.slug, a.title, a.status, a.category, a.recipe_category_slug,
             a.published_at, a.views, a.likes,
             coalesce(p.display_name, p.handle, 'Author') as author_name
      from articles a
      left join profiles p on p.user_id = a.author_id
      where coalesce(a.post_format, 'article') = 'recipe'
        and a.status in ('approved', 'published', 'live')
      order by coalesce(a.published_at, a.created_at) desc
      limit ${Math.min(100, Math.max(1, limit))}
    `;
    return rows || [];
  } catch {
    return [];
  }
}

export async function setRecipeStatus(input: {
  id: string;
  status: string;
  recipeCategorySlug?: string;
  category?: string;
}): Promise<{ ok: boolean }> {
  const sql = await getSql();
  const status = String(input.status || "").toLowerCase();
  const allowed = new Set([
    "draft",
    "pending",
    "under_review",
    "revision",
    "approved",
    "published",
    "rejected",
    "archived",
  ]);
  if (!allowed.has(status)) throw new Error("Invalid status");
  if (status === "approved" || status === "published") {
    // Structured check before a recipe goes live: it needs real ingredients and method steps.
    const [row] = await sql`select recipe_json from articles where id = ${input.id} and coalesce(post_format, 'article') = 'recipe' limit 1`;
    if (!row) throw new Error("Recipe not found.");
    const recipe = parseRecipe(row.recipe_json);
    const missing: string[] = [];
    if (!recipe.ingredients.filter(Boolean).length) missing.push("ingredients");
    if (!recipe.steps.filter(Boolean).length) missing.push("method steps");
    if (missing.length) throw new Error(`Add ${missing.join(" and ")} before publishing this recipe.`);
    await sql`
      update articles set
        status = ${status === "approved" ? "published" : status},
        published_at = coalesce(published_at, now()),
        recipe_category_slug = coalesce(nullif(${input.recipeCategorySlug || ""}, ''), recipe_category_slug),
        category = coalesce(nullif(${input.category || ""}, ''), category),
        updated_at = now()
      where id = ${input.id} and coalesce(post_format, 'article') = 'recipe'
    `;
  } else {
    await sql`
      update articles set
        status = ${status},
        recipe_category_slug = coalesce(nullif(${input.recipeCategorySlug || ""}, ''), recipe_category_slug),
        category = coalesce(nullif(${input.category || ""}, ''), category),
        updated_at = now()
      where id = ${input.id} and coalesce(post_format, 'article') = 'recipe'
    `;
  }
  return { ok: true };
}

export async function updateRecipeMeta(input: {
  id: string;
  title?: string;
  category?: string;
  recipeCategorySlug?: string;
  clearCategory?: boolean;
  dek?: string;
}): Promise<{ ok: boolean }> {
  const sql = await getSql();
  const clear = input.clearCategory === true;
  await sql`
    update articles set
      title = coalesce(nullif(${input.title || ""}, ''), title),
      dek = coalesce(nullif(${input.dek || ""}, ''), dek),
      category = coalesce(nullif(${input.category || ""}, ''), category),
      recipe_category_slug = case when ${clear} then null else coalesce(nullif(${input.recipeCategorySlug || ""}, ''), recipe_category_slug) end,
      updated_at = now()
    where id = ${input.id} and coalesce(post_format, 'article') = 'recipe'
  `;
  return { ok: true };
}
