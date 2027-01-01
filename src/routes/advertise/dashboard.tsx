import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Campaigns now live inside the advertiser dashboard. Old links are redirected
 * to the Campaigns tab there.
 */
export const Route = createFileRoute("/advertise/dashboard")({
  beforeLoad: () => {
    throw redirect({ to: "/advertiser", hash: "campaigns" });
  },
});
