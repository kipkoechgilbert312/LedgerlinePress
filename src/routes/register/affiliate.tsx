import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { RoleRegisterPanel } from "@/components/role-register-panel";

export const Route = createFileRoute("/register/affiliate")({
  head: () => ({
    meta: [
      { title: "Register as affiliate · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function AffiliateRegister() {
    return (
      <SiteFrame>
        <RoleRegisterPanel kind="affiliate" />
      </SiteFrame>
    );
  },
});
