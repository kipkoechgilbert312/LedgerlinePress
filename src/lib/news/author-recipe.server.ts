/**
 * Author recipe submit / draft save.
 * Writes post_format = 'recipe' + recipe_json + recipe category, then the normal
 * desk review flow (draft → pending → approved / published) applies.
 */
import { getSql } from "@/lib/db";
import { parseRecipe, validateRecipeForPublish } from "./recipes";
import { assertAuthorDailyLimit } from "./author-daily-limit.server";

function text(v: unknown) {
  return v == null ? "" : String(v);
}

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
}

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "recipe"
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

export type AuthorRecipeInput = {
  id?: string;
  title: string;
  dek?: string;
  categorySlug?: string;
  photos?: string[];
  status?: "draft" | "pending";
  recipe?: unknown;
};

export async function submitAuthorRecipe(userId: string, input: AuthorRecipeInput) {
  const statusIn = input.status === "draft" ? "draft" : "pending";
  const title = text(input.title).trim().slice(0, 300);
  const dek = text(input.dek).trim().slice(0, 400);
  const photos = (Array.isArray(input.photos) ? input.photos : []).map(text).filter(Boolean).slice(0, 6);
  const recipe = parseRecipe(input.recipe);
  const categorySlug = text(input.categorySlug).trim().toLowerCase().slice(0, 40);

  if (!title) throw new Error("Recipe title required");

  if (statusIn === "pending") {
    const v = validateRecipeForPublish(recipe, { title, imageCount: photos.length, description: dek });
    const errors = v.issues.filter((i) => i.severity === "error").map((i) => i.message);
    if (errors.length) throw new Error(errors.join(" "));
    if (!categorySlug) throw new Error("Choose a recipe category before submitting.");
  }

  const sql = await getSql();

  // Validate category against the admin-managed list (never trust the client)
  let cat = "";
  if (categorySlug) {
    try {
      const rows = await sql`select slug from recipe_categories where slug = ${categorySlug} and enabled = true limit 1`;
      cat = rows[0] ? categorySlug : "";
    } catch {
      cat = "";
    }
  }

  const quota =
    statusIn === "draft"
      ? null
      : await assertAuthorDailyLimit(userId);

  const cover = photos[0] || "";
  const photosJson = JSON.stringify(photos);
  const recipeJson = JSON.stringify(recipe);
  const body = dek ? `<p>${escapeHtml(dek)}</p>` : "";
  const existingId = text(input.id);

  if (existingId) {
    const rows = await sql`select id, author_id, status from articles where id = ${existingId} limit 1`;
    const row = rows?.[0];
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
    return { ok: true, id: existingId, status: statusIn, dailyLimit: quota?.limit ?? null };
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
  return { ok: true, id: articleId, slug, status: statusIn, dailyLimit: quota?.limit ?? null };
}
