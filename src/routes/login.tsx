import { createFileRoute, Outlet, useChildMatches } from "@tanstack/react-router";
import { RoleAuthPanel } from "@/components/role-auth-panel";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function Login() {
    // /login/events, /login/author, … are children of /login. Render them when active,
    // otherwise the generic subscriber panel replaced every role-specific login page.
    const childMatches = useChildMatches();
    if (childMatches.length > 0) return <Outlet />;
    return <RoleAuthPanel kind="subscriber" />;
  },
});
