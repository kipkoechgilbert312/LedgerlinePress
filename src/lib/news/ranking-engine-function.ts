import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const listRankingMethodsFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./ranking-engine.server");
  return {
    meta: mod.rankingEngineMeta(),
    methods: mod.listRankingMethods(),
  };
});

export const getRankingWeightsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./ranking-engine.server");
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId} limit 1`;
    const role = String(rows[0]?.role || "");
    if (!["admin", "super_admin", "editor"].includes(role)) throw new Error("Staff only");
    return mod.getRankingWeights();
  });

export const saveRankingWeightsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, number>) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./ranking-engine.server");
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const userId = (context as any).userId;
    const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
    const role = String(rows[0]?.role || "");
    if (!["admin", "super_admin", "editor"].includes(role)) throw new Error("Staff only");
    return mod.saveRankingWeights(data, userId);
  });

export const rankContentFn = createServerFn({ method: "GET" })
  .validator((d: { method: string; limit?: number; category?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./ranking-engine.server");
    return mod.rankByMethod(data.method, {
      limit: data.limit,
      category: data.category,
    });
  });
