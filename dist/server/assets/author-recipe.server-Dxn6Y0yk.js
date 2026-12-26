import { a as getSql } from "./db-dKBOLXm0.js";
import { assertAuthorDailyLimit } from "./author-daily-limit.server-BaJcYctM.js";
import { i as parseRecipe, o as validateRecipeForPublish } from "./recipes-Dvzm0NIU.js";
//#region src/lib/news/author-recipe.server.ts
/**
* Author recipe submit / draft save.
* Writes post_format = 'recipe' + recipe_json + recipe category, then the normal
* desk review flow (draft → pending → approved / published) applies.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function newId() {
	return Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
}
function slugify(s) {
	return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "recipe";
}
function escapeHtml(s) {
	return s.replace(/[&<>"']/g, (c) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[c]);
}
async function submitAuthorRecipe(userId, input) {
	const statusIn = input.status === "draft" ? "draft" : "pending";
	const title = text(input.title).trim().slice(0, 300);
	const dek = text(input.dek).trim().slice(0, 400);
	const photos = (Array.isArray(input.photos) ? input.photos : []).map(text).filter(Boolean).slice(0, 6);
	const recipe = parseRecipe(input.recipe);
	const categorySlug = text(input.categorySlug).trim().toLowerCase().slice(0, 40);
	if (!title) throw new Error("Recipe title required");
	if (statusIn === "pending") {
		const errors = validateRecipeForPublish(recipe, {
			title,
			imageCount: photos.length,
			description: dek
		}).issues.filter((i) => i.severity === "error").map((i) => i.message);
		if (errors.length) throw new Error(errors.join(" "));
		if (!categorySlug) throw new Error("Choose a recipe category before submitting.");
	}
	const sql = await getSql();
	let cat = "";
	if (categorySlug) try {
		cat = (await sql`select slug from recipe_categories where slug = ${categorySlug} and enabled = true limit 1`)[0] ? categorySlug : "";
	} catch {
		cat = "";
	}
	const quota = statusIn === "draft" ? null : await assertAuthorDailyLimit(userId);
	const cover = photos[0] || "";
	const photosJson = JSON.stringify(photos);
	const recipeJson = JSON.stringify(recipe);
	const body = dek ? `<p>${escapeHtml(dek)}</p>` : "";
	const existingId = text(input.id);
	if (existingId) {
		const row = (await sql`select id, author_id, status from articles where id = ${existingId} limit 1`)?.[0];
		if (!row || text(row.author_id) !== userId) throw new Error("Recipe not found");
		await sql`
      update articles set
        title = ${title},
        dek = ${dek},
        body = ${body},
        body_html = ${body},
        cover_url = ${cover},
        status = ${statusIn},
        category = 'food',
        photos = ${photosJson}::jsonb,
        post_format = 'recipe',
        recipe_json = ${recipeJson}::jsonb,
        recipe_category_slug = ${cat},
        updated_at = now()
      where id = ${existingId} and author_id = ${userId}
    `;
		return {
			ok: true,
			id: existingId,
			status: statusIn,
			dailyLimit: quota?.limit ?? null
		};
	}
	const articleId = newId();
	const slug = `${slugify(title)}-${articleId.slice(0, 6)}`;
	await sql`
    insert into articles (
      id, slug, title, dek, body, body_html, cover_url, status, author_id,
      category, photos, post_format, recipe_json, recipe_category_slug, created_at, updated_at
    ) values (
      ${articleId}, ${slug}, ${title}, ${dek}, ${body}, ${body}, ${cover}, ${statusIn}, ${userId},
      'food', ${photosJson}::jsonb, 'recipe', ${recipeJson}::jsonb, ${cat}, now(), now()
    )
  `;
	return {
		ok: true,
		id: articleId,
		slug,
		status: statusIn,
		dailyLimit: quota?.limit ?? null
	};
}
//#endregion
export { submitAuthorRecipe };

//# sourceMappingURL=author-recipe.server-Dxn6Y0yk.js.map