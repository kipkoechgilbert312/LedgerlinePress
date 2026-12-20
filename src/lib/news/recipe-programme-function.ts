import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { parseRecipeSort } from "./recipe-programme";

const srv = () => import("./recipe-programme.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const getRecipeProgrammeFn = createServerFn({ method: "GET" }).handler(async () =>
  (await srv()).getRecipeProgramme(),
);

export const setRecipeProgrammeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).setRecipeProgramme(uid(context), data?.enabled === true));

export const submitAuthorRecipeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).submitAuthorRecipe(uid(context), (data || {}) as any));

export const listPublicRecipesFn = createServerFn({ method: "GET" })
  .validator((d: any) => d || {})
  .handler(async ({ data }) => (await srv()).listPublicRecipes(parseRecipeSort(data?.sort), Number(data?.limit) || 24));
