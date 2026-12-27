/** Finance Phases 2-5. All money movement happens inside SQL functions (migration 0237). */
import { getSql } from "@/lib/db";
import { ensureRuntimeSchema } from "./runtime-schema.server";

const str = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
const cents = (kes: unknown) => Math.floor(Math.round((Number(kes) || 0) * 10000) / 100);

async function db() {
  await ensureRuntimeSchema().catch((e) => console.error("[finance] schema", e));
  return getSql();
}

async function requireAdmin(userId: string) {
  const sql = await db();
  await sql.query(`select fin_require_admin($1)`, [userId]);
  return sql;
}

export async function release() {
  const sql = await db();
  await sql.query(`select fin_release_due()`);
}

export async function myWallet(userId: string) {
  await release();
  const sql = await db();
  const [rewards, payments, me] = await Promise.all([
    sql.query(`select id, kind, amount_cents, status, reason, created_at, payment_id from fin_rewards where user_id = $1 order by created_at desc limit 50`, [userId]),
    sql.query(`select id, amount_cents, status, reason, destination, provider_reference, created_at from fin_payments where payee_user_id = $1 and kind = 'reward' order by created_at desc limit 20`, [userId]),
    sql.query(`select coalesce(sum(amount_cents) filter (where status = 'pending'), 0)::bigint as pending,
        coalesce(sum(amount_cents) filter (where status = 'approved' and payment_id is null), 0)::bigint as available,
        coalesce(sum(amount_cents) filter (where status = 'approved' and payment_id is not null), 0)::bigint as processing,
        coalesce(sum(amount_cents) filter (where status = 'paid'), 0)::bigint as paid,
        coalesce(sum(amount_cents) filter (where status = 'rejected'), 0)::bigint as rejected from fin_rewards where user_id = $1`, [userId]),
  ]);
  return { totals: me[0], rewards, payments };
}

export async function myCampaigns(userId: string) {
  const sql = await db();
  return sql.query(`select * from fin_campaigns where advertiser_id = $1 order by created_at desc limit 50`, [userId]);
}

export async function adminOverview(adminId: string) {
  const sql = await requireAdmin(adminId);
  await release();
  const [rewards, campaigns, payments, settings] = await Promise.all([
    sql.query(`select r.id, r.kind, r.amount_cents, r.status, r.available_at, coalesce(nullif(p.display_name, ''), p.handle, r.user_id) as name
       from fin_rewards r left join profiles p on p.user_id = r.user_id where r.status in ('pending','approved') and r.payment_id is null order by r.created_at desc limit 100`),
    sql.query(`select c.*, coalesce(nullif(p.display_name, ''), p.handle, c.advertiser_id) as advertiser,
        (c.status = 'ended' and c.ended_at < now() - make_interval(days => fin_setting('refund_days', '30')::int)
          and c.funded_cents > c.spent_cents + c.refunded_cents + c.held_cents) as refund_due
       from fin_campaigns c left join profiles p on p.user_id = c.advertiser_id order by c.created_at desc limit 100`),
    sql.query(`select f.*, coalesce(nullif(p.display_name, ''), p.handle, f.payee_user_id, 'Operating') as name,
        (select count(*)::int from fin_payment_approvals a where a.payment_id = f.id) as approvals,
        (f.kind = 'refund' and f.status in ('requested','approved') and f.due_at is not null and f.due_at < now()) as overdue
       from fin_payments f left join profiles p on p.user_id = f.payee_user_id
       order by (f.status in ('requested','approved')) desc, f.created_at desc limit 100`),
    sql.query(`select key, value from fin_settings where key in ('new_account_days','max_accounts_per_ip','disposable_domains')`),
  ]);
  return { rewards, campaigns, payments, settings };
}

export type FinAction = { action: string; id?: string; to?: string; kes?: number; ref?: string; payer?: string; note?: string; name?: string; dailyKes?: number; delivered?: number; reach?: number };

/** Every write. The signed-in user id comes from the session, never from the client. */
export async function act(userId: string, a: FinAction): Promise<{ ok: true }> {
  const sql = await db();
  const id = str(a.id, 80);
  const ref = str(a.ref, 120);
  const note = str(a.note, 300);
  const payer = str(a.payer, 120);
  const run = (q: string, p: unknown[]) => sql.query(q, p);
  switch (a.action) {
    // Signed-in users
    case "campaign_create": {
      if (str(a.name, 100).length < 3 || cents(a.kes) <= 0) throw new Error("Enter a campaign name and a budget.");
      await run(`insert into fin_campaigns (id, advertiser_id, name, budget_cents, daily_limit_cents) values ($1,$2,$3,$4,$5)`,
        [crypto.randomUUID(), userId, str(a.name, 100), cents(a.kes), Math.max(0, cents(a.dailyKes))]);
      break;
    }
    case "refund_request": await run(`select fin_request_refund($1,$2)`, [id, userId]); break;
    case "payment_reject": await run(`select fin_payment_reject($1,$2,$3)`, [id, userId, note || "Cancelled"]); break;
    // Admin only (each SQL function re-checks the role)
    case "reward_reject": await run(`select fin_reward_reject($1,$2,$3)`, [id, userId, note]); break;
    case "campaign_fund": await run(`select fin_campaign_fund($1,$2,$3,$4,$5)`, [id, userId, cents(a.kes), ref, payer]); break;
    case "campaign_payer": await run(`select fin_campaign_set_payer($1,$2,$3)`, [id, userId, payer]); break;
    case "campaign_spend": await run(`select fin_campaign_record($1,$2,$3,$4,$5,$6)`,
      [id, userId, cents(a.kes), Math.floor(Number(a.delivered) || 0), Math.floor(Number(a.reach) || 0), ref]); break;
    case "campaign_status": await run(`select fin_campaign_status($1,$2,$3)`, [id, userId, str(a.to, 10)]); break;
    case "campaign_move": await run(`select fin_campaign_move($1,$2,$3)`, [id, str(a.to, 80), userId]); break;
    case "payment_operating": await run(`select fin_request_operating($1,$2,$3,$4,$5)`, [userId, str(a.to, 20), cents(a.kes), ref, note]); break;
    case "payment_approve": await run(`select fin_payment_approve($1,$2)`, [id, userId]); break;
    case "payment_paid": await run(`select fin_payment_paid($1,$2,$3)`, [id, userId, ref]); break;
    case "fraud_setting": {
      await requireAdmin(userId);
      if (!["new_account_days", "max_accounts_per_ip", "disposable_domains"].includes(id)) throw new Error("Unknown setting.");
      const value = id === "disposable_domains" ? str(a.note, 2000) : String(Math.max(1, Math.floor(Number(a.note) || 1)));
      await run(`update fin_settings set value = $2 where key = $1`, [id, value]);
      break;
    }
    default: throw new Error("Unknown action.");
  }
  return { ok: true };
}

export async function shareCode(userId: string) {
  const sql = await db();
  const r = await sql.query(`select referral_code from profiles where user_id = $1`, [userId]);
  return { code: str(r[0]?.referral_code, 32) };
}

export async function claimShare(userId: string, code: string, articleSlug: string) {
  const sql = await db();
  const art = await sql.query(`select id from articles where slug = $1 and status = 'approved'`, [str(articleSlug)]);
  if (!art[0]) return { ok: false };
  const r = await sql.query(`select fin_share_claim($1,$2,$3) as ok`, [str(code, 32), userId, art[0].id]);
  return { ok: Boolean(r[0]?.ok) };
}
