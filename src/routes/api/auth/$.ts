import { createFileRoute } from "@tanstack/react-router";
import { auth } from "@/lib/auth/server";
import { checkRateLimit } from "@/lib/news/rate-limit.server";
import { clientIp } from "@/lib/security/origin-guard";

/** Credential endpoints only, so session checks on every page stay unthrottled. */
const GUARDED = /\/(sign-in|sign-up|forget-password|request-password-reset|reset-password|send-verification)/;

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => auth.handler(request),
      POST: async ({ request }) => {
        if (GUARDED.test(new URL(request.url).pathname)) {
          const r = await checkRateLimit({ kind: "auth", identity: clientIp(request) });
          if (!r.allowed) {
            return Response.json(
              { message: `Too many attempts. Try again in ${r.retryAfterSec}s.` },
              { status: 429, headers: { "Retry-After": String(r.retryAfterSec) } },
            );
          }
        }
        return auth.handler(request);
      },
    },
  },
});
