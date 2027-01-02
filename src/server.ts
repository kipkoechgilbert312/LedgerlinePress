/** Server entry: SEO redirects and robots headers, then the normal app. */
import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { loadSeoRules } from "@/lib/news/seo-manager";
import { resolveRedirect, trimSlash } from "@/lib/news/seo-redirect-rules";
import { loadRedirects } from "@/lib/news/seo-redirects";

const PRIVATE = /^\/(desk|login|join|register|account|me|my-space|my-dashboard|dashboard|space-dashboard|wallet|invoices|bookmarks|notifications|messages|onboarding|complete-profile|reset-password|verify-account|verify-email|claim|buyer|seeker|staff|franchise-desk|embed|search|author|advertise\/dashboard)(\/|\.|$)|\/(dashboard|inbox|settings)(\/|$)/;
const FILTERS = ["q", "sort", "filter", "city", "type"];

const entry = createServerEntry({
  async fetch(request: Request) {
    const url = new URL(request.url);
    const page = (request.method === "GET" || request.method === "HEAD") && !/^\/(api\/|_)/.test(url.pathname) && !url.pathname.includes(".");
    if (!page) return handler.fetch(request);

    const path = trimSlash(url.pathname).replace(/^\/{2,}/, "/");
    const target = resolveRedirect(path, await loadRedirects().catch(() => []));
    if (target || path !== url.pathname) {
      return new Response(null, { status: target ? 301 : 308, headers: { location: (target || path) + url.search } });
    }

    const response = await handler.fetch(request);
    let robots = "";
    if (PRIVATE.test(path)) robots = "noindex, nofollow";
    else if (FILTERS.some((k) => url.searchParams.has(k))) robots = "noindex, follow";
    else if ((await loadSeoRules().catch(() => [])).some((r) => r.noindex && r.path === path)) robots = "noindex";
    if (!robots) return response;
    const headers = new Headers(response.headers);
    headers.set("x-robots-tag", robots);
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
});

/** Cron Trigger (every minute, see wrangler.jsonc): runs the scheduled jobs that are due. */
export default {
  fetch: entry.fetch,
  async scheduled(_controller: unknown, _env: unknown, ctx: { waitUntil(p: Promise<unknown>): void }) {
    const { runDueJobs } = await import("@/lib/cron/cron-runner");
    ctx.waitUntil(runDueJobs("cloudflare").catch((e) => console.error("[cron] tick failed", e)));
  },
};
