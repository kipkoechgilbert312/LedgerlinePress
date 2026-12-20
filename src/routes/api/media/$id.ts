/**
 * Serve images stored in media_uploads (DB fallback for Workers / read-only FS).
 * Public read — IDs are unguessable UUIDs without hyphens.
 */
import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

export const Route = createFileRoute("/api/media/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = String(params.id || "").replace(/[^a-zA-Z0-9]/g, "").slice(0, 64);
        if (!id) {
          return new Response("Not found", { status: 404 });
        }
        try {
          const sql = await getSql();
          const rows = await sql`
            select content_type, data_b64, file_name
            from media_uploads
            where id = ${id}
            limit 1
          `;
          const row = rows[0] as { content_type?: string; data_b64?: string; file_name?: string } | undefined;
          if (!row?.data_b64) {
            return new Response("Not found", { status: 404 });
          }
          const binary = atob(String(row.data_b64).replace(/\s/g, ""));
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          const contentType = String(row.content_type || "image/jpeg");
          return new Response(bytes, {
            status: 200,
            headers: {
              "Content-Type": contentType,
              "Cache-Control": "public, max-age=31536000, immutable",
              "Content-Disposition": `inline; filename="${String(row.file_name || "image").replace(/"/g, "")}"`,
            },
          });
        } catch (e) {
          console.error("[api/media]", e);
          return new Response("Unavailable", { status: 503 });
        }
      },
    },
  },
});
