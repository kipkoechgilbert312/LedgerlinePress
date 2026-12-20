import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

/** Public IndexNow key verification file alternative at /api/indexnow-key.txt */
export const Route = createFileRoute("/api/indexnow-key.txt")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const sql = await getSql();
          const rows = await sql`select indexnow_key from site_settings where id = 1`;
          const key = String(rows[0]?.indexnow_key || "");
          if (!key) return new Response("not-configured", { status: 404 });
          return new Response(key, {
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
          });
        } catch {
          return new Response("error", { status: 500 });
        }
      },
    },
  },
});
