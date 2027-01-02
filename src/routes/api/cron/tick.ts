import { createFileRoute } from "@tanstack/react-router";

/**
 * Runs the jobs that are due. Works on any host: call it every minute from cPanel cron,
 * a VPS crontab, an external cron service, or GitHub Actions.
 * Send the secret in the x-cron-secret header (or Authorization: Bearer).
 */
async function handle(request: Request) {
  const { cronRequestAllowed } = await import("@/lib/cron/cron-secret");
  if (!(await cronRequestAllowed(request))) return new Response("forbidden", { status: 403 });
  const source = (request.headers.get("x-cron-source") || "http").replace(/[^a-z0-9_-]/gi, "").slice(0, 40) || "http";
  const { runDueJobs } = await import("@/lib/cron/cron-runner");
  return Response.json(await runDueJobs(source));
}

export const Route = createFileRoute("/api/cron/tick")({
  server: {
    handlers: {
      GET: async ({ request }) => handle(request),
      POST: async ({ request }) => handle(request),
    },
  },
});
