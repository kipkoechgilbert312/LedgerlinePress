import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const sendTestEmailFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { to: string }) => d)
  .handler(async ({ data, context }) => {
    const { requireRole, ADMIN_ROLES } = await import("@/lib/auth/staff-guard.server");
    await requireRole(context, ADMIN_ROLES);
    const mod = await import("./email-test.server");
    return mod.sendTestEmailTo(data.to);
  });
