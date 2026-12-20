/**
 * CDN / browser cache headers for public pages and static assets.
 *
 * Homepage HTML (Cloudflare / Nginx pattern used by major news sites):
 *   public, max-age=0, s-maxage=60, stale-while-revalidate=300, stale-if-error=86400
 * → Browsers revalidate; shared caches hold 60s and may serve stale while refreshing.
 *
 * Desk / auth / API stay private (no shared cache).
 */
const HTML_CACHE =
  "public, max-age=0, s-maxage=60, stale-while-revalidate=300, stale-if-error=86400";
const STORY_CACHE =
  "public, max-age=0, s-maxage=120, stale-while-revalidate=600, stale-if-error=86400";
const ASSET_CACHE = "public, max-age=31536000, immutable";

const PRIVATE_PREFIXES = [
  "/desk",
  "/api/",
  "/earn",
  "/join",
  "/login",
  "/reset-password",
  "/complete-profile",
  "/account",
  "/auth",
  "/writer/",
  "/employer/",
];

function isPrivate(pathname: string): boolean {
  return PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(p));
}

function isStaticAsset(pathname: string): boolean {
  return (
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/_build/") ||
    pathname.startsWith("/static/") ||
    /\.(js|css|woff2?|png|jpg|jpeg|gif|svg|webp|ico|map)$/i.test(pathname)
  );
}

function isStory(pathname: string): boolean {
  return pathname.startsWith("/story/");
}

function isPublicHtml(pathname: string): boolean {
  if (
    pathname === "/" ||
    pathname === "/rss.xml" ||
    pathname === "/sitemap.xml" ||
    pathname.startsWith("/sitemap/")
  ) {
    return true;
  }
  return (
    pathname.startsWith("/section/") ||
    pathname.startsWith("/tag/") ||
    pathname.startsWith("/story/") ||
    pathname.startsWith("/about") ||
    pathname.startsWith("/contact") ||
    pathname.startsWith("/privacy") ||
    pathname.startsWith("/terms") ||
    pathname.startsWith("/guide") ||
    pathname.startsWith("/ethics") ||
    pathname.startsWith("/copyright") ||
    pathname.startsWith("/corrections") ||
    pathname.startsWith("/media-kit") ||
    pathname.startsWith("/events") ||
    pathname.startsWith("/galleries") ||
    pathname.startsWith("/football") ||
    pathname.startsWith("/jobs") ||
    pathname.startsWith("/search") ||
    pathname.startsWith("/spaces") ||
    pathname.startsWith("/services/") ||
    pathname.startsWith("/collections/") ||
    pathname.startsWith("/partner/") ||
    pathname.startsWith("/embed/") ||
    pathname.startsWith("/compare") ||
    pathname.startsWith("/advertiser") ||
    pathname.startsWith("/leads") ||
    pathname === "/atom.xml"
  );
}

export default defineEventHandler((event) => {
  const path = (event.path || "/").split("?")[0];
  const res = event.node?.res;
  if (!res || res.headersSent) return;

  if (isStaticAsset(path)) {
    res.setHeader("Cache-Control", ASSET_CACHE);
    return;
  }
  if (isPrivate(path)) {
    res.setHeader("Cache-Control", "private, no-store");
    return;
  }
  if (isPublicHtml(path) && (event.method === "GET" || event.method === "HEAD")) {
    res.setHeader("Cache-Control", isStory(path) ? STORY_CACHE : HTML_CACHE);
    res.setHeader("Vary", "Accept-Encoding");
    res.setHeader("X-Ledgerline-Cache", "public-html");
  }
});

declare function defineEventHandler(handler: (event: any) => any): any;
