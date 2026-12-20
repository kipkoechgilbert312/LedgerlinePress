/** Server-only: builds creator statements from earnings and payouts. Read-only; moves no money. */
import { getSql } from "@/lib/db";
import { buildStatement, parsePeriod, periodOf, type EarningRow, type PayoutRow, type Statement } from "./creator-statements";

const STAFF = new Set(["admin", "super_admin", "editor"]);
const text = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => Math.trunc(Number(v) || 0);

async function roleOf(userId: string): Promise<string> {
  const sql = await getSql();
  const rows = await sql.query(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text((rows[0] as any)?.role).toLowerCase();
}

export async function isStatementsEnabled(): Promise<boolean> {
  try {
    const sql = await getSql();
    const rows = await sql.query(`select creator_statements_enabled from site_settings where id = 1`);
    return (rows[0] as any)?.creator_statements_enabled !== false;
  } catch {
    return true;
  }
}

export async function setStatementsEnabled(actorId: string, enabled: boolean) {
  if (!actorId) throw new Error("Sign in required.");
  if (!STAFF.has(await roleOf(actorId))) throw new Error("Not authorised.");
  const sql = await getSql();
  await sql.query(`update site_settings set creator_statements_enabled = $1 where id = 1`, [enabled === true]);
  return { enabled: enabled === true };
}

async function ratesForReference(): Promise<{ rates: Record<string, number>; base: string }> {
  try {
    const { getFxRates } = await import("./fx");
    const fx: any = await getFxRates(false);
    return { rates: fx?.rates || {}, base: fx?.base || "KES" };
  } catch {
    return { rates: {}, base: "KES" };
  }
}

/** Creators see their own statements while enabled. Staff can always view any creator's statement. */
export async function buildCreatorStatement(viewerId: string, targetUserId: string, period: string): Promise<Statement> {
  if (!viewerId) throw new Error("Sign in required.");
  const range = parsePeriod(period);
  if (!range) throw new Error("Choose a valid month.");
  const viewerRole = await roleOf(viewerId);
  const isStaff = STAFF.has(viewerRole);
  const owner = targetUserId || viewerId;
  if (owner !== viewerId && !isStaff) throw new Error("Not authorised.");
  if (!isStaff && !(await isStatementsEnabled())) {
    throw new Error("Creator statements are currently unavailable. The desk will announce when they return.");
  }

  const sql = await getSql();
  const earnRows = await sql.query(
    `select id, article_id, kind, amount_cents, status, note, created_at, available_at, reverse_reason
     from earnings where user_id = $1 and created_at >= $2 and created_at < $3
     order by created_at desc limit 5000`,
    [owner, new Date(range.startMs).toISOString(), new Date(range.endMs).toISOString()],
  );
  const payRows = await sql.query(
    `select id, amount_cents, status, period, method, paid_at from payouts where user_id = $1 and period = $2`,
    [owner, period],
  );
  const lifeRows = await sql.query(
    `select coalesce(sum(amount_cents) filter (where status <> 'reversed'), 0)::bigint as t from earnings where user_id = $1`,
    [owner],
  );

  const earnings: EarningRow[] = (earnRows as any[]).map((r) => ({
    id: text(r.id),
    articleId: r.article_id ? text(r.article_id) : null,
    kind: text(r.kind),
    amountCents: num(r.amount_cents),
    status: text(r.status) || "pending",
    note: text(r.note),
    createdAtMs: new Date(r.created_at).getTime(),
    availableAtMs: r.available_at ? new Date(r.available_at).getTime() : null,
    reverseReason: text(r.reverse_reason),
  }));
  const payouts: PayoutRow[] = (payRows as any[]).map((r) => ({
    id: text(r.id),
    amountCents: num(r.amount_cents),
    status: text(r.status),
    period: text(r.period),
    method: text(r.method),
    paidAtMs: r.paid_at ? new Date(r.paid_at).getTime() : null,
  }));
  const fx = await ratesForReference();

  return buildStatement({
    period,
    earnings,
    payouts,
    lifetimeEarnedCents: num((lifeRows[0] as any)?.t),
    nowMs: Date.now(),
    rates: fx.rates,
    base: fx.base,
  });
}

export async function listStatementPeriods(userId: string): Promise<string[]> {
  if (!userId) return [];
  const sql = await getSql();
  const rows = await sql.query(
    `select distinct to_char(created_at at time zone 'UTC', 'YYYY-MM') as p from earnings
     where user_id = $1 order by p desc limit 36`,
    [userId],
  );
  const set = new Set((rows as any[]).map((r) => text(r.p)).filter(Boolean));
  set.add(periodOf(Date.now()));
  return [...set].sort().reverse();
}
