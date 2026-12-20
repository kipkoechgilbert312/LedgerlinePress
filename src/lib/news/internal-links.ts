/**
 * Pure internal-linking rules. No framework or database imports, so the
 * ranking and link text can be unit tested.
 */

export type LinkableService = { slug: string; title: string; category?: string; featured?: boolean; summary?: string };

/** Related services: same category first, then featured, then catalogue order. Never the current service. */
export function rankRelatedServices<T extends LinkableService>(all: T[], currentSlug: string, category: string, limit = 4): T[] {
  return all
    .filter((s) => s.slug && s.slug !== currentSlug)
    .map((s, index) => ({ s, index }))
    .sort(
      (a, b) =>
        Number(b.s.category === category && !!category) - Number(a.s.category === category && !!category) ||
        Number(!!b.s.featured) - Number(!!a.s.featured) ||
        a.index - b.index,
    )
    .slice(0, Math.max(0, limit))
    .map((x) => x.s);
}

/** Descriptive link text: never a bare "click here" or "read more". */
export function topicLinkText(category: string): string {
  const c = String(category || "").trim();
  return c ? `More ${c} stories` : "More stories";
}

export function authorLinkText(name: string, handle: string): string {
  const who = String(name || handle || "").trim();
  return who ? `More from ${who}` : "More from this author";
}

/**
 * Tag slug. Must match ll_sync_article_tags in migration 0210: lowercase,
 * runs of non-alphanumerics become "-", trimmed, at most 40 characters.
 */
export function tagSlug(raw: string): string {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

export type ListingRef = { type: "event" | "job" | "business"; key: string };

/**
 * Reads a pasted public link to an event, job or business.
 * Accepts a full URL or a path. Returns null for anything else.
 */
export function parseListingUrl(input: string): ListingRef | null {
  const raw = String(input || "").trim();
  if (!raw) return null;
  let path = raw;
  try {
    path = new URL(raw).pathname;
  } catch {
    path = raw.startsWith("/") ? raw.split(/[?#]/)[0] : "";
  }
  const m = /^\/(event|jobs|companies)\/([A-Za-z0-9._~-]{1,120})\/?$/.exec(path);
  if (!m) return null;
  const type = m[1] === "event" ? "event" : m[1] === "jobs" ? "job" : "business";
  return { type, key: m[2] };
}
