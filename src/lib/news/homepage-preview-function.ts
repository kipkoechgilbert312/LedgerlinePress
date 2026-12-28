import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** Admin only. Returns the public stories a persona preview ranks. Read-only. */
export const homepagePreviewStoriesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./homepage-preview.server");
    await mod.assertHomepageAdmin(context.userId);
    return mod.loadPreviewStories();
  });
