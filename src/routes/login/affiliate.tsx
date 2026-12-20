import { createFileRoute } from "@tanstack/react-router";
import { RoleAuthPanel } from "@/components/role-auth-panel";

export const Route = createFileRoute("/login/affiliate")({
  head: () => ({
    meta: [
      { title: "Affiliate sign in · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function AffiliateLogin() {
    return <RoleAuthPanel kind="affiliate" />;
  },
});
