/**
 * Publishes approved community updates whose scheduled time has arrived.
 * Secured like /api/cron/maturity: CRON_SECRET via x-cron-secret or Authorization: Bearer.
 */
import { createFileRoute } from "@tanstack/react-router";

function authorized(request: Request): boolean {
  const secret = (typeof process !== "undefined" && process.env.CRON_SECRET) || "";
  if (!secret) {
    if (typeof process !== "undefined" && process.env.NODE_ENV === "production") return false;
    return typeof process !== "undefined" && process.env.ALLOW_INSECURE_CRON === "1";
  }
  const header = request.headers.get("x-cron-secret") || "";
  const auth = request.headers.get("authorization") || "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  return header === secret || bearer === secret;
}

async function run(request: Request) {
  if (!authorized(request)) {
    return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
      status: 401, headers: { "Content-Type": "application/json" },
    });
  }
  try {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") || 100);
    const { publishDueScheduledPosts } = await import("@/lib/news/community-studio.server");
    const { sweepCommunityHolds } = await import("@/lib/news/community-holds.server");
    const result = await publishDueScheduledPosts(limit);
    const holds = await sweepCommunityHolds(limit);
    return new Response(JSON.stringify({ ok: true, source: "cron/community-scheduled", at: new Date().toISOString(), ...result, holds }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("[cron/community-scheduled]", e);
    return new Response(JSON.stringify({ ok: false, error: String(e?.message || e).slice(0, 300) }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
}

export const Route = createFileRoute("/api/cron/community-scheduled")({
  server: {
    handlers: {
      GET: async ({ request }) => run(request),
      POST: async ({ request }) => run(request),
    },
  },
});
