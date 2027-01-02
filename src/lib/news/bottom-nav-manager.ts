import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { BOTTOM_MAX_ENABLED, validateBottomItem } from "@/lib/news/bottom-nav";

async function adminSql(context: unknown) {
  const userId = String((context as any)?.userId || (context as any)?.session?.userId || "");
  if (!userId) throw new Error("Sign in required");
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
  return { sql, userId };
}

const shape = (r: any) => ({
  id: String(r.id),
  label: String(r.label),
  icon: String(r.icon),
  href: String(r.href || "/"),
  kind: String(r.kind),
  sort_order: Number(r.sort_order),
  enabled: !!r.enabled,
});

/** Public: the enabled items in order. Returns null on failure, so the phone keeps its default bar. */
export const getBottomNavFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const sql = await getSql();
    const rows = (await sql`select id, label, icon, href, kind, sort_order, enabled from bottom_nav_items
      where enabled = true order by sort_order, label`) as any[];
    return rows.map(shape);
  } catch {
    return null;
  }
});

export const adminListBottomNavFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await adminSql(context);
    const rows = (await sql`select id, label, icon, href, kind, sort_order, enabled from bottom_nav_items order by sort_order, label`) as any[];
    return rows.map(shape);
  });

export const adminSaveBottomNavItemFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    const v = validateBottomItem(data);
    const id = String(data.id || "") || `bn_${crypto.randomUUID().slice(0, 8)}`;
    if (v.enabled) {
      const [count] = (await sql`select count(*)::int as n from bottom_nav_items where enabled = true and id <> ${id}`) as any[];
      if (Number(count?.n || 0) >= BOTTOM_MAX_ENABLED) throw new Error(`The phone bar holds up to ${BOTTOM_MAX_ENABLED} items. Turn one off first.`);
    }
    await sql`insert into bottom_nav_items (id, label, icon, href, kind, sort_order, enabled)
      values (${id}, ${v.label}, ${v.icon}, ${v.href}, ${v.kind}, ${v.sortOrder}, ${v.enabled})
      on conflict (id) do update set label = excluded.label, icon = excluded.icon, href = excluded.href,
        kind = excluded.kind, sort_order = excluded.sort_order, enabled = excluded.enabled`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('bottom-nav', ${userId}, ${`phone bar item saved: ${v.label}`})`;
    return { ok: true, id };
  });

export const adminDeleteBottomNavItemFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    await sql`delete from bottom_nav_items where id = ${String(data.id)}`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('bottom-nav', ${userId}, ${`phone bar item deleted: ${data.id}`})`;
    return { ok: true };
  });
