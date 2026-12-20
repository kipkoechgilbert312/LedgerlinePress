import { createFileRoute } from "@tanstack/react-router";
import { googleNewsSitemapXml } from "@/lib/news/varient-parity";

export const Route = createFileRoute("/google-news.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const xml = await googleNewsSitemapXml(origin);
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});
