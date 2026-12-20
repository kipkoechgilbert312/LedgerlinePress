import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap/images.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { imageSitemapXml } = await import("@/lib/news/control-plane.server");
        const xml = await imageSitemapXml(new URL(request.url).origin);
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
