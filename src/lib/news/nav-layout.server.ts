/**
 * Admin nav + chrome: reorder, enable/disable, move top↔footer, add items,
 * sticky / hide top & footer bars.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
function isAdmin(ctx: any) {
  const r = ctx?.user?.role;
  return r === "admin" || r === "super_admin";
}

export const getChromeSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const row = await q1(`select * from site_chrome_settings where id = 1`).catch(() => null);
  return (
    row || {
      top_nav_enabled: true,
      top_nav_sticky: true,
      footer_nav_enabled: true,
      footer_nav_sticky: false,
      show_categories_in_top: true,
      show_services_in_top: true,
      mobile_menu_enabled: true,
    }
  );
});

export const adminSaveChromeSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      topNavEnabled?: boolean;
      topNavSticky?: boolean;
      footerNavEnabled?: boolean;
      footerNavSticky?: boolean;
      showCategoriesInTop?: boolean;
      showServicesInTop?: boolean;
      mobileMenuEnabled?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(
      `insert into site_chrome_settings
       (id, top_nav_enabled, top_nav_sticky, footer_nav_enabled, footer_nav_sticky,
        show_categories_in_top, show_services_in_top, mobile_menu_enabled, updated_at)
       values (1,$1,$2,$3,$4,$5,$6,$7,now())
       on conflict (id) do update set
         top_nav_enabled = coalesce($1, site_chrome_settings.top_nav_enabled),
         top_nav_sticky = coalesce($2, site_chrome_settings.top_nav_sticky),
         footer_nav_enabled = coalesce($3, site_chrome_settings.footer_nav_enabled),
         footer_nav_sticky = coalesce($4, site_chrome_settings.footer_nav_sticky),
         show_categories_in_top = coalesce($5, site_chrome_settings.show_categories_in_top),
         show_services_in_top = coalesce($6, site_chrome_settings.show_services_in_top),
         mobile_menu_enabled = coalesce($7, site_chrome_settings.mobile_menu_enabled),
         updated_at = now()`,
      [
        data.topNavEnabled ?? null,
        data.topNavSticky ?? null,
        data.footerNavEnabled ?? null,
        data.footerNavSticky ?? null,
        data.showCategoriesInTop ?? null,
        data.showServicesInTop ?? null,
        data.mobileMenuEnabled ?? null,
      ],
    );
    return { ok: true };
  });

export const adminListAllNavLinksFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    return q(
      `select * from site_nav_links order by location, sort_order, label`,
    ).catch(() => []);
  });

/** Public: only enabled links for a location (top includes location in top|both). */
export const listPublicNavFn = createServerFn({ method: "GET" })
  .validator((d?: { location?: string }) => d || {})
  .handler(async ({ data }) => {
    const loc = data.location || "top";
    if (loc === "top") {
      // Make sure the columns and the core links exist. A link the admin switched off stays off.
      try {
        for (const c of ["group_key", "icon"]) await q(`alter table site_nav_links add column if not exists ${c} text not null default ''`);
        for (const [i, [label, href]] of [["For you", "/"], ["Discover", "/discover"], ["Community Reporters", "/reporters"], ["More", "/more"]].entries()) {
          const found: any = await q(`select id from site_nav_links where href = $1 and location in ('top','both') limit 1`, [href]);
          if (Array.isArray(found) && !found.length) {
            await q(`insert into site_nav_links (id, label, href, location, enabled, sort_order) values ($1,$2,$3,'top',true,$4) on conflict (id) do nothing`, [`top-core-${i}`, label, href, i + 1]);
          }
        }
      } catch {
        /* the list below still loads */
      }
      return q(
        `select id, label, href, location, sort_order, open_new_tab, group_key, icon
         from site_nav_links
         where enabled = true and location in ('top','both')
         order by sort_order, label`,
      ).catch(() => []);
    }
    if (loc === "footer") {
      return q(
        `select id, label, href, location, sort_order, open_new_tab, group_key, icon
         from site_nav_links
         where enabled = true and location in ('footer','both')
         order by sort_order, label`,
      ).catch(() => []);
    }
    if (loc === "topics" || loc === "category") {
      return q(
        `select id, label, href, location, sort_order, open_new_tab, group_key, icon
         from site_nav_links
         where enabled = true and location in ('topics','category')
         order by sort_order, label`,
      ).catch(() => []);
    }
    return q(
      `select id, label, href, location, sort_order, open_new_tab, group_key, icon
       from site_nav_links where enabled = true and location = $1
       order by sort_order, label`,
      [loc],
    ).catch(() => []);
  });

export const adminSaveNavLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      label: string;
      href: string;
      location?: string;
      enabled?: boolean;
      sortOrder?: number;
      featureKey?: string;
      groupKey?: string;
      icon?: string;
      openNewTab?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    const id = data.id || crypto.randomUUID();
    const location = ["top", "footer", "both", "none"].includes(data.location || "")
      ? data.location!
      : "top";
    await q(
      `insert into site_nav_links
       (id, label, href, location, feature_key, enabled, sort_order, open_new_tab, group_key, icon, updated_at)
       values ($1,$2,$3,$4,$5,coalesce($6,true),coalesce($7,100),coalesce($8,false),$9,$10,now())
       on conflict (id) do update set
         label = excluded.label,
         href = excluded.href,
         location = excluded.location,
         feature_key = excluded.feature_key,
         enabled = excluded.enabled,
         sort_order = excluded.sort_order,
         open_new_tab = excluded.open_new_tab,
         group_key = excluded.group_key,
         icon = excluded.icon,
         updated_at = now()`,
      [
        id,
        data.label.slice(0, 80),
        data.href.slice(0, 500),
        location,
        data.featureKey || "",
        data.enabled ?? true,
        data.sortOrder ?? 100,
        data.openNewTab ?? false,
        data.groupKey || "",
        data.icon || "",
      ],
    );
    return { ok: true, id };
  });

export const adminDeleteNavLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(`delete from site_nav_links where id = $1`, [data.id]);
    return { ok: true };
  });

/** Reorder + optional move location in one shot (drag-and-drop save). */
export const adminReorderNavLinksFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      items: Array<{ id: string; sortOrder: number; location?: string; enabled?: boolean }>;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    for (const it of data.items || []) {
      await q(
        `update site_nav_links set
           sort_order = $2,
           location = coalesce($3, location),
           enabled = coalesce($4, enabled),
           updated_at = now()
         where id = $1`,
        [it.id, it.sortOrder, it.location ?? null, it.enabled ?? null],
      );
    }
    return { ok: true, count: data.items?.length || 0 };
  });

/** Enable/disable a feature_registry category-style entry + matching nav. */
export const adminToggleFeatureVisibilityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; enabled: boolean; navShow?: boolean; footerShow?: boolean }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(
      `update feature_registry set enabled = $2,
         nav_show = coalesce($3, nav_show),
         footer_show = coalesce($4, footer_show)
       where key = $1`,
      [data.featureKey, data.enabled, data.navShow ?? null, data.footerShow ?? null],
    ).catch(() => null);
    await q(
      `update site_nav_links set enabled = $2, updated_at = now() where feature_key = $1`,
      [data.featureKey, data.enabled],
    ).catch(() => null);
    await q(
      `update self_serve_products set enabled = $2, updated_at = now() where category = $1 or product_key = $1`,
      [data.featureKey, data.enabled],
    ).catch(() => null);
    return { ok: true };
  });
