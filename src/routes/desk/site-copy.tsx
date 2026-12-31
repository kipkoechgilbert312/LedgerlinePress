/** Legacy address: opens Website settings inside the admin shell. */
import { createFileRoute } from "@tanstack/react-router";
import { RedirectToDeskTab } from "@/components/desk-redirect";

export const Route = createFileRoute("/desk/site-copy")({
  head: () => ({ meta: [{ title: "Website settings · Desk" }, { name: "robots", content: "noindex" }] }),
  component: () => <RedirectToDeskTab tab="site-copy" />,
});
