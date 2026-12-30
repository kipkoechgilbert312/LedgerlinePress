import { useRouter, useRouterState } from "@tanstack/react-router";
import { Fragment, useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { feedFor } from "@/lib/news/feed-rules";
import { isReading, sendReading, watchReading } from "@/lib/news/reading-mode";

export const REFRESH_EVENT = "ll:refresh";

/** Reload the current page's content without reloading the whole site. */
export function useRefreshContent() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async (toTop = true) => {
    setBusy(true);
    if (toTop) window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      await router.invalidate();
      window.dispatchEvent(new Event(REFRESH_EVENT));
      sendReading({ type: "refreshed" });
    } finally {
      setBusy(false);
    }
  }, [router]);
  return { busy, refresh };
}

const typing = () =>
  Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input[type=text], input[type=email], input:not([type])"))
    .some((f) => f.value.trim() !== "");

/** Pull down at the top to refresh; also refreshes after the reader has been away a while. */
function PullToRefresh() {
  const { busy, refresh } = useRefreshContent();
  useEffect(() => {
    let start: number | null = null;
    let pulled = 0;
    let hiddenAt = 0;
    const down = (e: TouchEvent) => {
      const el = e.target as HTMLElement | null;
      const blocked = el?.closest("input, textarea, select, [contenteditable=true], [role=dialog]");
      start = !blocked && window.scrollY <= 0 && e.touches.length === 1 ? e.touches[0]!.clientY : null;
      pulled = 0;
    };
    const move = (e: TouchEvent) => {
      if (start !== null) pulled = e.touches[0]!.clientY - start;
    };
    const up = () => {
      if (start !== null && pulled > 90 && window.scrollY <= 0) void refresh(false);
      start = null;
    };
    const visible = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > 5 * 60_000 && window.scrollY <= 0 && !typing()) void refresh(false);
    };
    // Stop the browser's own full reload from firing on the same gesture.
    const before = document.documentElement.style.overscrollBehaviorY;
    document.documentElement.style.overscrollBehaviorY = "contain";
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", up);
    document.addEventListener("visibilitychange", visible);
    return () => {
      document.documentElement.style.overscrollBehaviorY = before;
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);
  return busy ? <p role="status" className="py-2 text-center text-xs font-semibold text-claret">Refreshing…</p> : null;
}

/** True when the button should read Refresh instead of Home. */
export const useIsReading = () => useSyncExternalStore(watchReading, isReading, () => false);

/**
 * Wraps every page. After a refresh the page is rebuilt, so lists that fetch their own
 * data (not only route loaders) are fetched again too.
 */
export function RefreshRoot({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  const { busy, refresh } = useRefreshContent();
  const [round, setRound] = useState(0);
  const [needsButton, setNeedsButton] = useState(false);
  const enabled = feedFor(path).canRefresh;
  const reading = useIsReading();

  useEffect(() => sendReading({ type: "arrive", path }), [path]);

  // Swiping, scrolling or touching the page means the person is reading.
  useEffect(() => {
    const touch = (e: Event) => {
      const el = e.target as Element | null;
      if (!el?.closest?.("nav, header, [data-home-refresh]")) sendReading({ type: "touch" });
    };
    const names = ["touchmove", "wheel", "pointerdown"] as const;
    names.forEach((n) => window.addEventListener(n, touch, { passive: true }));
    return () => names.forEach((n) => window.removeEventListener(n, touch));
  }, []);

  useEffect(() => {
    const bump = () => setRound((n) => n + 1);
    window.addEventListener(REFRESH_EVENT, bump);
    return () => window.removeEventListener(REFRESH_EVENT, bump);
  }, []);

  // Pages without the bottom bar get their own Refresh button.
  useEffect(() => {
    const t = setTimeout(() => setNeedsButton(!document.querySelector("nav[aria-label=Primary]")), 300);
    return () => clearTimeout(t);
  }, [path, round]);

  return (
    <>
      {enabled ? <PullToRefresh /> : null}
      <Fragment key={round}>{children}</Fragment>
      {enabled && needsButton ? (
        <button type="button" data-home-refresh disabled={busy} aria-label={reading ? "Refresh page" : "Home"}
          onClick={() => (reading ? void refresh() : void router.navigate({ to: "/" }))}
          className="fixed bottom-4 right-4 z-40 h-12 w-12 rounded-full bg-neutral-900 text-xl text-white shadow-lg sm:hidden">
          <span aria-hidden className={busy ? "inline-block animate-spin" : ""}>{reading ? "↻" : "⌂"}</span>
        </button>
      ) : null}
    </>
  );
}
