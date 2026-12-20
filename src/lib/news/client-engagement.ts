/**
 * Client engagement tracking — deduped impressions / opens.
 * Does not invent metrics; only records real browser events once per session key.
 */
const seen = new Set<string>();

function key(parts: string[]) {
  return parts.join(":");
}

export function trackFeedImpression(opts: {
  contentType: string;
  contentId: string;
  placement?: string;
}): void {
  if (typeof window === "undefined") return;
  const k = key(["imp", opts.contentType, opts.contentId, opts.placement || "feed"]);
  if (seen.has(k)) return;
  seen.add(k);
  try {
    sessionStorage.setItem("ll-eng:" + k, String(Date.now()));
  } catch {
    /* */
  }
  void import("@/lib/news/content-monitor-function")
    .then((m) =>
      m.recordContentEngagementFn({
        data: {
          contentType: opts.contentType,
          contentId: opts.contentId,
          eventType: "impression",
          meta: opts.placement || "feed",
        },
      } as any),
    )
    .catch(() => null);
}

export function trackContentOpen(opts: { contentType: string; contentId: string }): void {
  if (typeof window === "undefined") return;
  const k = key(["open", opts.contentType, opts.contentId]);
  if (seen.has(k)) return;
  seen.add(k);
  void import("@/lib/news/content-monitor-function")
    .then((m) =>
      m.recordContentEngagementFn({
        data: {
          contentType: opts.contentType,
          contentId: opts.contentId,
          eventType: "open",
        },
      } as any),
    )
    .catch(() => null);
}
