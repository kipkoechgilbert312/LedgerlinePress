import { createFileRoute } from "@tanstack/react-router";
import { RequireAuth } from "@/lib/auth/gates";
import { AdminFrontpageMonetizePanel } from "@/components/admin-frontpage-monetize-panel";

export const Route = createFileRoute("/desk/frontpage-monetize")({
  head: () => ({
    meta: [
      { title: "Front page rotation & ads · Desk" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <RequireAuth>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <AdminFrontpageMonetizePanel />
      </div>
    </RequireAuth>
  ),
});
