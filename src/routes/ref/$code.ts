import { createFileRoute } from "@tanstack/react-router";
import { recordClick } from "@/lib/affiliate/attribution";
import { getRequest } from "@tanstack/react-start/server";

/**
 * Public referral redirect: /ref/{code}
 * Records server-side click, sets first-party cookie, redirects safely.
 */
export const Route = createFileRoute("/ref/$code")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const code = params.code || "";
        const url = new URL(request.url);
        const campaign = url.searchParams.get("campaign") || url.searchParams.get("c") || "";
        const dest = url.searchParams.get("to") || "";

        const req = getRequest();
        const ip =
          req?.headers?.get("cf-connecting-ip") ||
          req?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          "";
        const ua = req?.headers?.get("user-agent") || "";
        const referrer = req?.headers?.get("referer") || "";

        const result = await recordClick({
          code,
          campaign,
          landingPath: dest || undefined,
          referrer,
          ip,
          userAgent: ua,
        });

        if (!result) {
          return new Response(null, { status: 302, headers: { Location: "/" } });
        }

        const isHttps = url.protocol === "https:";
        const cookie = [
          `llp_aff_token=${encodeURIComponent(result.token)}`,
          "Path=/",
          "Max-Age=2592000",
          "SameSite=Lax",
          isHttps ? "Secure" : "",
        ]
          .filter(Boolean)
          .join("; ");

        return new Response(null, {
          status: 302,
          headers: {
            Location: result.redirectPath || "/",
            "Set-Cookie": cookie,
          },
        });
      },
    },
  },
});
