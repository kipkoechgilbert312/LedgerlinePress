import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap/news.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { newsSitemapXml } = await import("@/lib/news/growth-revenue-seo.server");
        const xml = await newsSitemapXml(new URL(request.url).origin);
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=3600",
          },
        });
      },
    },
  },
});
