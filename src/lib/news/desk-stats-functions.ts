/** Desk analytics and security log. Kept apart from api.server so browser code never imports it. */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

async function requireRole(userId: string, roles: string[]) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${userId}`;
  if (!roles.includes(String(me[0]?.role))) throw new Error("Staff only.");
}

export const analyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireRole(context.userId, ["admin", "super_admin", "editor"]);
    const { dailyReport, indexedArticles } = await import("./analytics");
    return { days: await dailyReport(14), indexed: await indexedArticles() };
  });

export const securityEventsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireRole(context.userId, ["admin", "super_admin"]);
    const { recentSecurityEvents } = await import("./security");
    return recentSecurityEvents(50);
  });
