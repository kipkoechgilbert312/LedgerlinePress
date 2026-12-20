import { createFileRoute } from "@tanstack/react-router";
import { fetchLiveMatches, getFootballConfig } from "@/lib/news/football";

export const Route = createFileRoute("/api/football/live")({
  server: {
    handlers: {
      GET: async () => {
        const cfg = await getFootballConfig();
        const result = await fetchLiveMatches(false);
        return Response.json({
          matches: result.matches,
          configured: result.configured,
          error: result.error,
          cached: result.cached,
          teams: cfg.teams,
        });
      },
    },
  },
});
