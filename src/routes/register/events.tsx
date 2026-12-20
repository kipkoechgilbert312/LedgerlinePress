import { createFileRoute } from "@tanstack/react-router";
import { EventHubAuthPanel } from "@/components/eventhub-auth-panel";

export const Route = createFileRoute("/register/events")({
  head: () => ({
    meta: [
      { title: "Create EventsHub Organizer Account · LedgerlinePress" },
      { name: "robots", content: "noindex" },
      {
        name: "description",
        content: "Register as an event organizer on EventsHub — create events, sell tickets and manage attendees.",
      },
    ],
  }),
  component: function EventsRegister() {
    return <EventHubAuthPanel initialMode="register" />;
  },
});
