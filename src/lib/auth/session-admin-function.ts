import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const signOutAllSessionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./session-admin.server");
    return mod.signOutAllOtherSessions(String((context as { userId?: string })?.userId || ""));
  });
