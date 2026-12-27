import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

/** Public: pathways the register, login and chooser screens show (staff excluded). */
export const accountPathwaysFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const mod = await import("./account-pathways.server");
    return await mod.listPathways();
  } catch {
    return [];
  }
});

/** Admin: save the copy of one pathway. */
export const adminSavePathwayFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({
    key: String(d?.key ?? "").slice(0, 60),
    fields: d?.fields && typeof d.fields === "object" ? d.fields : {},
  }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await sql`select role from profiles where user_id = ${(context as any).userId} limit 1`;
    if (!["admin", "super_admin"].includes(String(me[0]?.role || ""))) throw new Error("Admins only");
    const mod = await import("./account-pathways.server");
    return mod.savePathway(data.key, data.fields);
  });
