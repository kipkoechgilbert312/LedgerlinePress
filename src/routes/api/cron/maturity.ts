/**
 * Scheduled maturity processor.
 * Secure with CRON_SECRET (header x-cron-secret or Authorization: Bearer).
 * Wire Cloudflare Cron Triggers to POST this URL, or any external scheduler.
 *
 * Example wrangler cron → HTTP bridge: use a scheduled worker fetch to this path.
 */
import { createFileRoute } from "@tanstack/react-router";

function authorized(request: Request): boolean {
  const secret =
    (typeof process !== "undefined" && process.env.CRON_SECRET) ||
    (typeof process !== "undefined" && process.env.MATURITY_CRON_SECRET) ||
    "";
  if (!secret) {
    // Fail closed in production when secret unset
    if (typeof process !== "undefined" && process.env.NODE_ENV === "production") {
      return false;
    }
    // Local/dev: allow only if explicitly enabled
    return process.env.ALLOW_INSECURE_CRON === "1";
  }
  const header = request.headers.get("x-cron-secret") || "";
  const auth = request.headers.get("authorization") || "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  return header === secret || bearer === secret;
}

async function run(request: Request) {
  if (!authorized(request)) {
    return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  try {
    const url = new URL(request.url);
    const limit = Math.max(1, Math.min(200, Number(url.searchParams.get("limit") || 50)));
    const { processDueMaturities } = await import("@/lib/news/savings");
    const result = await processDueMaturities(limit, "system:cron");
    return new Response(
      JSON.stringify({
        ok: true,
        source: "cron/maturity",
        at: new Date().toISOString(),
        ...result,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("[cron/maturity]", e);
    return new Response(
      JSON.stringify({ ok: false, error: String(e?.message || e).slice(0, 300) }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}

export const Route = createFileRoute("/api/cron/maturity")({
  server: {
    handlers: {
      GET: async ({ request }) => run(request),
      POST: async ({ request }) => run(request),
    },
  },
});
