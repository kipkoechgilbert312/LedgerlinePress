/** Desk: EventsHub payouts and refunds. Legacy address: opens the same panel inside the desk shell. */
import { createFileRoute } from "@tanstack/react-router";
import { RedirectToDeskTab } from "@/components/desk-redirect";

export const Route = createFileRoute("/desk/eventshub-finance")({
  head: () => ({ meta: [{ title: "EventsHub payouts and refunds · Desk" }, { name: "robots", content: "noindex" }] }),
  component: () => <RedirectToDeskTab tab="eh-payouts" />,
});
