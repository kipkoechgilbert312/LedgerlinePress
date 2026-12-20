import { createFileRoute } from "@tanstack/react-router";
import { RoleAuthPanel } from "@/components/role-auth-panel";

export const Route = createFileRoute("/login/employer")({
  head: () => ({
    meta: [
      { title: "Employer sign in · CareerBridge · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function Login() {
    return <RoleAuthPanel kind="employer" />;
  },
});
