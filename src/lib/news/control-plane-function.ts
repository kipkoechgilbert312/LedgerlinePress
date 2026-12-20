import { createServerFn } from "@tanstack/react-start";

export const openControlIncidentFn = createServerFn({ method: "POST" })
  .validator((d: {
    domain: string;
    title: string;
    detail?: string;
    severity?: string;
    owner?: string;
    deadline?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./control-plane.server");
    return m.openControlIncidentFn({ data });
  });

export const resolveControlIncidentFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; status: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./control-plane.server");
    return m.resolveControlIncidentFn({ data });
  });

export const controlPlaneDashboardFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./control-plane.server");
    return m.controlPlaneDashboardFn();
  });
