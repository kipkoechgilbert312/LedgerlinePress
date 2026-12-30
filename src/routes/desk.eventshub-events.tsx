/** Desk: EventsHub events management. Legacy address: opens the same panel inside the desk shell. */
import { createFileRoute } from "@tanstack/react-router";
import { RedirectToDeskTab } from "@/components/desk-redirect";

export const Route = createFileRoute("/desk/eventshub-events")({
  head: () => ({ meta: [{ title: "EventsHub events · Desk" }, { name: "robots", content: "noindex" }] }),
  component: () => <RedirectToDeskTab tab="eh-events" />,
});
