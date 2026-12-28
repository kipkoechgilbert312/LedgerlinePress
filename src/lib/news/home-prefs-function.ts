/**
 * Server functions for homepage personalisation. All are authenticated and none is
 * stored in the shared site-level homepage cache (strategy section 10).
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

// Personal reads use POST so that no shared cache or CDN can store a reader's response.
export const getHomePrefsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./home-prefs.server");
    return mod.loadHomePrefs(context.userId);
  });

export const saveHomePrefsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: unknown) => d)
  .handler(async ({ context, data }) => {
    const mod = await import("./home-prefs.server");
    return mod.saveHomePrefs(context.userId, data);
  });

export const resetHomePrefsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./home-prefs.server");
    return mod.resetHomePrefs(context.userId);
  });

export const setStoryFeedbackFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: unknown) => d)
  .handler(async ({ context, data }) => {
    const o = (data && typeof data === "object" ? data : {}) as { storyId?: unknown; hidden?: unknown };
    const mod = await import("./home-prefs.server");
    return mod.setStoryHidden(context.userId, o.storyId, o.hidden === true);
  });

export const getRecentCategoriesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./home-prefs.server");
    return mod.loadRecentCategories(context.userId);
  });

export const setTopicFeedbackFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: unknown) => d)
  .handler(async ({ context, data }) => {
    const o = (data && typeof data === "object" ? data : {}) as { topic?: unknown; mode?: unknown };
    const mode = o.mode === "more" || o.mode === "less" ? o.mode : "clear";
    const mod = await import("./home-prefs.server");
    return mod.setTopicFeedback(context.userId, o.topic, mode);
  });

export const getReadStoryIdsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./home-prefs.server");
    return mod.loadReadStoryIds(context.userId);
  });

export const getMyContextFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./home-prefs.server");
    return mod.loadMyContext(context.userId);
  });

export const getFollowedAuthorsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./home-prefs.server");
    return mod.loadFollowedAuthors(context.userId);
  });
