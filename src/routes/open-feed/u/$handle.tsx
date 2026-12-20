import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/open-feed/u/$handle")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
  component: () => null,
});
