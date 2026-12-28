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

export type ServiceEntry = ServiceLink & { category: ServiceCategory };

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
export function searchServices(entries: readonly ServiceEntry[], query: string): ServiceEntry[] {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [...entries];
  return entries.filter(
    (e) => e.label.toLowerCase().includes(q) || e.href.toLowerCase().includes(q) || e.category.toLowerCase().includes(q),
  );
}
