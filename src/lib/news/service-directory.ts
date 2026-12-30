/**
 * Explore All Services directory (strategy section 3).
 *
 * Pure: takes the admin-enabled nav links and groups them. It never removes or
 * hides a service on its own: only the admin's enable/disable settings decide
 * what is listed (strategy: personalisation must not override admin availability).
 */

export const SERVICE_CATEGORIES = [
  "News and discovery",
  "Community",
  "Work and careers",
  "Business",
  "Learning",
  "Lifestyle",
  "Entertainment",
  "More services",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export type ServiceLink = {
  href: string;
  label: string;
  icon?: string | null;
};

export type ServiceEntry = ServiceLink & { category: ServiceCategory; status?: string; keywords?: string };

const BY_HREF: Record<string, ServiceCategory> = {
  "/discover": "News and discovery",
  "/headlines": "News and discovery",
  "/section": "News and discovery",
  "/news": "News and discovery",
  "/search": "News and discovery",
  "/reporters": "Community",
  "/open-feed": "Community",
  "/community": "Community",
  "/hope": "Community",
  "/heartbridge": "Community",
  "/events": "Community",
  "/jobs": "Work and careers",
  "/careers": "Work and careers",
  "/career-resources": "Work and careers",
  "/services": "Work and careers",
  "/seeker": "Work and careers",
  "/directory": "Business",
  "/business": "Business",
  "/promote": "Business",
  "/advertise": "Business",
  "/courses": "Learning",
  "/quiz": "Learning",
  "/tools": "Learning",
  "/predictions": "Entertainment",
  "/entertainment": "Entertainment",
  "/recipes": "Lifestyle",
};

/** Maps a nav href to its directory category. Unknown hrefs go to "More services". */
export function categoriseService(href: string): ServiceCategory {
  const h = String(href || "");
  if (BY_HREF[h]) return BY_HREF[h];
  const first = "/" + (h.split("/")[1] || "");
  return BY_HREF[first] ?? "More services";
}

const SKIP = new Set(["/", "/more", ""]);

/**
 * Builds the directory from links the server already filtered for enabled services.
 * Duplicates (the same href in the top and footer navs) appear once.
 */
export function buildServiceDirectory(links: readonly ServiceLink[]): ServiceEntry[] {
  const seen = new Set<string>();
  const out: ServiceEntry[] = [];
  for (const l of links) {
    const href = String(l?.href || "").trim();
    const label = String(l?.label || "").trim();
    if (!href || !label || SKIP.has(href) || seen.has(href)) continue;
    seen.add(href);
    out.push({ href, label, icon: l.icon ?? null, category: categoriseService(href) });
  }
  return out;
}

/** Groups entries by category in the fixed category order. Empty groups are dropped. */
export function groupServices(entries: readonly ServiceEntry[]): { category: ServiceCategory; items: ServiceEntry[] }[] {
  return SERVICE_CATEGORIES.map((category) => ({
    category,
    items: entries.filter((e) => e.category === category),
  })).filter((g) => g.items.length > 0);
}

/** Case-insensitive search across label, href and category. Empty query returns all. */
const SYNONYMS: readonly (readonly string[])[] = [
  ["job", "career", "work", "vacancy", "employment"],
  ["event", "ticket", "concert", "conference"],
  ["cv", "resume"],
  ["recipe", "food", "cooking", "kitchen"],
  ["shop", "market", "product", "buy", "sell"],
  ["course", "learn", "training", "education"],
  ["tender", "procurement", "bid"],
];

/** One edit apart (insert, delete, replace or swapped neighbours). */
function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

/** Direct matches first; only when there are none, try related words and small typos. */
export function searchServices(entries: readonly ServiceEntry[], query: string): ServiceEntry[] {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [...entries];
  const hay = (e: ServiceEntry) => `${e.label} ${e.href} ${e.category} ${e.keywords || ""}`.toLowerCase();
  const direct = entries.filter((e) => hay(e).includes(q));
  if (direct.length) return direct;
  const terms = q.split(/\s+/).filter((t) => t.length > 1);
  return entries.filter((e) => {
    const words = hay(e).split(/[^a-z0-9]+/).filter(Boolean);
    return terms.length > 0 && terms.every((t) => {
      const same = SYNONYMS.find((g) => g.some((w) => t === w || t === `${w}s`)) ?? [t];
      return same.some((w) => words.some((h) => h === w || h === `${w}s` || (w.length >= 4 && nearly(w, h))));
    });
  });
}

/** Add admin status and search words; retired services leave the directory. */
export function applyServiceMeta(
  entries: readonly ServiceEntry[],
  meta: readonly { href: string; status: string; keywords: string }[],
): ServiceEntry[] {
  const byHref = new Map(meta.map((m) => [m.href, m]));
  return entries
    .map((e) => ({ ...e, status: byHref.get(e.href)?.status, keywords: byHref.get(e.href)?.keywords }))
    .filter((e) => e.status !== "retired");
}
