/** Campaign payments: M-Pesa prompt, wallet, and the admin's manual methods. No cards. */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

/** The signed-in advertiser's own unpaid campaign. The amount always comes from the database. */
async function due(context: unknown, adId: string) {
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

export const payAdMpesaFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { adId: string; phone: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, user, cents } = await due(context, data.adId);
    const phone = data.phone.replace(/\D/g, "").replace(/^0/, "254").replace(/^([17]\d{8})$/, "254$1");
    if (!/^254\d{9}$/.test(phone)) throw new Error("Enter a valid M-Pesa number.");
    const recent = await sql`select 1 from ad_payments where ad_id = ${data.adId} and method = 'mpesa_stk' and status = 'pending' and created_at > now() - interval '2 minutes'`;
    if (recent.length) throw new Error("A prompt was just sent. Check your phone or wait two minutes.");
    const { getMpesaConfigFromSettings, stkPush } = await import("@/lib/news/mpesa");
    const cfg = await getMpesaConfigFromSettings();
    if (!cfg.enabled) throw new Error("M-Pesa prompt is not set up. Use another method.");
    const site = await sql`select site_url from site_settings where id = 1`;
    const base = String(site[0]?.site_url || process.env.SITE_URL || process.env.BETTER_AUTH_URL || "").replace(/\/$/, "");
    const res = await stkPush(cfg, phone, Math.ceil(cents / 100), `AD-${data.adId.slice(0, 8)}`, "Advert payment", `${base}/api/mpesa/stk-callback`);
    if (!res.checkoutRequestId) throw new Error("M-Pesa did not send a prompt. Try again.");
    await sql`insert into ad_payments (id, ad_id, user_id, method, amount_cents, checkout_request_id)
      values (${crypto.randomUUID()}, ${data.adId}, ${user}, 'mpesa_stk', ${cents}, ${res.checkoutRequestId})`;
    return { ok: true };
  });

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
    // one statement, so two payments cannot spend the same balance
    const w = await sql`update user_wallets set available_cents = available_cents - ${cents}, updated_at = now()
      where user_id = ${user} and available_cents >= ${cents} returning available_cents`;
    if (!w[0]) throw new Error("Your wallet balance is too low.");
    const done = await sql`update house_ads set status = 'live', paid_at = now(), payment_ref = 'WALLET', updated_at = now()
      where id = ${data.adId} and status = 'awaiting_payment' and paid_at is null returning id`;
    if (!done.length) {
      await sql`update user_wallets set available_cents = available_cents + ${cents} where user_id = ${user}`;
      throw new Error("This campaign was already paid.");
    }
    await sql`insert into wallet_ledger (id, user_id, kind, amount_cents, balance_after_cents, ref_type, ref_id, note)
      values (${crypto.randomUUID()}, ${user}, 'debit', ${cents}, ${w[0].available_cents}, 'ad_campaign', ${data.adId}, 'Advert payment')`;
    await sql`insert into ad_payments (id, ad_id, user_id, method, amount_cents, reference, status, paid_at)
      values (${crypto.randomUUID()}, ${data.adId}, ${user}, 'wallet', ${cents}, 'WALLET', 'paid', now())`;
    return { ok: true };
  });

export const payAdManualFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { adId: string; method: string; reference: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, user, cents } = await due(context, data.adId);
    const ref = data.reference.trim().toUpperCase().slice(0, 60);
    if (ref.length < 6) throw new Error("Enter the transaction reference.");
    const method = await sql`select label from manual_payment_methods where id = ${data.method} and enabled = true`;
    if (!method[0]) throw new Error("Choose a payment method.");
    const used = await sql`select 1 from ad_payments where reference = ${ref} and status <> 'failed'`;
    if (used.length) throw new Error("That reference has already been used.");
    await sql`update ad_payments set status = 'failed' where ad_id = ${data.adId} and status = 'pending' and method <> 'mpesa_stk'`;
    await sql`insert into ad_payments (id, ad_id, user_id, method, amount_cents, reference)
      values (${crypto.randomUUID()}, ${data.adId}, ${user}, ${String(method[0].label)}, ${cents}, ${ref})`;
    await sql`update house_ads set payment_ref = ${ref}, updated_at = now() where id = ${data.adId}`;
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
