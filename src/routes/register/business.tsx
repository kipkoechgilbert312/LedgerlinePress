import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { RoleRegisterPanel } from "@/components/role-register-panel";

export const Route = createFileRoute("/register/business")({
  head: () => ({
    meta: [
      { title: "Register · BizConnect · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SiteFrame>
      <RoleRegisterPanel kind="business_connect" />
    </SiteFrame>
  );
}
