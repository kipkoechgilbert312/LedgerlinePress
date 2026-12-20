import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./community-admin.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const listCommunityCategoriesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).listCategories(uid(context)));

export const saveCommunityCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).saveCategory(uid(context), data));

export const deleteCommunityCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).deleteCategory(uid(context), String(data?.id || "")));

export const reorderCommunityCategoriesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).reorderCategories(uid(context), Array.isArray(data?.ids) ? data.ids : []));

export const listHomepageSectionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).listSections(uid(context)));

export const saveHomepageSectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).saveSection(uid(context), data));

export const deleteHomepageSectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).deleteSection(uid(context), String(data?.id || "")));

export const moveHomepageSectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).moveSection(uid(context), String(data?.id || ""), data?.direction === "up" ? "up" : "down"),
  );

export const liveHomepageSectionsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await srv()).liveHomepageSections(),
);

export const reorderHomepageSectionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).reorderSections(uid(context), String(data?.slot || ""), Array.isArray(data?.ids) ? data.ids : []),
  );
