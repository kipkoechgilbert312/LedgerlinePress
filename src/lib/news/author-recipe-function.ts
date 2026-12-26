import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const authorSubmitRecipeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = String((context as any)?.userId || (context as any)?.user?.id || "");
    if (!userId) throw new Error("Sign in required");
    const mod = await import("./author-recipe.server");
    return mod.submitAuthorRecipe(userId, data);
  });
