import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

async function readyImpl(userId: string, adminOnly: boolean) {
  const { ensureAdBilling } = await import("./ad-billing.server");
  await ensureAdBilling();
  const sql = await getSql();
  const role = (await sql`select role from profiles where user_id = ${userId}`)[0]?.role;
  const admin = ["admin", "super_admin"].includes(String(role));
  if (adminOnly && !admin) throw new Error("Admins only.");
  return { sql, admin };
}

export const getAdBillingFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, admin } = await ready((context as any).userId, false);
    const rate = (await sql`select model, rate_cents from ad_billing where id = 1`)[0] || null;
    const ads = admin ? await sql`select a.id, a.title, a.fin_campaign_id, c.id as wallet, c.name from house_ads a
      join fin_campaigns c on c.advertiser_id = a.advertiser_user_id and c.status = 'live'
      where a.paid_at is null and a.status in ('awaiting_payment','live','paused') order by a.updated_at desc limit 200` : [];
    return { rate, ads };
  });

export const saveAdBillingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { model: string; kes: number } | { adId: string; wallet: string }) => d)
  .handler(async ({ context, data: d }) => {
    const user = (context as any).userId as string;
    const { sql } = await ready(user, true);
    if ("model" in d) {
      const cents = Math.round(Number(d.kes) * 100);
      if (!["cpm", "cpc", "daily"].includes(d.model) || !(cents > 0)) throw new Error("Choose a model and a rate above zero.");
      await sql`insert into ad_billing (id, model, rate_cents, updated_by) values (1, ${d.model}, ${cents}, ${user})
        on conflict (id) do update set model = excluded.model, rate_cents = excluded.rate_cents, updated_by = excluded.updated_by`;
    } else {
      if (!(await sql`select 1 from ad_billing`).length) throw new Error("Save a rate first.");
      const done = await sql`update house_ads a set fin_campaign_id = c.id, price_cents = 0, status = case when a.status = 'awaiting_payment' then 'live' else a.status end, updated_at = now()
        from fin_campaigns c where a.id = ${d.adId} and c.id = ${d.wallet} and c.advertiser_id = a.advertiser_user_id and a.paid_at is null
        and a.status in ('awaiting_payment','live','paused') returning a.id`;
      if (!done.length) throw new Error("That advert cannot use this wallet budget.");
    }
    return { ok: true };
  });

const ready = createServerOnlyFn(readyImpl);
