import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const seedEditorialSectionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./editorial-sections.server");
    // Require staff by attempting a privileged write path check
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required");
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
    const role = String(rows[0]?.role || "");
    if (!["admin", "super_admin", "editor"].includes(role)) throw new Error("Staff only");
    return mod.seedEditorialSections(userId);
  });

export const listEditorialSectionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { includeArchived?: boolean }) => d || {})
  .handler(async ({ data, context }) => {
    const mod = await import("./editorial-sections.server");
    // soft: any staff - use list without require for read after auth
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId} limit 1`;
    const role = String(rows[0]?.role || "");
    if (!["admin", "super_admin", "editor"].includes(role)) throw new Error("Staff only");
    return mod.listEditorialSections(data);
  });

export const saveEditorialSectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./editorial-sections.server");
    return mod.saveEditorialSection(data, context);
  });

export const reorderEditorialSectionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { ids: string[] }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./editorial-sections.server");
    return mod.reorderEditorialSections(data.ids || [], context);
  });

export const addEditorialSectionItemFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { sectionId: string; articleId?: string; slug?: string; rank?: number; pinned?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./editorial-sections.server");
    return mod.addSectionItem(data, context);
  });

export const removeEditorialSectionItemFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { sectionId: string; articleId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./editorial-sections.server");
    return mod.removeSectionItem(data, context);
  });

export const listEditorialSectionItemsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { sectionId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./editorial-sections.server");
    return mod.listSectionItems(data.sectionId, context);
  });

export const getHomepageEditorialSectionsFn = createServerFn({ method: "GET" })
  .validator((d: { limitSections?: number }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./editorial-sections.server");
    return mod.getHomepageEditorialSections(data);
  });

export const getRelatedByEditorialLabelsFn = createServerFn({ method: "GET" })
  .validator((d: { articleId: string; limit?: number }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./editorial-sections.server");
    return mod.getRelatedByEditorialLabels(data.articleId, data.limit);
  });

export const setArticleEditorialFlagsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./editorial-sections.server");
    return mod.setArticleEditorialFlags(data as any, context);
  });
