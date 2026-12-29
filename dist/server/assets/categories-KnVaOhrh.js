import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { a as getSql } from "./db-CGL59xec.js";
//#region src/lib/news/categories.ts
/**
* Site sections (categories) — fully admin-managed via site_settings.allowed_categories.
* JSON shape: [{ "slug": "world", "label": "World" }, ...]
* If empty / invalid, DEFAULT_CATEGORIES is used as fallback only (never the only source of truth in production).
*/
var categories_exports = /* @__PURE__ */ __exportAll({
	DEFAULT_CATEGORIES: () => DEFAULT_CATEGORIES,
	categoriesOrDefault: () => categoriesOrDefault,
	getSiteCategories: () => getSiteCategories,
	parseCategoriesJson: () => parseCategoriesJson
});
/** Fallback when the admin has not configured categories yet. */
var DEFAULT_CATEGORIES = [
	{
		slug: "news",
		label: "News"
	},
	{
		slug: "business",
		label: "Business"
	},
	{
		slug: "politics",
		label: "Politics"
	},
	{
		slug: "world",
		label: "World"
	},
	{
		slug: "local",
		label: "Local"
	},
	{
		slug: "sports",
		label: "Sports"
	},
	{
		slug: "technology",
		label: "Technology"
	},
	{
		slug: "entertainment",
		label: "Entertainment"
	},
	{
		slug: "health",
		label: "Health"
	},
	{
		slug: "education",
		label: "Education"
	},
	{
		slug: "culture",
		label: "Culture"
	},
	{
		slug: "city",
		label: "City / Counties"
	},
	{
		slug: "markets",
		label: "Markets"
	},
	{
		slug: "environment",
		label: "Environment"
	},
	{
		slug: "food",
		label: "Food"
	},
	{
		slug: "careers",
		label: "Careers"
	}
];
function slugify(raw) {
	return String(raw || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}
/** Parse admin JSON: accepts [{slug,label}] or ["slug"] or ["slug:Label"]. */
function parseCategoriesJson(raw) {
	if (raw == null || raw === "") return [];
	let parsed = raw;
	if (typeof raw === "string") try {
		parsed = JSON.parse(raw);
	} catch {
		return [];
	}
	if (!Array.isArray(parsed) || parsed.length === 0) return [];
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const item of parsed) {
		let slug = "";
		let label = "";
		if (typeof item === "string") {
			const parts = item.split(":");
			slug = slugify(parts[0] || "");
			label = (parts[1] || parts[0] || "").trim();
		} else if (item && typeof item === "object") {
			const o = item;
			slug = slugify(String(o.slug || o.id || ""));
			label = String(o.label || o.name || o.title || slug).trim();
		}
		if (!slug || seen.has(slug)) continue;
		seen.add(slug);
		out.push({
			slug,
			label: label || slug
		});
	}
	return out;
}
function categoriesOrDefault(raw) {
	const parsed = parseCategoriesJson(raw);
	return parsed.length ? parsed : DEFAULT_CATEGORIES;
}
/** Load categories from site_settings (admin-managed). */
async function getSiteCategories() {
	try {
		return categoriesOrDefault((await (await getSql())`select allowed_categories from site_settings where id = 1`)[0]?.allowed_categories);
	} catch {
		return DEFAULT_CATEGORIES;
	}
}
//#endregion
export { categories_exports as n, DEFAULT_CATEGORIES as t };

//# sourceMappingURL=categories-KnVaOhrh.js.map