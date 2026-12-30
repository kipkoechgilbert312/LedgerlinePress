import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** Public: the rules shape what every visitor sees. Contains no private data. */
export const getHomepageRulesFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./homepage-rules.server");
  return mod.loadHomepageRules();
});

export const saveHomepageRuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: unknown) => d)
  .handler(async ({ context, data }) => {
    const mod = await import("./homepage-rules.server");
    return mod.saveHomepageRule(context.userId, data);
  });

export const restoreDefaultHomepageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./homepage-rules.server");
    return mod.restoreDefaultHomepage(context.userId);
  });

export const listRuleVersionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./homepage-rules.server")).listRuleVersions(context.userId) as any);

export const rollbackRulesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => (await import("./homepage-rules.server")).rollbackRules(context.userId, String(data.id)));
