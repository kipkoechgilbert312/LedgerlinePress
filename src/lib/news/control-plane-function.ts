import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const openControlIncidentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    domain: string;
    title: string;
    detail?: string;
    severity?: string;
    owner?: string;
    deadline?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./control-plane.server");
    return m.openControlIncidentFn({ data, context });
  });

export const resolveControlIncidentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./control-plane.server");
    return m.resolveControlIncidentFn({ data, context });
  });

export const controlPlaneDashboardFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./control-plane.server");
    return m.controlPlaneDashboardFn({ context });
  });
