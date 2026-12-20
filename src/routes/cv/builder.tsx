/**
 * Alias: job seekers and authors use the same premium CV builder.
 * Canonical path is /services/cv-builder (preview free, paid download, admin-priced).
 */
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/cv/builder")({
  beforeLoad: () => {
    throw redirect({ to: "/services/cv-builder" });
  },
  component: () => null,
});
