import { createFileRoute } from "@tanstack/react-router";
import { resolveAffiliateRedirect } from "@/lib/news/affiliates";

export const Route = createFileRoute("/api/go/$code")({
  server: {
    handlers: {
      GET: async (ctx: any) => {
        const code = ctx.params.code as string;
        const request = ctx.request as Request;
        const dest = await resolveAffiliateRedirect(code, {
          ip: request.headers.get("cf-connecting-ip")?.trim() || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "",
          ua: request.headers.get("user-agent") || "",
          referrer: request.headers.get("referer") || "",
        });
        return new Response(null, {
          status: 302,
          headers: { Location: dest || "/" },
        });
      },
    },
  },
});
