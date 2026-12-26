import { createServerFn } from "@tanstack/react-start";

export const getRecipeHubSectionsFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./recipes.server");
  return mod.listRecipeSections();
});

export const listRecipesFn = createServerFn({ method: "GET" })
  .validator((d?: { limit?: number }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./recipes.server");
    return mod.listAllRecipes(data?.limit || 36);
  });

export const getHomeRecipesFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./recipes.server");
  return mod.listHomeRecipes(8);
});

