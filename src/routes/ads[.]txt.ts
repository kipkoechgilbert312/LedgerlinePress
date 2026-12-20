import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ads.txt")({
  server: {
    handlers: {
      GET: async () => {
        const { adsTxt } = await import("@/lib/news/store.server");
        const body = await adsTxt();
        return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
      },
    },
  },
});
