import { createFileRoute } from "@tanstack/react-router";
import { AdminSiteControlsPanel } from "@/components/admin-site-controls-panel";

export const Route = createFileRoute("/desk/site-controls")({
  component: () => (
    <div className="p-4">
      <AdminSiteControlsPanel />
    </div>
  ),
});
