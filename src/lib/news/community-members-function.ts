import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const communityMembersFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./community-members.server");
  return mod.listCommunityMembers();
});

export const myMemberConsentFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required");
    const mod = await import("./community-members.server");
    return mod.getMemberConsent(userId);
  });

export const setMemberConsentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { optIn: boolean }) => {
    if (typeof d?.optIn !== "boolean") throw new Error("Choose yes or no");
    return d;
  })
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required");
    const mod = await import("./community-members.server");
    return mod.setMemberConsent(userId, data.optIn);
  });
