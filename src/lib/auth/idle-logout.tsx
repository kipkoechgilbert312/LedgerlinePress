import { useEffect } from "react";
import { signOut } from "./client";
import { useCurrentUserState } from "./use-current-user";

/**
 * Signs a member out after a period with no activity. Activity in any tab keeps every open tab signed in.
 * Minutes come from VITE_IDLE_LOGOUT_MINUTES (default 30). Set it to 0 to turn the timer off.
 */
const MINUTES = Number((import.meta as any).env?.VITE_IDLE_LOGOUT_MINUTES ?? 30);
const IDLE_MS = Math.max(0, MINUTES) * 60_000;
const KEY = "ll-last-activity";
const FLAG = "ll-idle-logout";
const EVENTS = ["pointerdown", "keydown", "mousemove", "touchstart", "scroll", "wheel"] as const;

export function IdleLogout() {
  const { user } = useCurrentUserState();
  const signedIn = Boolean(user);

  useEffect(() => {
    if (!signedIn || IDLE_MS <= 0 || typeof window === "undefined") return;
    let lastWrite = 0;
    const touch = () => {
      const now = Date.now();
      // Write at most once every 15 seconds: enough precision, and few writes.
      if (now - lastWrite < 15_000) return;
      lastWrite = now;
      try { localStorage.setItem(KEY, String(now)); } catch { /* storage unavailable */ }
    };
    touch();
    for (const e of EVENTS) window.addEventListener(e, touch, { passive: true });

    const check = () => {
      let last = Date.now();
      try { last = Number(localStorage.getItem(KEY)) || last; } catch { /* keep now */ }
      if (Date.now() - last >= IDLE_MS) {
        try { sessionStorage.setItem(FLAG, "1"); } catch { /* */ }
        void signOut("/login").catch(() => { window.location.href = "/login"; });
      }
    };
    const timer = window.setInterval(check, 20_000);
    const onVisible = () => { if (document.visibilityState === "visible") check(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      for (const e of EVENTS) window.removeEventListener(e, touch);
    };
  }, [signedIn]);

  return null;
}
