import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./hub-categories.server");

export const listHubCategoriesFn = createServerFn({ method: "GET" })
  .validator((d: { hubKey: string; all?: boolean } = { hubKey: "events" }) => d)
  .handler(async ({ data }) => (await server()).listHubCategories(data.hubKey, Boolean(data.all)));

export const adminSaveHubCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      hubKey: string;
      slug: string;
      name: string;
      sortOrder?: number;
      enabled?: boolean;
    }) => d,
  )
  .handler(async ({ data }) => (await server()).adminSaveHubCategory(data));

export const adminDeleteHubCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => (await server()).adminDeleteHubCategory(data.id));

export const seedHubCategoriesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).seedHubCategories(true));
