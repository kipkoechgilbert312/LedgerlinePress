import { createServerFn } from "@tanstack/react-start";

export const adminListMigrationsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./admin-migrations.server");
    return mod.adminListMigrationsFn();
  });

export const adminRunPendingMigrationsFn = createServerFn({ method: "POST" })
  .validator((d?: { stopOnError?: boolean }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./admin-migrations.server");
    return mod.adminRunPendingMigrationsFn({ data } as any);
  });

export const adminRunOneMigrationFn = createServerFn({ method: "POST" })
  .validator((d: { name: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./admin-migrations.server");
    return mod.adminRunOneMigrationFn({ data } as any);
  });
