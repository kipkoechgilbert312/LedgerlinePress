import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** The signed-in caller's own contribution summary. Owner-only by construction. */
export const myContributionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./my-contributions.server");
    return mod.loadMyContributions(context.userId);
  });
