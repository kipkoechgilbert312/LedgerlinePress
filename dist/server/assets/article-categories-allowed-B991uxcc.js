//#region src/lib/news/article-categories-allowed.ts
/**
* MUST match production `articles_category_check` from migration 0074.
* Do not add politics/football here unless the DB constraint is dropped —
* production often has not run expand migrations yet.
*/
var ARTICLE_CATEGORY_FALLBACK = "news";
var ARTICLE_CATEGORIES_ALLOWED = /* @__PURE__ */ new Set([
	"world",
	"markets",
	"culture",
	"climate",
	"science",
	"city",
	"money",
	"technology",
	"relationships",
	"business",
	"careers",
	"food",
	"health",
	"fashion",
	"family",
	"travel",
	"sports",
	"entertainment",
	"music",
	"education",
	"home",
	"side-hustles",
	"news",
	"environment",
	"cars",
	"digital-tools",
	"motivation",
	"society",
	"shopping",
	"real-estate",
	"true-stories",
	"human-interest",
	"digital-marketing",
	"agriculture"
]);
/** Map common desk/admin labels → a safe 0074 slug. */
var CATEGORY_ALIASES = {
	politics: "news",
	football: "sports",
	soccer: "sports",
	counties: "city",
	kenya: "news",
	national: "news",
	international: "world",
	lifestyle: "culture",
	opinion: "culture",
	analysis: "business",
	features: "culture",
	investigations: "news",
	economy: "markets",
	tech: "technology",
	religion: "society",
	crime: "news",
	weather: "climate",
	general: "news",
	hope: "human-interest",
	community: "society",
	career: "careers",
	jobs: "careers",
	job: "careers",
	foodie: "food",
	recipe: "food",
	recipes: "food",
	fashionista: "fashion",
	travelogue: "travel",
	sport: "sports",
	entertainment: "entertainment",
	edu: "education",
	agri: "agriculture",
	farming: "agriculture",
	property: "real-estate",
	housing: "real-estate",
	love: "relationships",
	dating: "relationships",
	finance: "money",
	"personal-finance": "money",
	ai: "technology",
	gadgets: "technology"
};
/** Normalize so inserts never violate articles_category_check (0074). */
function sanitizeArticleCategory(raw) {
	let s = String(raw || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
	if (!s) return ARTICLE_CATEGORY_FALLBACK;
	if (CATEGORY_ALIASES[s]) s = CATEGORY_ALIASES[s];
	if (ARTICLE_CATEGORIES_ALLOWED.has(s)) return s;
	return ARTICLE_CATEGORY_FALLBACK;
}
//#endregion
export { sanitizeArticleCategory };

//# sourceMappingURL=article-categories-allowed-B991uxcc.js.map