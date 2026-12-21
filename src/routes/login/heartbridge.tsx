import { createFileRoute } from "@tanstack/react-router";
import { RoleAuthPanel } from "@/components/role-auth-panel";

export const Route = createFileRoute("/login/heartbridge")({
  head: () => ({
    meta: [
      { title: "HeartBridge sign in · LedgerlinePress" },
      { name: "robots", content: "noindex" },
      {
        name: "description",
        content: "Sign in to your HeartBridge account to access Advice Corner, partners and your dashboard.",
      },
    ],
  }),
  component: function Login() {
    return <RoleAuthPanel kind="heartbridge" />;
  },
});
