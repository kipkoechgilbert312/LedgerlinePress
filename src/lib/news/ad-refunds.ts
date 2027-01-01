/** Refund requests. No money moves here: an admin pays it back, then records the reference. */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

async function who(context: unknown) {
  const user = (context as { userId?: string }).userId;
  if (!user) throw new Error("Sign in first.");
  const sql = await getSql();
  const role = String((await sql`select role from profiles where user_id = ${user}`)[0]?.role);
  return { user, sql, admin: ["admin", "super_admin"].includes(role) };
}

export const listRefundsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { all?: boolean }) => d)
  .handler(async ({ context, data }) => {
    const { user, sql, admin } = await who(context);
    if (data.all && !admin) throw new Error("Admins only.");
    const all = Boolean(data.all);
    const refunds = await sql`select r.id, r.status, r.reason, r.note, r.reference, r.amount_cents, a.title, a.price_cents
      from ad_refunds r left join house_ads a on a.id = r.ad_id
      where (${all}::boolean or r.user_id = ${user}) order by (r.status = 'requested') desc, r.requested_at desc limit 200`;
    const eligible = all ? [] : await sql`select id, title from house_ads a where advertiser_user_id = ${user} and paid_at is not null and price_cents > 0
      and not exists (select 1 from ad_refunds r where r.ad_id = a.id and r.status <> 'rejected')`;
    return { refunds, eligible };
  });

export const requestRefundFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { adId: string; reason: string }) => d)
  .handler(async ({ context, data }) => {
    const { user, sql } = await who(context);
    const reason = String(data.reason || "").trim().slice(0, 500);
    if (reason.length < 10) throw new Error("Explain the reason in at least 10 characters.");
    const done = await sql`insert into ad_refunds (id, ad_id, user_id, reason)
      select ${crypto.randomUUID()}, id, ${user}, ${reason} from house_ads
      where id = ${data.adId} and advertiser_user_id = ${user} and paid_at is not null and price_cents > 0
      on conflict do nothing returning id`;
    if (!done.length) throw new Error("This campaign cannot be refunded or already has a request.");
    return { ok: true };
  });

export const decideRefundFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; approve: boolean; amount: number; reference: string; note: string }) => d)
  .handler(async ({ context, data: d }) => {
    const { user, sql, admin } = await who(context);
    if (!admin) throw new Error("Admins only.");
    const r = (await sql`select r.ad_id, r.user_id, a.price_cents from ad_refunds r join house_ads a on a.id = r.ad_id where r.id = ${d.id} and r.status = 'requested'`)[0];
    if (!r) throw new Error("This request was already decided.");
    const cents = d.approve ? Math.round(Number(d.amount) * 100) : 0;
    const reference = String(d.reference || "").trim().slice(0, 80);
    const note = String(d.note || "").trim().slice(0, 300);
    if (d.approve && !(cents > 0 && cents <= Number(r.price_cents))) throw new Error("Enter an amount up to the campaign price.");
    if (d.approve && reference.length < 4) throw new Error("Pay the refund first, then enter its reference.");
    if (!d.approve && !note) throw new Error("Give a reason for rejecting.");
    const done = await sql`update ad_refunds set status = ${d.approve ? "refunded" : "rejected"}, amount_cents = ${cents},
      reference = ${reference}, note = ${note}, decided_at = now(), decided_by = ${user} where id = ${d.id} and status = 'requested' returning id`;
    if (!done.length) throw new Error("This request was already decided.");
    if (d.approve) await sql`update house_ads set status = 'cancelled', updated_at = now() where id = ${String(r.ad_id)}`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${String(r.ad_id)}, ${user}, ${d.approve ? "refunded" : "refund_rejected"})`;
    const to = (await sql`select email from "user" where id = ${String(r.user_id)}`)[0]?.email;
    if (to) {
      const { sendAuthEmail } = await import("@/lib/auth/send-auth-email");
      await sendAuthEmail({ template: { key: d.approve ? "refund_sent" : "refund_declined", vars: { reference, note } }, to: String(to), subject: "Your refund request", text: d.approve ? `Your refund was sent. Reference: ${reference}` : `Your refund request was declined: ${note}` });
    }
    return { ok: true };
  });
