import { createFileRoute, redirect } from "@tanstack/react-router";

/** Open Feed removed from the public product surface. */
export const Route = createFileRoute("/register/open-feed")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
  component: () => null,
});
