import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap/services.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { sitemapServicesXml } = await import("@/lib/news/store.server");
        const xml = await sitemapServicesXml(new URL(request.url).origin);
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
