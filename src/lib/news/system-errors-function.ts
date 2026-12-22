import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const reportSystemErrorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { level?: string; source?: string; message: string; stack?: string; path?: string; env?: string; meta?: Record<string, any> }) => data)
  .handler(async ({ data, context }: any) => (await import("./system-errors.server")).reportSystemErrorFn({ data })) as any;

export const adminGetErrorWithCodeFn = createServerFn({ method: "GET" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data, context }: any) => (await import("./system-errors.server")).adminGetErrorWithCodeFn({ data })) as any;

export const reportSqlErrorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { message: string; stack?: string; sql?: string; path?: string; source?: string }) => data)
  .handler(async ({ data, context }: any) => (await import("./system-errors.server")).reportSqlErrorFn({ data })) as any;

export const adminListSqlErrorsFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => (await import("./system-errors.server")).adminListSqlErrorsFn()) as any;

export const adminPreviewMigrationFn = createServerFn({ method: "GET" })
  .validator((data: { path: string }) => data)
  .handler(async ({ data, context }: any) => (await import("./system-errors.server")).adminPreviewMigrationFn({ data })) as any;
