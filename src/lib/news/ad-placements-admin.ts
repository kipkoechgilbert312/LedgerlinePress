import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { validatePlacement } from "@/lib/news/ad-placement-config";

/** Admins and super admins only. Throws for everyone else. */
async function adminSql(context: unknown) {
  const userId = String((context as any)?.userId || (context as any)?.session?.userId || "");
  if (!userId) throw new Error("Sign in required");
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
  return { sql, userId };
}

const parseList = (v: unknown) => {
  try {
    const parsed = typeof v === "string" ? JSON.parse(v) : v;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

/** Every placement, including disabled ones, for the admin panel. */
export const adminListPlacementsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await adminSql(context);
    const rows = await sql`select * from ad_placements order by sort_order, name`;
    return {
      placements: rows.map((r: any) => ({
        ...r,
        placement_keys: parseList(r.placement_keys),
        features: parseList(r.features),
      })),
    };
  });

/** Creates or updates a placement. Prices are stored in cents. */
export const adminSavePlacementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    const p = validatePlacement(data);
    await sql`
      insert into ad_placements
        (id, name, description, placement_keys, placement_type, base_price_cents, price_per_day_cents,
         min_days, max_days, premium, enabled, sort_order, icon, features, fulfilment)
      values
        (${p.id}, ${p.name}, ${p.description}, ${JSON.stringify(p.placement_keys)}, ${p.placement_type},
         ${p.base_price_cents}, ${p.price_per_day_cents}, ${p.min_days}, ${p.max_days}, ${p.premium},
         ${p.enabled}, ${p.sort_order}, ${p.icon}, ${JSON.stringify(p.features)}, ${p.fulfilment})
      on conflict (id) do update set
        name = excluded.name, description = excluded.description, placement_keys = excluded.placement_keys,
        placement_type = excluded.placement_type, base_price_cents = excluded.base_price_cents,
        price_per_day_cents = excluded.price_per_day_cents, min_days = excluded.min_days,
        max_days = excluded.max_days, premium = excluded.premium, enabled = excluded.enabled,
        sort_order = excluded.sort_order, icon = excluded.icon, features = excluded.features,
        fulfilment = excluded.fulfilment`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${p.id}, ${userId}, ${`placement saved: ${p.name}, KSh ${p.base_price_cents / 100} + ${p.price_per_day_cents / 100}/day`})`;
    return { ok: true, id: p.id };
  });

/** Paid editor-delivered campaigns waiting for an article or newsletter. */
export const adminEditorialQueueFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await adminSql(context);
    return await sql`
      select id, title, advertiser_name, placements, status, delivery_url, price_cents, is_premium,
        to_char(start_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD') as starts,
        to_char(end_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD') as ends
      from house_ads
      where status in ('in_production', 'delivered')
      order by updated_at desc limit 200`;
  });

/** Marks an editor-delivered campaign as published, with its link. */
export const adminMarkDeliveredFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; url: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    const url = String(data.url || "").trim().slice(0, 2000);
    if (!/^(https:\/\/|\/(?!\/))/.test(url)) throw new Error("Enter the published link (https:// or a site path).");
    const rows = await sql`update house_ads set status = 'delivered', delivery_url = ${url}, updated_at = now()
      where id = ${String(data.id)} and status in ('in_production', 'delivered') returning id`;
    if (!rows.length) throw new Error("That campaign is not waiting for delivery.");
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${String(data.id)}, ${userId}, 'editorial delivery published')`;
    return { ok: true };
  });

/** Public: the latest delivered sponsored articles, for the homepage sponsored slot. */
export const listSponsoredArticlesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const sql = await getSql();
    return await sql`
      select id, title, sponsored_text, image_url, logo_url, advertiser_name, delivery_url, cta_label
      from house_ads
      where status = 'delivered' and delivery_url <> '' and placements::text like '%sponsored_article%'
      order by updated_at desc limit 3`;
  } catch {
    return [];
  }
});
