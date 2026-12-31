import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

/** `all` is honoured for admins only; everyone else sees their own campaigns. */
async function scope(context: unknown, all: boolean) {
  const user = (context as { userId?: string }).userId;
  if (!user) throw new Error("Sign in first.");
  const sql = await getSql();
  const role = (await sql`select role from profiles where user_id = ${user}`)[0]?.role;
  return { sql, user, admin: all && ["admin", "super_admin"].includes(String(role)) };
}

export const adReportFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { from: string; to: string; all?: boolean }) => d)
  .handler(async ({ context, data: d }) => {
    const { sql, user, admin } = await scope(context, Boolean(d.all));
    const date = /^\d{4}-\d{2}-\d{2}$/;
    if (!date.test(d.from) || !date.test(d.to) || d.from > d.to) throw new Error("Choose a valid date range.");
    return await sql`select a.id, a.title, a.target_device, a.freq_cap, a.daily_cap,
        coalesce(sum(e.n) filter (where e.kind = 'view'), 0)::int as views,
        coalesce(sum(e.n) filter (where e.kind = 'click'), 0)::int as clicks,
        coalesce(sum(e.n) filter (where e.kind = 'invalid'), 0)::int as invalid
      from house_ads a left join ad_events e on e.ad_id = a.id and e.day between ${d.from}::date and ${d.to}::date
      where (${admin} or a.advertiser_user_id = ${user}) and a.status <> 'draft'
      group by a.id order by a.updated_at desc limit 100`;
  });

export const saveDeliveryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; device: string; freq: number; daily: number; all?: boolean }) => d)
  .handler(async ({ context, data: d }) => {
    const { sql, user, admin } = await scope(context, Boolean(d.all));
    const whole = (n: number, max: number) => Math.min(max, Math.max(0, Math.round(Number(n) || 0)));
    const device = ["all", "mobile", "desktop"].includes(d.device) ? d.device : "all";
    const done = await sql`update house_ads set target_device = ${device}, freq_cap = ${whole(d.freq, 20)},
      daily_cap = ${whole(d.daily, 1000000)} where id = ${d.id} and (${admin} or advertiser_user_id = ${user}) returning id`;
    if (!done.length) throw new Error("Campaign not found.");
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${d.id}, ${user}, 'delivery')`;
    return { ok: true };
  });
