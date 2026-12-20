import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { resolveAffiliateRedirect } from "@/lib/news/affiliates";

export const Route = createFileRoute("/go/$code")({
  loader: async ({ params }) => {
    try {
      const dest = await resolveAffiliateRedirect(params.code, {
        ip: request?.headers?.get?.("cf-connecting-ip")?.trim() || request?.headers?.get?.("x-forwarded-for")?.split(",")[0]?.trim() || "",
        ua: request?.headers?.get?.("user-agent") || "",
        referrer: request?.headers?.get?.("referer") || "",
      });
      return { dest: dest || "/" };
    } catch {
      return { dest: "/" };
    }
  },
  component: function GoPage() {
    const { dest } = Route.useLoaderData();
    useEffect(() => {
      window.location.replace(dest);
    }, [dest]);
    return (
      <p style={{ fontFamily: "system-ui", padding: 24 }}>
        Redirecting…
      </p>
    );
  },
});
