import { createFileRoute, redirect } from "@tanstack/react-router";
import { resolveSponsorClickFn } from "@/lib/news/sponsor-click";

export const Route = createFileRoute("/sponsor-click/$id")({
  loader: async ({ params }) => {
    const r = await resolveSponsorClickFn({ data: { id: params.id } });
    if (r.url) throw redirect({ href: r.url });
    throw redirect({ to: "/newsletter" });
  },
  component: () => null,
});
