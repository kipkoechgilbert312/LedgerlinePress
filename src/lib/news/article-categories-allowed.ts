/**
 * MUST match production `articles_category_check` from migration 0074.
 * Do not add politics/football here unless the DB constraint is dropped —
 * production often has not run expand migrations yet.
 */
export const ARTICLE_CATEGORY_FALLBACK = "news";

/** Exact 0074 allow-list (guaranteed on live DB). */
export const DB_SAFE_CATEGORIES = [
  "world", "markets", "culture", "climate", "science", "city",
  "money", "technology", "relationships", "business", "careers",
  "food", "health", "fashion", "family", "travel", "sports",
  "entertainment", "music", "education", "home", "side-hustles",
  "news", "environment", "cars", "digital-tools", "motivation",
  "society", "shopping", "real-estate", "true-stories",
  "human-interest", "digital-marketing", "agriculture",
] as const;

export const ARTICLE_CATEGORIES_ALLOWED = new Set<string>(DB_SAFE_CATEGORIES);

/** Map common desk/admin labels → a safe 0074 slug. */
const CATEGORY_ALIASES: Record<string, string> = {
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
  gadgets: "technology",
};

/** Normalize so inserts never violate articles_category_check (0074). */
export function sanitizeArticleCategory(raw: string | undefined | null): string {
  let s = String(raw || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  if (!s) return ARTICLE_CATEGORY_FALLBACK;
  if (CATEGORY_ALIASES[s]) s = CATEGORY_ALIASES[s];
  if (ARTICLE_CATEGORIES_ALLOWED.has(s)) return s;
  // Last resort: never return an unsafe slug
  return ARTICLE_CATEGORY_FALLBACK;
}
