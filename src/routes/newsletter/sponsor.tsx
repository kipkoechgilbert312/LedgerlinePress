import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Newsletter sponsorship is booked through the advertising placement system.
 * Bookings are reviewed by an administrator before payment and publication.
 */
export const Route = createFileRoute("/newsletter/sponsor")({
  beforeLoad: () => {
    throw redirect({ to: "/advertiser", hash: "create" });
  },
  component: () => null,
});
