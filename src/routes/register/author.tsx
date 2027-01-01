import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { AuthorEntry } from "@/components/author-entry";

export const Route = createFileRoute("/register/author")({
  head: () => ({
    meta: [
      { title: "Register · author · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SiteFrame>
      <AuthorEntry />
    </SiteFrame>
  );
}
