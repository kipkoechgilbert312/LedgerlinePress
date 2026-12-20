import { createFileRoute } from "@tanstack/react-router";
import { EventHubAuthPanel } from "@/components/eventhub-auth-panel";

export const Route = createFileRoute("/login/events")({
  head: () => ({
    meta: [
      { title: "EventsHub Organizer Sign in · LedgerlinePress" },
      { name: "robots", content: "noindex" },
      {
        name: "description",
        content: "Sign in to your EventsHub organizer studio — manage events, tickets, attendees and payouts.",
      },
    ],
  }),
  component: function EventsLogin() {
    return <EventHubAuthPanel initialMode="login" />;
  },
});
