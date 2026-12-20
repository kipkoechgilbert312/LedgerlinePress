import { createServerFn } from "@tanstack/react-start";

const server = () => import("./hr-integrations.server");

export const employerKanbanFn = createServerFn({ method: "GET" })
  .validator((data?: { jobId?: string }) => data || {})
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.employerKanbanFn({ data } as any);
  });

export const employerMoveKanbanFn = createServerFn({ method: "POST" })
  .validator((data: {
    applicationId: string;
    column: string;
    order?: number;
    notify?: boolean;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.employerMoveKanbanFn({ data } as any);
  });

export const employerReportFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await server();
    return mod.employerReportFn();
  });
