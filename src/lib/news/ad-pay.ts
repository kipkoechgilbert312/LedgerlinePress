/** Campaign payments: from the advertising wallet. Older M-Pesa prompts still settle here. */
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

/** The signed-in advertiser's own unpaid campaign. The amount always comes from the database. */
async function dueImpl(context: unknown, adId: string) {
  const user = (context as { userId?: string }).userId;
  if (!user) throw new Error("Sign in first.");
  const sql = await getSql();
  const { assertPaymentAllowed } = await import("@/lib/news/payments-moderation-publish.server");
  await assertPaymentAllowed("payment", user);
  const ad = await sql`select price_cents from house_ads where id = ${adId} and advertiser_user_id = ${user} and status = 'awaiting_payment' and paid_at is null`;
  if (!ad[0]) throw new Error("This campaign is not waiting for payment.");
  const s = await sql`select suspended from advertiser_profiles where user_id = ${user}`;
  if (s[0]?.suspended) throw new Error("Your advertiser account is suspended.");
  return { sql, user, cents: Number(ad[0].price_cents) };
}

/** Called by the Safaricom callback. Safe to run more than once. */
export async function settleAdStk(checkoutId: string, ok: boolean, receipt: string, amountKes: number) {
  const sql = await getSql();
  if (!ok) {
    await sql`update ad_payments set status = 'failed' where checkout_request_id = ${checkoutId} and status = 'pending'`;
    return;
  }
  const paid = await sql`update ad_payments set status = 'paid', paid_at = now(), reference = ${receipt}
    where checkout_request_id = ${checkoutId} and status <> 'paid' and ceil(amount_cents / 100.0) <= ${amountKes}
    returning ad_id`;
  if (!paid[0]) return;
  await sql`update house_ads set status = 'live', paid_at = now(), payment_ref = ${receipt}, updated_at = now()
    where id = ${paid[0].ad_id} and status = 'awaiting_payment'`;
}

export const payAdWalletFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { adId: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, user, cents } = await due(context, data.adId);
    const { chargeAdWallet, refundAdWallet } = await import("@/lib/news/ad-wallet.server");
    await chargeAdWallet(user, cents, `spend:${data.adId}`, "Advert payment");
    const done = await sql`update house_ads set status = 'live', paid_at = now(), payment_ref = 'WALLET', updated_at = now()
      where id = ${data.adId} and status = 'awaiting_payment' and paid_at is null returning id`;
    if (!done.length) {
      await refundAdWallet(data.adId);
      throw new Error("This campaign was already paid.");
    }
    await sql`insert into ad_payments (id, ad_id, user_id, method, amount_cents, reference, status, paid_at)
      values (${crypto.randomUUID()}, ${data.adId}, ${user}, 'wallet', ${cents}, 'WALLET', 'paid', now())`;
    return { ok: true };
  });

export const myAdPaymentsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const user = (context as { userId?: string }).userId || "";
    const sql = await getSql();
    return await sql`select p.id, p.method, p.amount_cents, p.reference, p.status,
        to_char(p.created_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD HH24:MI') as at, a.title
      from ad_payments p join house_ads a on a.id = p.ad_id
      where p.user_id = ${user} order by p.created_at desc limit 100`;
  });

const due = createServerOnlyFn(dueImpl);
