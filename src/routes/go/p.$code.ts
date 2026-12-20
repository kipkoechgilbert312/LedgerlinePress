import { createFileRoute, redirect } from "@tanstack/react-router";
import { trackPartnerClickFn } from "@/lib/news/platform-scale.server";

export const Route = createFileRoute("/go/p/$code")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const code = params.code || "";
        const referrer = request.headers.get("referer") || "";
        try {
          const result = await trackPartnerClickFn({ data: { code, referrer } });
          const path = result.path?.startsWith("/") ? result.path : "/";
          return Response.redirect(new URL(path, new URL(request.url).origin).toString(), 302);
        } catch {
          return Response.redirect(new URL("/", new URL(request.url).origin).toString(), 302);
        }
      },
    },
  },
});
