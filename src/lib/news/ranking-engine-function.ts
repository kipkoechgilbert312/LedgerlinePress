import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

async function requireStaff(context: any) {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const userId = context?.userId;
  if (!userId) throw new Error("Sign in required");
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  const role = String(rows[0]?.role || "");
  if (!["admin", "super_admin", "editor"].includes(role)) throw new Error("Staff only");
  return userId as string;
}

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
    await requireStaff(context);
    const mod = await import("./ranking-engine.server");
    return mod.getRankingWeights();
  });

export const getRankingSettingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(context);
    const mod = await import("./ranking-engine.server");
    return mod.getRankingSettings();
  });

export const saveRankingWeightsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, number>) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireStaff(context);
    const mod = await import("./ranking-engine.server");
    return mod.saveRankingWeights(data, userId);
  });

export const saveRankingSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireStaff(context);
    const mod = await import("./ranking-engine.server");
    return mod.saveRankingSettings(data, userId);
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

export const getRankingAnalyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { method?: string; limit?: number }) => d || {})
  .handler(async ({ data, context }) => {
    await requireStaff(context);
    const mod = await import("./ranking-engine.server");
    const method = data?.method || "todays-essential-reading";
    return mod.getRankingAnalytics(method, data?.limit || 15);
  });
