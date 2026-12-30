/** Desk: EventsHub audit trail. Legacy address: opens the same panel inside the desk shell. */
import { createFileRoute } from "@tanstack/react-router";
import { RedirectToDeskTab } from "@/components/desk-redirect";

export const Route = createFileRoute("/desk/eventshub-audit")({
  head: () => ({ meta: [{ title: "EventsHub audit · Desk" }, { name: "robots", content: "noindex" }] }),
  component: () => <RedirectToDeskTab tab="eh-audit" />,
});
