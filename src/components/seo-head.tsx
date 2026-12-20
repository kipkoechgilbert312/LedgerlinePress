/**
 * Kept for compatibility with <SiteFrame />.
 *
 * Search Console / Bing verification tags and the Organization + WebSite JSON-LD are now
 * rendered on the SERVER from the root route (src/routes/__root.tsx), so crawlers see them
 * in the raw HTML. This component intentionally does nothing on the client — the previous
 * version also forced `robots: index,follow` after hydration, which overrode the `noindex`
 * set by private/thin pages and injected duplicate schema.
 */
export function SeoHead() {
  return null;
}
