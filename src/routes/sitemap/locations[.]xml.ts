import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap/locations.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { locationsSitemapXml } = await import("@/lib/news/enterprise-seo.server");
        const xml = await locationsSitemapXml(new URL(request.url).origin);
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
          },
        });
      },
    },
  },
});
