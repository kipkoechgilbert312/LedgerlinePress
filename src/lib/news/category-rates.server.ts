/** Server-only: read and change category reward rates. Staff only for changes. */
import { getSql } from "@/lib/db";
import { clampMultiplierBps, DEFAULT_MULTIPLIER_BPS, rateFor } from "./category-rates";

const STAFF = new Set(["admin", "super_admin", "editor"]);

export async function listCategoryRates() {
  const sql = await getSql();
  const rows = await sql.query(`select category, multiplier_bps, enabled from category_reward_rates order by category`);
  return (rows as any[]).map((r) => ({
    category: String(r.category),
    multiplierBps: clampMultiplierBps(r.multiplier_bps),
    enabled: r.enabled === true,
  }));
}

/** Used by the paid-view calculation. Missing or disabled categories pay 1.0x. */
export async function categoryRateBps(category: string): Promise<number> {
  if (!category) return DEFAULT_MULTIPLIER_BPS;
  try {
    const rates = await listCategoryRates();
    return rateFor(category, rates);
  } catch {
    return DEFAULT_MULTIPLIER_BPS;
  }
}

export async function setCategoryRate(actorId: string, input: { category: string; multiplierBps: number; enabled: boolean }) {
  if (!actorId) throw new Error("Sign in required.");
  const sql = await getSql();
  const roles = await sql.query(`select role from profiles where user_id = $1 limit 1`, [actorId]);
  if (!STAFF.has(String((roles[0] as any)?.role || "").toLowerCase())) throw new Error("Not authorised.");
  const category = String(input.category || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
  if (!category) throw new Error("Choose a category.");
  const bps = clampMultiplierBps(input.multiplierBps);
  await sql.query(
    `insert into category_reward_rates (category, multiplier_bps, enabled, updated_at)
     values ($1, $2, $3, now())
     on conflict (category) do update set multiplier_bps = excluded.multiplier_bps, enabled = excluded.enabled, updated_at = now()`,
    [category, bps, input.enabled === true],
  );
  return { category, multiplierBps: bps, enabled: input.enabled === true };
}
