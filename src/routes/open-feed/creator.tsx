import { createFileRoute, redirect } from "@tanstack/react-router";

/** Open Feed removed from the public product surface. */
export const Route = createFileRoute("/open-feed/creator")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
  component: () => null,
});
