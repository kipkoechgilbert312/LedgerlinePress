/**
 * Preferences for visitors who are not signed in (strategy section 7). They are kept
 * on the device only:
 *  - with "all" cookie consent, in localStorage for up to 90 days;
 *  - otherwise in sessionStorage for the current visit only.
 * Stored values are validated on read. Expired or malformed values are discarded.
 * The functions take the storage as an argument so they can be tested without a browser.
 */
import { EMPTY_HOME_PREFS, sanitizePrefs, type HomePrefs } from "./home-prefs.ts";

export const ANON_KEY = "ll-home-prefs-anon";
export const ANON_TTL_MS = 90 * 24 * 60 * 60 * 1000;

export type KeyValueStore = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };

export function readAnonPrefs(local: KeyValueStore | null, session: KeyValueStore | null, now = Date.now()): HomePrefs {
  for (const store of [local, session]) {
    if (!store) continue;
    try {
      const raw = store.getItem(ANON_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") continue;
      if (typeof parsed.savedAt !== "number" || now - parsed.savedAt > ANON_TTL_MS) {
        store.removeItem(ANON_KEY);
        continue;
      }
      return { ...sanitizePrefs(parsed.prefs), hiddenStories: [] };
    } catch {
      /* unreadable storage or JSON: treat as no choices */
    }
  }
  return { ...EMPTY_HOME_PREFS };
}

/** Writes anonymous choices. Persistent only with full cookie consent. */
export function writeAnonPrefs(
  prefs: HomePrefs,
  consent: "all" | "essential" | null,
  local: KeyValueStore | null,
  session: KeyValueStore | null,
  now = Date.now(),
): "local" | "session" | "none" {
  const payload = JSON.stringify({ savedAt: now, prefs: sanitizePrefs(prefs) });
  if (consent === "all" && local) {
    try {
      local.setItem(ANON_KEY, payload);
      session?.removeItem(ANON_KEY);
      return "local";
    } catch {
      /* quota or blocked storage */
    }
  }
  if (session) {
    try {
      session.setItem(ANON_KEY, payload);
      local?.removeItem(ANON_KEY);
      return "session";
    } catch {
      /* blocked storage */
    }
  }
  return "none";
}

export function clearAnonPrefs(local: KeyValueStore | null, session: KeyValueStore | null): void {
  for (const store of [local, session]) {
    try {
      store?.removeItem(ANON_KEY);
    } catch {
      /* ignore */
    }
  }
}
