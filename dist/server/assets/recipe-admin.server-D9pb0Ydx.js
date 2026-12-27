import { a as getSql } from "./db-BSqunP1P.js";
//#region src/lib/news/recipe-admin.server.ts
/**
* Admin: recipe categories CRUD + list pending recipe articles for approval.
*/
async function ensureCategories() {
	await (await getSql()).query(`create table if not exists recipe_categories (id text primary key, slug text not null unique, label text not null, description text not null default '', sort_order int not null default 100, enabled boolean not null default true, seo_title text not null default '', seo_description text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now())`);
}
async function listRecipeCategories(all = false) {
	await ensureCategories();
	const sql = await getSql();
	try {
		return ((all ? await sql`select * from recipe_categories order by sort_order, label` : await sql`select * from recipe_categories where enabled = true order by sort_order, label`) || []).map((r) => ({
			id: String(r.id),
			slug: String(r.slug),
			label: String(r.label),
			description: String(r.description || ""),
			sort_order: Number(r.sort_order || 100),
			enabled: r.enabled !== false,
			seo_title: String(r.seo_title || ""),
			seo_description: String(r.seo_description || "")
		}));
	} catch (e) {
		if (all) throw e;
		return [];
	}
}
async function saveRecipeCategory(input) {
	await ensureCategories();
	const sql = await getSql();
	const id = String(input.id || `rc_${Date.now().toString(36)}`);
	const slug = String(input.slug || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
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
	return {
		ok: true,
		id
	};
}
async function deleteRecipeCategory(id) {
	await (await getSql())`delete from recipe_categories where id = ${id}`;
	return { ok: true };
}
async function listPendingRecipes(limit = 40) {
	const sql = await getSql();
	try {
		return await sql`
      select a.id, a.slug, a.title, a.status, a.category, a.recipe_category_slug,
             a.created_at, a.updated_at, a.author_id,
             coalesce(p.display_name, p.handle, 'Author') as author_name
      from articles a
      left join profiles p on p.user_id = a.author_id
      where coalesce(a.post_format, 'article') = 'recipe'
        and a.status in ('pending', 'revision', 'review', 'submitted', 'under_review', 'draft')
      order by a.updated_at desc
      limit ${Math.min(100, Math.max(1, limit))}
    ` || [];
	} catch {
		return [];
	}
}
async function listPublishedRecipesAdmin(limit = 50) {
	const sql = await getSql();
	try {
		return await sql`
      select a.id, a.slug, a.title, a.status, a.category, a.recipe_category_slug,
             a.published_at, a.views, a.likes,
             coalesce(p.display_name, p.handle, 'Author') as author_name
      from articles a
      left join profiles p on p.user_id = a.author_id
      where coalesce(a.post_format, 'article') = 'recipe'
        and a.status in ('approved', 'published', 'live')
      order by coalesce(a.published_at, a.created_at) desc
      limit ${Math.min(100, Math.max(1, limit))}
    ` || [];
	} catch {
		return [];
	}
}
async function setRecipeStatus(input) {
	const sql = await getSql();
	const status = String(input.status || "").toLowerCase();
	if (!(/* @__PURE__ */ new Set([
		"draft",
		"pending",
		"under_review",
		"revision",
		"approved",
		"published",
		"rejected",
		"archived"
	])).has(status)) throw new Error("Invalid status");
	if (status === "approved" || status === "published") await sql`
      update articles set
        status = ${status === "approved" ? "published" : status},
        published_at = coalesce(published_at, now()),
        recipe_category_slug = coalesce(nullif(${input.recipeCategorySlug || ""}, ''), recipe_category_slug),
        category = coalesce(nullif(${input.category || ""}, ''), category),
        updated_at = now()
      where id = ${input.id} and coalesce(post_format, 'article') = 'recipe'
    `;
	else await sql`
      update articles set
        status = ${status},
        recipe_category_slug = coalesce(nullif(${input.recipeCategorySlug || ""}, ''), recipe_category_slug),
        category = coalesce(nullif(${input.category || ""}, ''), category),
        updated_at = now()
      where id = ${input.id} and coalesce(post_format, 'article') = 'recipe'
    `;
	return { ok: true };
}
async function updateRecipeMeta(input) {
	await (await getSql())`
    update articles set
      title = coalesce(nullif(${input.title || ""}, ''), title),
      dek = coalesce(nullif(${input.dek || ""}, ''), dek),
      category = coalesce(nullif(${input.category || ""}, ''), category),
      recipe_category_slug = coalesce(nullif(${input.recipeCategorySlug || ""}, ''), recipe_category_slug),
      updated_at = now()
    where id = ${input.id} and coalesce(post_format, 'article') = 'recipe'
  `;
	return { ok: true };
}
//#endregion
export { deleteRecipeCategory, listPendingRecipes, listPublishedRecipesAdmin, listRecipeCategories, saveRecipeCategory, setRecipeStatus, updateRecipeMeta };

//# sourceMappingURL=recipe-admin.server-D9pb0Ydx.js.map