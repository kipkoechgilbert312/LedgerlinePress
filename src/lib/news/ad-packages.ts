/** Admin-priced campaign packages. */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

async function isAdmin(context: unknown) {
  const user = (context as { userId?: string }).userId;
  if (!user) return false;
  const sql = await getSql();
  const r = await sql`select role from profiles where user_id = ${user} limit 1`;
  return ["admin", "super_admin"].includes(String(r[0]?.role));
}

export const listPackagesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const admin = await isAdmin(context);
    const sql = await getSql();
    return await sql`select * from ad_campaign_packages where (${admin}::boolean or active) order by price_cents, name`;
  });

export const savePackageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; name: string; price: number; days: number; places: string[]; cap: number; active: boolean }) => d)
  .handler(async ({ context, data: d }) => {
    if (!(await isAdmin(context))) throw new Error("Admins only.");
    const price = Math.round(Number(d.price) * 100);
    const days = Math.round(Number(d.days));
    const cap = Math.max(0, Math.round(Number(d.cap) || 0));
    const places = d.places.filter((p) => ["home", "story", "jobs", "community", "polls"].includes(p));
    if (!d.name.trim() || !(price >= 0) || !(days >= 1 && days <= 366) || !places.length)
      throw new Error("Enter a name, price, 1–366 days and at least one place.");
    const sql = await getSql();
    await sql`insert into ad_campaign_packages (id, name, price_cents, days, places, max_impressions, active)
      values (${d.id || crypto.randomUUID()}, ${d.name.trim().slice(0, 60)}, ${price}, ${days}, ${JSON.stringify(places)}, ${cap}, ${Boolean(d.active)})
      on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents, days = excluded.days,
        places = excluded.places, max_impressions = excluded.max_impressions, active = excluded.active`;
    return { ok: true };
  });
