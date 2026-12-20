import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { RoleRegisterPanel } from "@/components/role-register-panel";

export const Route = createFileRoute("/register/reporter")({
  head: () => ({
    meta: [
      { title: "Register · reporter · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SiteFrame>
      <RoleRegisterPanel kind="community_reporter" />
    </SiteFrame>
  );
}
