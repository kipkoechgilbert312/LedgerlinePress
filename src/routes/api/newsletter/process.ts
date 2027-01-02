import { createFileRoute } from "@tanstack/react-router";

/** Cron endpoint: sends due newsletter emails. Requires the x-cron-secret header. */
export const Route = createFileRoute("/api/newsletter/process")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.NEWSLETTER_CRON_SECRET;
        if (!secret || request.headers.get("x-cron-secret") !== secret) {
          return new Response("forbidden", { status: 403 });
        }
        const { processEmailQueue } = await import("@/lib/news/newsletter-email.server");
        return Response.json(await processEmailQueue(100));
      },
    },
  },
});
