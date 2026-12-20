import { useEffect, useRef } from "react";
import { getSiteAuthGatesFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { signOut } from "@/lib/auth/client";

/** Auto sign-out after idle. Duration from site_settings (default 30 minutes). */
export function IdleLogoutWatcher() {
  const { user } = useCurrentUserState();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secondsRef = useRef(1800);
  const enabledRef = useRef(true);

  useEffect(() => {
    void getSiteAuthGatesFn().then((g) => {
      secondsRef.current = g.idleLogoutSeconds || 1800;
      enabledRef.current = g.idleLogoutEnabled;
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    const reset = () => {
      if (!enabledRef.current) return;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void signOut("/login?idle=1").catch(() => { window.location.href = "/login?idle=1"; });
      }, secondsRef.current * 1000);
    };
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      if (timer.current) clearTimeout(timer.current);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [user?.id]);

  return null;
}
