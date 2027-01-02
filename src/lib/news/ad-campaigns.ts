/** Direct advertiser campaigns (admin). Stored in house_ads, delivered by HouseAdSlot. */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

async function adminSql(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
  return sql;
}

export const listCampaignsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await adminSql((context as any).userId);
    return await sql`
      select id, title, body, image_url, link_url, advertiser_name, status, placements,
        price_cents, impressions, clicks, max_impressions, advertiser_user_id, payment_ref,
        to_char(start_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD') as starts,
        to_char(end_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD') as ends
      from house_ads where status <> 'draft' order by updated_at desc limit 200`;
  });

export const saveCampaignFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string; advertiser: string; title: string; body: string; image: string; link: string;
    status: string; places: string[]; price: number; cap: number; starts: string; ends: string;
  }) => d)
  .handler(async ({ context, data: d }) => {
    const sql = await adminSql((context as any).userId);
    const safe = (u: string) => /^https:\/\/|^\/(?!\/)/.test(u);
    if (!d.advertiser.trim() || !d.title.trim()) throw new Error("Enter the advertiser and headline.");
    if (!safe(d.link) || (d.image && !safe(d.image))) throw new Error("Links must start with https:// or /");
    if (!["pending", "awaiting_payment", "paused_by_owner", "live", "paused", "rejected", "expired"].includes(d.status)) throw new Error("Bad status.");
    if (!d.places.length) throw new Error("Choose at least one place.");
    if (d.starts && d.ends && d.ends < d.starts) throw new Error("End date is before start date.");
    const start = d.starts ? `${d.starts}T00:00:00+03:00` : null;
    const end = d.ends ? `${d.ends}T23:59:59+03:00` : null;
    const id = d.id || crypto.randomUUID();
    const places = JSON.stringify(d.places);
    const price = Math.max(0, Math.round(d.price * 100) || 0);
    const cap = Math.max(0, Math.round(d.cap) || 0);
    await sql`
      insert into house_ads (id, title, body, image_url, link_url, advertiser_name, status, placements,
        price_cents, max_impressions, start_at, end_at)
      values (${id}, ${d.title.slice(0, 120)}, ${d.body.slice(0, 300)}, ${d.image}, ${d.link},
        ${d.advertiser.slice(0, 80)}, ${d.status}, ${places}, ${price}, ${cap}, ${start}, ${end})
      on conflict (id) do update set
        title = excluded.title, body = excluded.body, image_url = excluded.image_url,
        link_url = excluded.link_url, advertiser_name = excluded.advertiser_name,
        status = excluded.status, placements = excluded.placements, price_cents = excluded.price_cents,
        max_impressions = excluded.max_impressions, start_at = excluded.start_at,
        end_at = excluded.end_at, updated_at = now()`;
    // an advertiser's priced campaign cannot serve until payment is confirmed
    await sql`update house_ads set status = 'awaiting_payment'
      where id = ${id} and status = 'live' and advertiser_user_id <> '' and price_cents > 0 and paid_at is null`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${id}, ${(context as any).userId}, ${"admin:" + d.status})`;
    return { ok: true };
  });

export const confirmPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    const sql = await adminSql((context as any).userId);
    const done = await sql`update house_ads set status = 'live', paid_at = now(), updated_at = now()
      where id = ${data.id} and status = 'awaiting_payment' and payment_ref <> '' returning id`;
    if (!done.length) throw new Error("No payment code to confirm.");
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${data.id}, ${(context as any).userId}, 'payment confirmed')`;
    await sql`update ad_payments set status = 'paid', paid_at = now() where ad_id = ${data.id} and status = 'pending' and reference = (select payment_ref from house_ads where id = ${data.id})`;
    return { ok: true };
  });

export const rejectCampaignFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; reason: string }) => d)
  .handler(async ({ context, data }) => {
    const sql = await adminSql((context as any).userId);
    await sql`update house_ads set status = 'rejected', admin_notes = ${data.reason.slice(0, 300)}, updated_at = now() where id = ${data.id}`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${data.id}, ${(context as any).userId}, 'rejected')`;
    const { refundAdWallet } = await import("@/lib/news/ad-wallet.server");
    await refundAdWallet(data.id);
    return { ok: true };
  });

export const listAdvertisersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await adminSql((context as any).userId);
    const { ensureAdWallet } = await import("@/lib/news/ad-wallet.server");
    await ensureAdWallet();
    return await sql`select p.*, coalesce(w.balance_cents, 0) as wallet_cents from advertiser_profiles p
      left join ad_wallets w on w.user_id = p.user_id order by p.updated_at desc limit 500`;
  });

export const setAdvertiserFlagFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; flag: "verified" | "suspended"; value: boolean }) => d)
  .handler(async ({ context, data: d }) => {
    const sql = await adminSql((context as any).userId);
    const on = Boolean(d.value);
    if (d.flag === "verified") await sql`update advertiser_profiles set verified = ${on} where user_id = ${d.userId}`;
    else await sql`update advertiser_profiles set suspended = ${on} where user_id = ${d.userId}`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${d.userId}, ${(context as any).userId}, ${`advertiser ${d.flag}: ${on}`})`;
    return { ok: true };
  });

export const setAdvertiserActivationFeeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; kes: number }) => d)
  .handler(async ({ context, data: d }) => {
    const sql = await adminSql((context as any).userId);
    const kes = Math.floor(Number(d.kes));
    if (!Number.isFinite(kes) || kes < 0 || kes > 1000000) throw new Error("Enter an amount from 0 to 1,000,000 KSh. 0 removes the fee.");
    // Changing the fee does not undo a payment already made.
    await sql`update advertiser_profiles set activation_fee_cents = ${kes * 100}, updated_at = now() where user_id = ${d.userId}`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${d.userId}, ${(context as any).userId}, ${`advertiser activation fee: KSh ${kes}`})`;
    return { ok: true };
  });

export const getAdvertiserDepositFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await adminSql((context as any).userId);
    const { ensureAdvertiserSchema } = await import("./advertiser-schema");
    await ensureAdvertiserSchema();
    const r: any = (await sql`select advertiser_deposit_cents as c from site_settings where id = 1`)[0];
    return { kes: Number(r?.c || 0) / 100 };
  });

export const setAdvertiserDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { kes: number }) => d)
  .handler(async ({ context, data: d }) => {
    const sql = await adminSql((context as any).userId);
    const { ensureAdvertiserSchema } = await import("./advertiser-schema");
    await ensureAdvertiserSchema();
    const kes = Math.floor(Number(d.kes));
    if (!Number.isFinite(kes) || kes < 0 || kes > 1000000) throw new Error("Enter an amount from 0 to 1,000,000 KSh. 0 means no deposit.");
    await sql`update site_settings set advertiser_deposit_cents = ${kes * 100} where id = 1`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('site', ${(context as any).userId}, ${`advertiser activation deposit: KSh ${kes}`})`;
    return { ok: true };
  });
