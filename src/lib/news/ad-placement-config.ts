/**
 * Placement rules shared by the admin panel, the advertiser dashboard and the server.
 * Pure helpers: safe in the browser and on the server.
 */

/** Keys an admin can attach to a placement. Each one maps to a place on the site. */
export const PLACEMENT_KEYS: { key: string; label: string }[] = [
  { key: "home", label: "Homepage banner" },
  { key: "home_featured", label: "Homepage featured business strip" },
  { key: "story", label: "Story pages" },
  { key: "rail", label: "Story sidebar" },
  { key: "section", label: "Category pages" },
  { key: "community", label: "Community" },
  { key: "jobs", label: "Jobs" },
  { key: "directory", label: "Business directory" },
  { key: "classifieds", label: "Classifieds" },
  { key: "courses", label: "Courses" },
  { key: "events", label: "Events" },
  { key: "sponsored_article", label: "Sponsored article (editor-delivered)" },
  { key: "newsletter", label: "Newsletter (editor-delivered)" },
];

export const FULFILMENT_OPTIONS: { value: "auto" | "editorial"; label: string }[] = [
  { value: "auto", label: "Served automatically on site slots" },
  { value: "editorial", label: "Delivered by our editors (article or newsletter)" },
];

export const EDITORIAL_KEYS = ["sponsored_article", "newsletter"];

export type PlacementRow = {
  id: string;
  name: string;
  description: string;
  placement_keys: string[];
  placement_type: string;
  base_price_cents: number;
  price_per_day_cents: number;
  min_days: number;
  max_days: number;
  premium: boolean;
  enabled: boolean;
  sort_order: number;
  icon: string;
  features: string[];
  fulfilment: "auto" | "editorial";
};

const int = (v: unknown, name: string, min: number, max: number) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < min || n > max) throw new Error(`${name} must be a number from ${min} to ${max}.`);
  return n;
};

/** Checks and cleans one placement. Throws a readable error for anything wrong. */
export function validatePlacement(d: any): PlacementRow {
  const id = String(d?.id || "").trim().toLowerCase();
  if (!/^pl_[a-z0-9_]{2,40}$/.test(id)) throw new Error("Placement id must start with pl_ and use only letters, numbers and underscores.");

  const name = String(d?.name || "").trim();
  if (name.length < 3 || name.length > 80) throw new Error("Name must be 3 to 80 characters.");

  const allowed = new Set(PLACEMENT_KEYS.map((k) => k.key));
  const keys = (Array.isArray(d?.placementKeys) ? d.placementKeys : []).map((k: unknown) => String(k));
  if (!keys.length) throw new Error("Choose at least one place on the site for this placement.");
  const unknown = keys.filter((k: string) => !allowed.has(k));
  if (unknown.length) throw new Error(`Unknown place: ${unknown.join(", ")}.`);

  const fulfilment = d?.fulfilment === "editorial" ? "editorial" : "auto";
  if (fulfilment === "auto" && keys.some((k: string) => EDITORIAL_KEYS.includes(k)))
    throw new Error("Sponsored article and newsletter must be delivered by editors.");

  const basePriceCents = int(d?.basePriceCents ?? 0, "Base price", 0, 100_000_000);
  const pricePerDayCents = int(d?.pricePerDayCents ?? 0, "Price per day", 0, 10_000_000);
  const minDays = int(d?.minDays ?? 1, "Minimum days", 1, 365);
  const maxDays = int(d?.maxDays ?? 90, "Maximum days", minDays, 365);

  const description = String(d?.description || "").trim().slice(0, 240);
  const icon = String(d?.icon || "📢").trim().slice(0, 8) || "📢";
  const features = (Array.isArray(d?.features) ? d.features : [])
    .map((f: unknown) => String(f).trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 8);

  return {
    id,
    name,
    description,
    placement_keys: keys,
    placement_type: fulfilment === "editorial" ? (keys.includes("newsletter") ? "newsletter" : "sponsored_article") : String(d?.placementType || "display"),
    base_price_cents: basePriceCents,
    price_per_day_cents: pricePerDayCents,
    min_days: minDays,
    max_days: maxDays,
    premium: Boolean(d?.premium),
    enabled: d?.enabled !== false,
    sort_order: int(d?.sortOrder ?? 100, "Sort order", 0, 9999),
    icon,
    features,
    fulfilment,
  };
}

/** A price label for advertisers, e.g. "From KSh 5,000 + 250/day". */
export function priceLabel(p: { base_price_cents: number; price_per_day_cents: number }) {
  const base = `From KSh ${(Number(p.base_price_cents || 0) / 100).toLocaleString("en-KE")}`;
  return Number(p.price_per_day_cents || 0) > 0 ? `${base} + ${(Number(p.price_per_day_cents) / 100).toLocaleString("en-KE")}/day` : base;
}
