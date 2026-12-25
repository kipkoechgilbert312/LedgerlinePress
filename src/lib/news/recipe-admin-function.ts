import { createServerFn } from "@tanstack/react-start";

export const listRecipeCategoriesFn = createServerFn({ method: "GET" })
  .validator((d?: { all?: boolean }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./recipe-admin.server");
    return mod.listRecipeCategories(!!data?.all);
  });

export const adminSaveRecipeCategoryFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data }) => {
    const mod = await import("./recipe-admin.server");
    return mod.saveRecipeCategory(data);
  });

export const adminDeleteRecipeCategoryFn = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./recipe-admin.server");
    return mod.deleteRecipeCategory(data.id);
  });

export const adminListPendingRecipesFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./recipe-admin.server");
  return mod.listPendingRecipes();
});

export const adminListPublishedRecipesFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./recipe-admin.server");
  return mod.listPublishedRecipesAdmin();
});

export const adminSetRecipeStatusFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; status: string; recipeCategorySlug?: string; category?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./recipe-admin.server");
    return mod.setRecipeStatus(data);
  });

export const adminUpdateRecipeMetaFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; title?: string; category?: string; recipeCategorySlug?: string; dek?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./recipe-admin.server");
    return mod.updateRecipeMeta(data);
  });
