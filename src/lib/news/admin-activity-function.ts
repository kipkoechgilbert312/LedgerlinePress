import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

/** Staff: the live activity feed. */
export const adminActivityFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const me = await sql`select role from profiles where user_id = ${(context as any).userId} limit 1`;
    if (!["admin", "super_admin", "editor"].includes(String(me[0]?.role || ""))) throw new Error("Staff only");
    const mod = await import("./admin-activity.server");
    return mod.listActivity();
  });
