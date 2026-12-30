/** Desk: EventsHub editor's picks. Legacy address: opens the same panel inside the desk shell. */
import { createFileRoute } from "@tanstack/react-router";
import { RedirectToDeskTab } from "@/components/desk-redirect";

export const Route = createFileRoute("/desk/eventshub-picks")({
  head: () => ({ meta: [{ title: "EventsHub editor's picks · Desk" }, { name: "robots", content: "noindex" }] }),
  component: () => <RedirectToDeskTab tab="eh-picks" />,
});
