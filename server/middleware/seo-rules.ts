/** Applies admin "noindex" rules to any path. */
import { defineEventHandler, getRequestURL, setResponseHeader } from "h3";

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname;
  if (path.startsWith("/api/") || path.includes(".")) return;
  try {
    const { loadSeoRules } = await import("@/lib/news/seo-manager");
    if ((await loadSeoRules()).some((r) => r.noindex && r.path === path)) setResponseHeader(event, "X-Robots-Tag", "noindex");
  } catch { /* never block a page */ }
});
