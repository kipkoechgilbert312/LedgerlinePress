import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** Public: which account types may register right now. */
export const registrationGatesFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./registration-gates.server");
  return {
    gates: await mod.getRegistrationGates(),
    list: mod.REGISTRATION_GATES,
  };
});

/** Admin only: open or close registration for one account type. */
export const adminSetRegistrationGateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { key: string; enabled: boolean }) => ({
    key: String(d?.key ?? ""),
    enabled: d?.enabled === true,
  }))
  .handler(async ({ data, context }) => {
    const { callerIsAdmin } = await import("./roles.server");
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    const mod = await import("./registration-gates.server");
    return mod.setRegistrationGate(data.key, data.enabled);
  });
