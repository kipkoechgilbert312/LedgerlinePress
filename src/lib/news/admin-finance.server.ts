/** Admin view of every author's earnings and payments. Same tables the authors see. */
import { getDb } from "@/lib/db";
import { callerIsAdmin, callerId } from "./roles.server";

async function q(sql: string, params: any[] = []): Promise<any[]> {
  const db = await getDb();
  const r: any = await db.query(sql, params);
  return r?.rows ?? r ?? [];
}
async function admin(ctx: any) {
  if (!(await callerIsAdmin(ctx))) throw new Error("Admins only");
  return String(callerId(ctx));
}
const log = (actor: string, action: string, target: string, detail: string) =>
  q(`insert into audit_log (id, actor_id, action, target, detail) values ($1,$2,$3,$4,$5)`,
    [crypto.randomUUID(), actor, action, target, detail.slice(0, 500)]);

const LIVE = `coalesce(reverse_reason,'') = '' and coalesce(status,'available') <> 'ledger'`;

export async function overview(ctx: any, search: string) {
  await admin(ctx);
  const [totals] = await q(`select
      coalesce(sum(amount_cents),0) as total,
      coalesce(sum(amount_cents) filter (where status = 'pending'),0) as pending,
      coalesce(sum(amount_cents) filter (where coalesce(status,'available') <> 'pending'),0) as approved,
      (select count(*) from profiles where role = 'author') as authors
    from earnings where ${LIVE}`);
  const authors = await q(`select p.user_id, p.display_name, p.handle,
      coalesce(sum(e.amount_cents),0) as earned,
      coalesce(sum(e.amount_cents) filter (where e.status = 'pending'),0) as pending,
      ll_earned_balance(p.user_id) as balance, ll_withdrawable_earnings(p.user_id) as eligible
    from profiles p
    left join earnings e on e.user_id = p.user_id and coalesce(e.reverse_reason,'') = '' and coalesce(e.status,'available') <> 'ledger'
    where (p.role = 'author' or e.id is not null)
      and ($1 = '' or p.display_name ilike '%' || $1 || '%' or p.handle ilike '%' || $1 || '%')
    group by p.user_id, p.display_name, p.handle
    order by earned desc limit 200`, [search.trim()]);
  const payments = await q(`
    select 'desk' as source, o.id, o.user_id, o.amount_cents, o.status, o.method, o.detail as destination,
           o.admin_note as note, o.created_at
      from payouts o
    union all
    select 'wallet', w.id, w.user_id, w.amount_cents, w.status, w.method, w.details_json,
           w.admin_note, w.created_at
      from user_withdraw_requests w
    order by created_at desc limit 300`);
  const people = await q(`select user_id, display_name, handle, payment_method, payment_details, payment_phone
    from profiles where user_id in
      (select user_id from payouts union select user_id from user_withdraw_requests)`);
  const [sums] = await q(`select
      coalesce(sum(amount_cents) filter (where s in ('pending','approved','processing','scheduled')),0) as awaiting,
      coalesce(sum(amount_cents) filter (where s in ('paid','complete','sent')),0) as paid
    from (select amount_cents, status as s from payouts
          union all select amount_cents, status from user_withdraw_requests) x`);
  return { totals, authors, payments, people, sums };
}

export async function ledger(ctx: any, userId: string) {
  await admin(ctx);
  return q(`select id, kind, amount_cents, status, note, reverse_reason, created_at,
      count(*) over (partition by kind, created_at::date) > 50 as unusual
    from earnings where user_id = $1 order by created_at desc limit 200`, [userId]);
}

export async function creditAction(ctx: any, id: string, action: "approve" | "reverse", reason: string) {
  const actor = await admin(ctx);
  const why = reason.trim().slice(0, 200);
  if (action === "reverse" && why.length < 4) throw new Error("Give a reason for reversing.");
  const done = action === "approve"
    ? await q(`update earnings set status = 'available' where id = $1 and status = 'pending'
        and coalesce(reverse_reason,'') = '' returning id`, [id])
    : await q(`update earnings set reverse_reason = $2, reversed_at = now() where id = $1
        and coalesce(reverse_reason,'') = '' returning id`, [id, why]);
  if (!done.length) throw new Error("This credit was already handled.");
  await log(actor, "earning_" + action, id, why);
  return { ok: true };
}

/** approve never means paid: "paid" needs the transaction reference of money actually sent. */
export async function payoutAction(
  ctx: any, source: "desk" | "wallet", id: string,
  action: "approve" | "reject" | "paid" | "failed", text: string,
) {
  const actor = await admin(ctx);
  const value = text.trim().slice(0, 200);
  const table = source === "desk" ? "payouts" : "user_withdraw_requests";
  const rejected = source === "desk" ? "cancelled" : "rejected";
  const rules = {
    approve: { from: ["pending", "scheduled"], to: "approved" },
    reject: { from: ["pending", "scheduled", "approved", "held"], to: rejected },
    paid: { from: ["approved", "processing"], to: "paid" },
    // "failed" also covers a payment that was reversed after being sent
    failed: { from: ["approved", "processing", "paid"], to: source === "desk" ? "failed" : "rejected" },
  }[action];
  if (!rules) throw new Error("Unknown action");
  if (action !== "approve" && value.length < 4) {
    throw new Error(action === "paid" ? "Enter the M-Pesa or bank transaction reference." : "Give a reason.");
  }
  if (action === "paid") {
    const used = await q(`select 1 from audit_log where action = 'payout_paid' and detail = $1 limit 1`, [value.toUpperCase()]);
    if (used.length) throw new Error("That transaction reference was already used.");
  }
  const note = action === "paid" ? "Ref " + value.toUpperCase() : value;
  const extra = source === "desk" && action === "paid" ? ", paid_at = now()" : "";
  const done = await q(
    `update ${table} set status = $2, admin_note = case when $3 = '' then admin_note else $3 end${extra}
     where id = $1 and status = any($4) returning user_id${source === "wallet" ? ", credit_cents" : ""}`,
    [id, rules.to, note, rules.from],
  );
  if (!done.length) throw new Error("Not allowed from the current status. Refresh and check.");
  if (source === "wallet" && rules.to === "rejected" && Number(done[0].credit_cents) > 0) {
    await q(`update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`,
      [done[0].user_id, Number(done[0].credit_cents)]);
  }
  await log(actor, "payout_" + action, id, action === "paid" ? value.toUpperCase() : value);
  return { ok: true };
}
