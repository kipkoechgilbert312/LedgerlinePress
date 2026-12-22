/**
 * Instant dashboard paint: keep the last successful payload for this browser tab
 * so a dashboard shows data immediately while fresh data loads behind it.
 * Uses sessionStorage only, and everything is purged on sign-out.
 */
const PREFIX = "ll-dash:";
const LAST_USER = "ll-dash-user";

export function readDashCache<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeDashCache(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota or blocked storage */
  }
}

export function dashCacheKey(scope: string, userId?: string | null): string {
  return `${scope}:${userId || "me"}`;
}

export function lastDashUser(): string {
  try {
    return sessionStorage.getItem(LAST_USER) || "";
  } catch {
    return "";
  }
}

export function rememberDashUser(userId: string): void {
  try {
    sessionStorage.setItem(LAST_USER, userId);
  } catch {
    /* blocked storage */
  }
}

/** Remove cached dashboard data, including copies older releases left in localStorage. */
export function clearDashCache(): void {
  if (typeof window === "undefined") return;
  for (const store of ["sessionStorage", "localStorage"] as const) {
    try {
      const s = window[store];
      Object.keys(s)
        .filter((k) => k.startsWith(PREFIX) || k === LAST_USER)
        .forEach((k) => s.removeItem(k));
    } catch {
      /* blocked storage */
    }
  }
}
