/** Desk: EventsHub reconciliation. Legacy address: opens the same panel inside the desk shell. */
import { createFileRoute } from "@tanstack/react-router";
import { RedirectToDeskTab } from "@/components/desk-redirect";

export const Route = createFileRoute("/desk/eventshub-reconciliation")({
  head: () => ({ meta: [{ title: "EventsHub reconciliation · Desk" }, { name: "robots", content: "noindex" }] }),
  component: () => <RedirectToDeskTab tab="eh-reconciliation" />,
});
