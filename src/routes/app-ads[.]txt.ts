import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app-ads.txt")({
  server: {
    handlers: {
      GET: async () => {
        const { appAdsTxt } = await import("@/lib/news/publisher-finance.server");
        const body = await appAdsTxt();
        return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
      },
    },
  },
});
