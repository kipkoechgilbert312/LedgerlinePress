import { createFileRoute } from "@tanstack/react-router";
import { RoleAuthPanel } from "@/components/role-auth-panel";

export const Route = createFileRoute("/login/seeker")({
  head: () => ({
    meta: [
      { title: "Seeker sign in · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function Login() {
    return <RoleAuthPanel kind="career_seeker" />;
  },
});
