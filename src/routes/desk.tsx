import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { DeskApp } from "@/components/desk-app";

export const Route = createFileRoute("/desk")({
  head: () => ({
    meta: [
      { title: "The desk · Ledgerline" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: DeskRoutePage,
});

function DeskRoutePage() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return path.replace(/\/$/, "") === "/desk" ? <DeskApp /> : <Outlet />;
}
