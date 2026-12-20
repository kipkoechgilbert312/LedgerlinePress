/**
 * Instant dashboard paint: restore last successful payload so shells render
 * on the first frame after login (no spinner gate).
 * Uses sessionStorage (tab session) + localStorage (return visits).
 */
const PREFIX = "ll-dash:";

export function readDashCache<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const ss = sessionStorage.getItem(PREFIX + key);
    if (ss) return JSON.parse(ss) as T;
  } catch {
    /* ignore */
  }
  try {
    const ls = localStorage.getItem(PREFIX + key);
    if (ls) return JSON.parse(ls) as T;
  } catch {
    /* ignore */
  }
  return null;
}

export function writeDashCache(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(value);
    sessionStorage.setItem(PREFIX + key, raw);
    try {
      localStorage.setItem(PREFIX + key, raw);
    } catch {
      /* quota */
    }
  } catch {
    /* quota */
  }
}

export function dashCacheKey(scope: string, userId?: string | null): string {
  return `${scope}:${userId || "me"}`;
}

/** Hook-friendly: initial state from cache, then background refresh writes cache */
export function useDashCacheInit<T>(scope: string, userId?: string | null): T | null {
  if (typeof window === "undefined") return null;
  return readDashCache<T>(dashCacheKey(scope, userId));
}
