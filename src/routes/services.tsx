/**
 * /services layout — career & writing services (CV builder, cover letters, etc.).
 * SkillMarket was removed: this path is no longer a freelancers marketplace.
 * Child routes: /services/, /services/cv-builder, /services/cover-letter, /services/$slug
 */
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Career services · LedgerlinePress" },
      {
        name: "description",
        content: "CV builder, cover letters, and career writing services from LedgerlinePress.",
      },
    ],
  }),
  component: ServicesLayout,
});

function ServicesLayout() {
  return <Outlet />;
}
