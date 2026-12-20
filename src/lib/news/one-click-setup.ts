import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const runOneClickSetupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { includeArticles?: boolean; includeServices?: boolean; maxArticles?: number }) => d)
  .handler(async ({ data, context }) => {
    if (!context.userId) throw new Error("Sign in required");
    const server = await import("./one-click-setup.server");
    await server.requireAdminUser(context.userId);
    return server.runOneClickSetup(context.userId, data);
  });

export const setupStatusFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in required");
    const server = await import("./one-click-setup.server");
    await server.requireAdminUser(context.userId);
    return server.setupStatus();
  });

export const migrationStatusFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in required");
    const server = await import("./one-click-setup.server");
    await server.requireAdminUser(context.userId);
    return server.migrationStatus();
  });

export const runMigrationsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in required");
    const server = await import("./one-click-setup.server");
    await server.requireAdminUser(context.userId);
    return server.runMigrations(context.userId);
  });
