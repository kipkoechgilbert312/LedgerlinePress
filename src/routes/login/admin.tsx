import { createFileRoute } from "@tanstack/react-router";
import { RoleAuthPanel } from "@/components/role-auth-panel";

export const Route = createFileRoute("/login/admin")({
  head: () => ({
    meta: [
      { title: "Staff sign in · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function Login() {
    return <RoleAuthPanel kind="admin" />;
  },
});
