import { createFileRoute } from "@tanstack/react-router";
import { authenticateApiKey } from "@/lib/news/platform-scale.server";
import { listSpaceCategoriesFn } from "@/lib/news/spaces-function";
import { assertRateLimit } from "@/lib/news/rate-limit.server";

export const Route = createFileRoute("/api/v1/categories")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const key = await authenticateApiKey(request.headers.get("authorization"));
          if (!key) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
          }
          if (!key.scopes.includes("categories:read") && !key.scopes.includes("*") && !key.scopes.includes("services:read")) {
            return Response.json({ error: "Missing scope" }, { status: 403 });
          }
          try {
            await assertRateLimit("api", key.id);
          } catch {
            return Response.json({ error: "Rate limit exceeded" }, { status: 429 });
          }
          const cats = await listSpaceCategoriesFn();
          return Response.json({
            data: cats.map((c) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              parentId: c.parentId || null,
              serviceCount: c.serviceCount,
            })),
          });
        } catch (e) {
          return Response.json({ error: (e as Error).message || "Server error" }, { status: 500 });
        }
      },
    },
  },
});
