import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { resolveAffiliateGoFn } from "@/lib/news/affiliate-go-function";

export const Route = createFileRoute("/go/$code")({
  loader: async ({ params }) => {
    try {
      return await resolveAffiliateGoFn({ data: { code: params.code } });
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
