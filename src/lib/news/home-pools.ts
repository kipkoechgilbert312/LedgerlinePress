/**
 * Pool helper for every homepage band (strategy section 4: no repeats across the
 * page). A band takes stories that the page has not already shown above it. If too
 * few fresh stories remain, the band falls back to its full list, so it is never blank.
 */

export const MIN_FRESH = 3;

export function freshFirst<T extends { id: string }>(list: readonly T[], n: number, offset = 0, avoid: ReadonlySet<string> = new Set()): T[] {
  const fresh = list.filter((s) => !avoid.has(s.id));
  const pool = fresh.length >= Math.min(n, MIN_FRESH) ? fresh : list;
  return pool.slice(offset, offset + n);
}
