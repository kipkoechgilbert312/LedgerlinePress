import { createFileRoute } from "@tanstack/react-router";
import { RoleAuthPanel } from "@/components/role-auth-panel";

export const Route = createFileRoute("/login/entertainment")({
  head: () => ({
    meta: [
      { title: "Entertainment sign in · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function Login() {
    return <RoleAuthPanel kind={"entertainment" as any} />;
  },
});
