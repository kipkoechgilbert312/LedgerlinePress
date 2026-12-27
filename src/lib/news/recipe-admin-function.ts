import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

async function requireAdmin(context: any) {
  const { getSql } = await import("@/lib/db");
  const found = await (await getSql()).query(`select role from profiles where user_id = $1 limit 1`, [context?.userId]);
  if (!["admin", "super_admin", "editor"].includes(String(found[0]?.role))) throw new Error("Admins only");
}

export const listRecipeCategoriesFn = createServerFn({ method: "POST" })
  .validator((d?: { all?: boolean }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./recipe-admin.server");
    return mod.listRecipeCategories(!!data?.all);
  });

export const adminSaveRecipeCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const mod = await import("./recipe-admin.server");
    return mod.saveRecipeCategory(data);
  });

export const adminDeleteRecipeCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const mod = await import("./recipe-admin.server");
    return mod.deleteRecipeCategory(data.id);
  });

export const adminListPendingRecipesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware]).handler(async ({ context }) => {
  await requireAdmin(context);
  const mod = await import("./recipe-admin.server");
  return mod.listPendingRecipes();
});

export const adminListPublishedRecipesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware]).handler(async ({ context }) => {
  await requireAdmin(context);
  const mod = await import("./recipe-admin.server");
  return mod.listPublishedRecipesAdmin();
});

export const adminSetRecipeStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string; recipeCategorySlug?: string; category?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const mod = await import("./recipe-admin.server");
    return mod.setRecipeStatus(data);
  });

export const adminUpdateRecipeMetaFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; title?: string; category?: string; recipeCategorySlug?: string; dek?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const mod = await import("./recipe-admin.server");
    return mod.updateRecipeMeta(data);
  });
