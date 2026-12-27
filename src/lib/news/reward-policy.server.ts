/**
 * Reader reward policy: author and reader pools, funding, ad revenue, fraud holds and reports.
 * Every rate and percentage is stored in site_settings and edited in Desk -> Reader earn.
 */
import { getSql } from "@/lib/db";
import { ensureRuntimeSchema } from "./runtime-schema.server";

const text = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => Number(v) || 0;

/** Who draws from which pool: people with the author role use the author pool. */
export async function rewardAudience(sql: any, userId: string): Promise<"reader" | "author"> {
  const r = await sql`select role from profiles where user_id = ${userId} limit 1`;
  return text(r[0]?.role) === "author" ? "author" : "reader";
}

/** Records money spent from one pool. */
export async function spendPool(sql: any, audience: "reader" | "author", cents: number) {
  if (cents <= 0) return;
  if (audience === "author") {
    await sql`update site_settings set author_pool_paid_cents = author_pool_paid_cents + ${cents} where id = 1`;
  } else {
    await sql`update site_settings set reader_pool_paid_cents = reader_pool_paid_cents + ${cents} where id = 1`;
  }
}

/**
 * Holds a reader's reward when they exceed the hourly limit, and flags the account for review
 * (one open flag per account per day). Returns the message to show, or null to continue.
 */
export async function fraudHold(sql: any, userId: string, settings: { maxCreditsPerHour: number }): Promise<string | null> {
  const max = settings.maxCreditsPerHour;
  if (!max || max <= 0) return null;
  const r = await sql`select count(*)::int as n from reader_earn_events where user_id = ${userId} and created_at > now() - interval '1 hour'`;
  if (num(r[0]?.n) < max) return null;
  const open = await sql`select 1 from reward_flags where user_id = ${userId} and status = 'open' and created_at > now() - interval '24 hours' limit 1`;
  if (!open[0]) {
    await sql`insert into reward_flags (id, user_id, reason, status) values (${crypto.randomUUID()}, ${userId}, ${`More than ${max} rewards in one hour`}, 'open')`;
  }
  return "Your reward is on hold while we review recent activity.";
}

/** Admin: adds funding, split between the reader and author pools by the configured percentage. */
export async function fundPools(adminId: string, cents: number, note: string, kind: string) {
  try {
    await ensureRuntimeSchema();
  } catch (err) {
    console.error("[funding] schema check failed; continuing", err);
  }
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Only admins can add funding.");
  const amt = Math.round(Number(cents) || 0);
  if (amt <= 0) throw new Error("Enter an amount above zero.");
  const s = await sql`select reader_pool_share_percent from site_settings where id = 1`;
  const readerPct = Math.min(100, Math.max(0, num(s[0]?.reader_pool_share_percent ?? 80)));
  const readerPart = Math.round((amt * readerPct) / 100);
  const authorPart = amt - readerPart;
  const clean = String(note || "").slice(0, 160);
  // One ledger entry funds both pools.
  const lines = [
    { a: "bank_cash", s: "debit", c: amt },
    { a: "reader_pool", s: "credit", c: readerPart },
    { a: "author_pool", s: "credit", c: authorPart },
  ].filter((l) => l.c > 0);
  await sql.query(`select fin_post('deposit','admin_deposit',$1,$2,$3,$4::jsonb)`,
    [`${kind}:${crypto.randomUUID()}`, clean || "Reward pool funding", adminId, JSON.stringify(lines)]);
  for (const [who, part] of [["reader", readerPart], ["author", authorPart]] as const) {
    if (part > 0) await sql`insert into reward_pool_ledger (id, kind, amount_cents, note) values (${crypto.randomUUID()}, ${`${kind}:${who}`}, ${part}, ${clean})`;
  }
  return { ok: true, readerCents: readerPart, authorCents: authorPart };
}

/** Admin: allocates the configured share of net advertising revenue to the pools. */
export async function allocateAdRevenue(adminId: string, netRevenueCents: number, periodNote: string) {
  await ensureRuntimeSchema();
  const sql = await getSql();
  const s = await sql`select reader_ad_revenue_percent from site_settings where id = 1`;
  const pct = Math.min(100, Math.max(0, num(s[0]?.reader_ad_revenue_percent ?? 20)));
  const revenue = Math.round(Number(netRevenueCents) || 0);
  if (revenue <= 0) throw new Error("Enter the net advertising revenue for the period.");
  const amount = Math.floor((revenue * pct) / 100);
  const result = await fundPools(adminId, amount, `Ad revenue ${pct}%: ${periodNote}`.slice(0, 160), "ad_revenue");
  return { ...result, revenueCents: revenue, percent: pct, allocatedCents: amount };
}

/** Admin: pools, 30-day credits by action, open flags and funding by source. */
export async function rewardFinancialReport() {
  await ensureRuntimeSchema();
  const sql = await getSql();
  const { getReaderEarnSettings } = await import("./reader-earn");
  const live = await getReaderEarnSettings();
  const row = { reader_pool_funded_cents: live.poolFundedCents, reader_pool_paid_cents: live.poolPaidCents, author_pool_funded_cents: live.authorPoolFundedCents, author_pool_paid_cents: live.authorPoolPaidCents };
  const credits = await sql`
    select kind, count(*)::int as n, coalesce(sum(amount_cents), 0)::int as total
    from reader_earn_events where created_at > now() - interval '30 days' group by kind order by total desc
  `;
  const sources = await sql`select kind, coalesce(sum(amount_cents), 0)::int as total from reward_pool_ledger group by kind order by total desc`;
  const flags = await sql`select count(*)::int as n from reward_flags where status = 'open'`;
  return {
    reader: { fundedCents: num(row.reader_pool_funded_cents), paidCents: num(row.reader_pool_paid_cents) },
    author: { fundedCents: num(row.author_pool_funded_cents), paidCents: num(row.author_pool_paid_cents) },
    credits30d: credits.map((c: any) => ({ kind: text(c.kind), count: num(c.n), totalCents: num(c.total) })),
    fundingBySource: sources.map((c: any) => ({ kind: text(c.kind), totalCents: num(c.total) })),
    openFlags: num(flags[0]?.n),
  };
}

/** Admin: open fraud flags, newest first. */
export async function listRewardFlags() {
  await ensureRuntimeSchema();
  const sql = await getSql();
  const rows = await sql`
    select f.id, f.user_id, f.reason, f.created_at, coalesce(p.display_name, p.handle, 'Member') as name
    from reward_flags f left join profiles p on p.user_id = f.user_id
    where f.status = 'open' order by f.created_at desc limit 50
  `;
  return rows.map((r: any) => ({
    id: text(r.id),
    userId: text(r.user_id),
    name: text(r.name),
    reason: text(r.reason),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : "",
  }));
}

/** Admin: clears a flag after review. */
export async function clearRewardFlag(adminId: string, flagId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  await sql`update reward_flags set status = 'cleared' where id = ${String(flagId || "").slice(0, 80)}`;
  return { ok: true };
}
