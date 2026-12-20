/**
 * Forced sign-out on update.
 *
 * Bump SESSION_EPOCH in every release where ALL signed-in users (every role and
 * every dashboard) must be logged out once. On the next page load each browser
 * compares its stored epoch with this one; if they differ the visitor is signed
 * out, local session caches are cleared, and they land on /login.
 *
 * Pair it with `migrations/0226_force_logout_all_sessions.sql`, which deletes the
 * server-side sessions so a stale cookie cannot bring anyone back.
 */
export const SESSION_EPOCH = "2026-12-18-logout-all-2";

export const SESSION_EPOCH_KEY = "ll-session-epoch";

/** Wipe client-side session leftovers (dashboard role caches, bearer token, redirects). */
export function clearClientSessionCaches(): void {
  try {
    sessionStorage.clear();
  } catch {
    /* storage unavailable */
  }
  try {
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith("ll-") && k !== SESSION_EPOCH_KEY) localStorage.removeItem(k);
    }
  } catch {
    /* storage unavailable */
  }
}
