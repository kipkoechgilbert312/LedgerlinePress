import { pageHead } from "@/lib/news/seo-page";
import { createFileRoute, redirect } from "@tanstack/react-router";

/** Open Feed removed from the public product surface. */
export const Route = createFileRoute("/open-feed")({
  head: ({ matches }) => pageHead("/open-feed", "Open Feed", "Read and post short updates from the LedgerlinePress community on Open Feed.", matches),
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
  component: () => null,
});
