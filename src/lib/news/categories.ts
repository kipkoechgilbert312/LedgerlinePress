/**
 * Site sections (categories) — fully admin-managed via site_settings.allowed_categories.
 * JSON shape: [{ "slug": "world", "label": "World" }, ...]
 * If empty / invalid, DEFAULT_CATEGORIES is used as fallback only (never the only source of truth in production).
 */
import { getSql } from "@/lib/db";

export type SiteCategory = { slug: string; label: string };

/** Fallback when the admin has not configured categories yet. */
export const DEFAULT_CATEGORIES: SiteCategory[] = [
  { slug: "news", label: "News" },
  { slug: "business", label: "Business" },
  { slug: "politics", label: "Politics" },
  { slug: "world", label: "World" },
  { slug: "local", label: "Local" },
  { slug: "sports", label: "Sports" },
  { slug: "technology", label: "Technology" },
  { slug: "entertainment", label: "Entertainment" },
  { slug: "health", label: "Health" },
  { slug: "education", label: "Education" },
  { slug: "culture", label: "Culture" },
  { slug: "city", label: "City / Counties" },
  { slug: "markets", label: "Markets" },
  { slug: "environment", label: "Environment" },
  { slug: "food", label: "Food" },
  { slug: "careers", label: "Careers" },
];

function slugify(raw: string): string {
  return String(raw || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

/** Parse admin JSON: accepts [{slug,label}] or ["slug"] or ["slug:Label"]. */
export function parseCategoriesJson(raw: unknown): SiteCategory[] {
  if (raw == null || raw === "") return [];
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed) || parsed.length === 0) return [];
  const out: SiteCategory[] = [];
  const seen = new Set<string>();
  for (const item of parsed) {
    let slug = "";
    let label = "";
    if (typeof item === "string") {
      const parts = item.split(":");
      slug = slugify(parts[0] || "");
      label = (parts[1] || parts[0] || "").trim();
    } else if (item && typeof item === "object") {
      const o = item as Record<string, any>;
      slug = slugify(String(o.slug || o.id || ""));
      label = String(o.label || o.name || o.title || slug).trim();
    }
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push({ slug, label: label || slug });
  }
  return out;
}

export function categoriesOrDefault(raw: unknown): SiteCategory[] {
  const parsed = parseCategoriesJson(raw);
  return parsed.length ? parsed : DEFAULT_CATEGORIES;
}

/** Load categories from site_settings (admin-managed). */
export async function getSiteCategories(): Promise<SiteCategory[]> {
  try {
    const sql = await getSql();
    const rows = await sql`select allowed_categories from site_settings where id = 1`;
    return categoriesOrDefault(rows[0]?.allowed_categories);
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function categoryLabelOf(categories: SiteCategory[], slug: string): string {
  return categories.find((c) => c.slug === slug)?.label ?? slug;
}

export function isValidCategory(categories: SiteCategory[], slug: string): boolean {
  return categories.some((c) => c.slug === slug);
}

/**
 * Prepares the admin's category list for saving. The list is checked and cleaned first, so a long
 * list is never cut off into broken JSON (which would silently bring back the default categories).
 * An empty list is stored as "[]", which means the defaults.
 */
export function categoriesForSave(raw: unknown): string {
  const parsed = parseCategoriesJson(raw);
  const json = JSON.stringify(parsed);
  if (json.length > 20000) throw new Error("The category list is too long. Remove some categories and save again.");
  return json;
}
