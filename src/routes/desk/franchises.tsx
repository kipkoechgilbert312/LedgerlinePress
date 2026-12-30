/** Legacy address: opens the franchise desk inside the admin shell. */
import { createFileRoute } from "@tanstack/react-router";
import { RedirectToDeskTab } from "@/components/desk-redirect";

export const Route = createFileRoute("/desk/franchises")({
  head: () => ({ meta: [{ title: "Editorial franchises · Desk" }, { name: "robots", content: "noindex" }] }),
  component: () => <RedirectToDeskTab tab="franchise-desk" />,
});
