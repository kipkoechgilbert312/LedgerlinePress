import { createFileRoute } from "@tanstack/react-router";
import { authenticateApiKey } from "@/lib/news/platform-scale.server";
import { searchServicesFn, listSpaceCategoriesFn } from "@/lib/news/spaces-function";
import { assertRateLimit } from "@/lib/news/rate-limit.server";

export const Route = createFileRoute("/api/v1/services")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const key = await authenticateApiKey(request.headers.get("authorization"));
          if (!key) {
            return Response.json({ error: "Unauthorized — provide Authorization: Bearer ll_…" }, { status: 401 });
          }
          if (!key.scopes.includes("services:read") && !key.scopes.includes("*")) {
            return Response.json({ error: "Missing scope services:read" }, { status: 403 });
          }
          try {
            await assertRateLimit("api", key.id);
          } catch {
            return Response.json({ error: "Rate limit exceeded" }, { status: 429 });
          }
          const url = new URL(request.url);
          const result = await searchServicesFn({
            data: {
              q: url.searchParams.get("q") || undefined,
              category: url.searchParams.get("category") || undefined,
              city: url.searchParams.get("city") || undefined,
              page: Number(url.searchParams.get("page") || 1),
              limit: Math.min(50, Number(url.searchParams.get("limit") || 24)),
              sort: url.searchParams.get("sort") || "relevance",
              source: "api",
            },
          });
          return Response.json({
            data: result.services.map((s) => ({
              id: s.id,
              title: s.title,
              slug: s.slug,
              summary: s.summary,
              priceCents: s.priceCents,
              currency: s.currency,
              location: s.location,
              availability: s.availability,
              category: s.categoryName,
              provider: { name: s.spaceName, slug: s.spaceSlug },
              url: s.spaceSlug && s.slug ? `/spaces/${s.spaceSlug}/${s.slug}` : undefined,
              qualityScore: s.qualityScore,
            })),
            meta: { total: result.total, page: result.page, limit: result.limit, hasMore: result.hasMore, fts: result.fts },
          });
        } catch (e) {
          return Response.json({ error: (e as Error).message || "Server error" }, { status: 500 });
        }
      },
    },
  },
});
