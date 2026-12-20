/**
 * Multi-layer page cache for public reads (homepage and similar).
 *
 * - Short fresh TTL
 * - Stale-while-revalidate
 * - Never persist an empty homepage over a previously good payload
 */

type Entry<T> = {
  value: T;
  freshUntil: number;
  staleUntil: number;
};

const store = new Map<string, Entry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

export const HOME_CACHE_TTL_MS = Number(process.env.HOME_CACHE_TTL_MS || 30_000);
export const HOME_CACHE_STALE_MS = Number(process.env.HOME_CACHE_STALE_MS || 300_000);

function homeStoryCount(value: unknown): number {
  if (!value || typeof value !== "object") return 0;
  const v = value as Record<string, unknown>;
  const keys = ["stories", "highlights", "trending", "forYou"] as const;
  let n = 0;
  for (const k of keys) {
    const a = v[k];
    if (Array.isArray(a)) n += a.length;
  }
  if (v.lead) n += 1;
  return n;
}

export function cacheGet<T>(key: string): { value: T; stale: boolean } | null {
  const e = store.get(key) as Entry<T> | undefined;
  if (!e) return null;
  const now = Date.now();
  if (now <= e.freshUntil) return { value: e.value, stale: false };
  if (now <= e.staleUntil) return { value: e.value, stale: true };
  store.delete(key);
  return null;
}

export function cacheSet<T>(key: string, value: T, freshMs: number, staleMs: number): void {
  // Do not overwrite a good home cache with an empty payload (DB blip / cold start)
  if (key.startsWith("home:")) {
    const nextCount = homeStoryCount(value);
    const prev = store.get(key) as Entry<T> | undefined;
    if (nextCount === 0 && prev && homeStoryCount(prev.value) > 0) {
      // Keep previous good value; shorten fresh window so we retry soon
      const now = Date.now();
      store.set(key, {
        value: prev.value,
        freshUntil: now + 5_000,
        staleUntil: now + Math.max(freshMs, staleMs),
      });
      return;
    }
    // Don't cache empty homes at all — always hit DB next request
    if (nextCount === 0) return;
  }

  const now = Date.now();
  store.set(key, {
    value,
    freshUntil: now + Math.max(0, freshMs),
    staleUntil: now + Math.max(freshMs, staleMs),
  });
}

export function cacheInvalidate(prefixOrKey: string): void {
  if (!prefixOrKey) {
    store.clear();
    return;
  }
  for (const k of store.keys()) {
    if (k === prefixOrKey || k.startsWith(prefixOrKey)) store.delete(k);
  }
}

export function invalidatePublicPages(): void {
  cacheInvalidate("home:");
  cacheInvalidate("section:");
  cacheInvalidate("story:");
  cacheInvalidate("sitemap:");
  cacheInvalidate("rss:");
}

export async function cached<T>(
  key: string,
  producer: () => Promise<T>,
  opts?: { freshMs?: number; staleMs?: number },
): Promise<T> {
  const freshMs = opts?.freshMs ?? HOME_CACHE_TTL_MS;
  const staleMs = opts?.staleMs ?? HOME_CACHE_STALE_MS;
  const hit = cacheGet<T>(key);
  if (hit && !hit.stale) return hit.value;

  if (hit?.stale) {
    if (!inflight.has(key)) {
      const p = producer()
        .then((v) => {
          cacheSet(key, v, freshMs, staleMs);
          // If producer returned empty home, still return previous good value
          if (key.startsWith("home:") && homeStoryCount(v) === 0 && homeStoryCount(hit.value) > 0) {
            return hit.value;
          }
          return v;
        })
        .catch((err) => {
          console.error("[page-cache] background refresh failed", key, err);
          return hit.value;
        })
        .finally(() => inflight.delete(key));
      inflight.set(key, p);
    }
    return hit.value;
  }

  const existing = inflight.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const p = producer()
    .then((v) => {
      cacheSet(key, v, freshMs, staleMs);
      return v;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

export function publicHtmlCacheControl(): string {
  return "public, max-age=0, s-maxage=60, stale-while-revalidate=300, stale-if-error=86400";
}

export function staticAssetCacheControl(): string {
  return "public, max-age=31536000, immutable";
}

export function cacheStats(): { keys: number; names: string[] } {
  return { keys: store.size, names: [...store.keys()].slice(0, 50) };
}
