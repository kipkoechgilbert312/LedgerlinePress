/** Phase 3: share links carry the sharer's code; a new reader's visit is recorded after sign-in. */
import { useEffect, useState } from "react";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { claimShareFn, myShareCodeFn } from "@/lib/news/finance-ops-function";

const KEY = "llp.share";

export function ShareReferralTracker() {
  const user = useCurrentUser();
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const code = url.searchParams.get("s");
      const slug = url.pathname.match(/^\/story\/([^/]+)/)?.[1];
      // First share link wins.
      if (code && slug && !localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({ code, slug: decodeURIComponent(slug) }));
    } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => {
    if (!user) return;
    let saved: { code: string; slug: string } | null = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return; }
    if (!saved) return;
    void claimShareFn({ data: saved }).then(() => localStorage.removeItem(KEY)).catch(() => {});
  }, [user]);
  return null;
}

/** Adds the signed-in reader's code to a share URL. */
export function useShareUrl(url: string) {
  const user = useCurrentUser();
  const [code, setCode] = useState("");
  useEffect(() => {
    if (!user) return setCode("");
    void myShareCodeFn().then((r) => setCode(r.code)).catch(() => {});
  }, [user]);
  if (!code || !url) return url;
  return `${url}${url.includes("?") ? "&" : "?"}s=${encodeURIComponent(code)}`;
}
