/**
 * Homepage section rules. Pure: no database or framework.
 * Every ranking label means exactly one metric:
 *   Most Read       -> views
 *   Most Shared     -> shares
 *   Most Discussed  -> visible comments
 * A ranked section is shown only when the metric has real data for at least MIN_ITEMS stories.
 */

export const MIN_ITEMS = 2;
export const RAIL_LIMIT = 8;

export type Ranked = { id: string; views: number; shares: number; comments: number; category: string; publishedOn?: string };

export function dedupe<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true)));
}

function top<T>(items: T[], metric: (x: T) => number, n: number): T[] {
  return items
    .filter((x) => metric(x) > 0)
    .sort((a, b) => metric(b) - metric(a))
    .slice(0, n);
}

export function mostRead<T extends Ranked>(items: T[], n = RAIL_LIMIT): T[] {
  const r = top(items, (x) => x.views, n);
  return r.length >= MIN_ITEMS ? r : [];
}

export function mostShared<T extends Ranked>(items: T[], n = RAIL_LIMIT): T[] {
  const r = top(items, (x) => x.shares, n);
  return r.length >= MIN_ITEMS ? r : [];
}

export function mostDiscussed<T extends Ranked>(items: T[], n = RAIL_LIMIT): T[] {
  const r = top(items, (x) => x.comments, n);
  return r.length >= MIN_ITEMS ? r : [];
}

/** Stories in any of the given categories, newest first as supplied. */
export function inCategories<T extends Ranked>(items: T[], categories: string[], n = RAIL_LIMIT): T[] {
  const set = new Set(categories);
  const r = items.filter((x) => set.has(x.category)).slice(0, n);
  return r.length >= MIN_ITEMS ? r : [];
}

/** A block of items only appears when there are enough of them. */
export function enough<T>(items: T[], min = MIN_ITEMS): T[] {
  return items.length >= min ? items : [];
}
