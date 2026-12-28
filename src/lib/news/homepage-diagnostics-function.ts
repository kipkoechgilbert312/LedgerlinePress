import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** Admin only. Per-section diagnostics from the real server-side selection. Read-only. */
export const homepageDiagnosticsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: unknown) => {
    const o = (d && typeof d === "object" ? d : {}) as { personaId?: unknown };
    return { personaId: typeof o.personaId === "string" ? o.personaId.slice(0, 60) : "" };
  })
  .handler(async ({ context, data }) => {
    const mod = await import("./homepage-diagnostics.server");
    return mod.computeHomepageDiagnostics(context.userId, data.personaId);
  });
