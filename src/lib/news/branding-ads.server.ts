/**
 * Publisher byline branding + per-page ad enable/disable.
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
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

export const getPublisherBrandingFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const s = await q1(
      `select publisher_display_name, publisher_display_handle, replace_admin_byline, admin_byline_aliases
       from site_settings limit 1`,
    );
    return {
      displayName: s?.publisher_display_name || "Ledgerline",
      displayHandle: s?.publisher_display_handle || "ledgerline",
      replaceAdminByline: s?.replace_admin_byline !== false,
      aliases: String(s?.admin_byline_aliases || "admin,Administrator,Admin")
        .split(",")
        .map((x: string) => x.trim().toLowerCase())
        .filter(Boolean),
    };
  } catch {
    return {
      displayName: "Ledgerline",
      displayHandle: "ledgerline",
      replaceAdminByline: true,
      aliases: ["admin", "administrator"],
    };
  }
});

/** Apply to author name/handle for public display */
export function applyPublisherByline(
  authorName: string,
  handle: string,
  branding: {
    displayName: string;
    displayHandle: string;
    replaceAdminByline: boolean;
    aliases: string[];
  },
) {
  if (!branding.replaceAdminByline) {
    return { authorName, handle };
  }
  const n = (authorName || "").trim().toLowerCase();
  const h = (handle || "").trim().toLowerCase();
  if (branding.aliases.includes(n) || branding.aliases.includes(h) || n === "admin" || h === "admin") {
    return {
      authorName: branding.displayName || "Ledgerline",
      handle: branding.displayHandle || "ledgerline",
    };
  }
  return { authorName, handle };
}

export const adminSavePublisherBrandingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    displayName?: string;
    displayHandle?: string;
    replaceAdminByline?: boolean;
    aliases?: string;
  }) => d)
  .handler(async ({ data }) => {
    await q(
      `update site_settings set
        publisher_display_name = coalesce($1, publisher_display_name),
        publisher_display_handle = coalesce($2, publisher_display_handle),
        replace_admin_byline = coalesce($3, replace_admin_byline),
        admin_byline_aliases = coalesce($4, admin_byline_aliases)`,
      [
        data.displayName ?? null,
        data.displayHandle ?? null,
        data.replaceAdminByline ?? null,
        data.aliases ?? null,
      ],
    );
    return { ok: true };
  });

export const getPageAdSettingsFn = createServerFn({ method: "GET" })
  .validator((d: { pageKey?: string }) => d)
  .handler(async ({ data }) => {
    try {
      if (data.pageKey) {
        const row = await q1(`select * from page_ad_settings where page_key = $1`, [data.pageKey]);
        const global = await q1(`select * from page_ad_settings where page_key = 'global'`);
        const enabled =
          row?.ads_enabled !== false && global?.ads_enabled !== false;
        return { enabled, row, global };
      }
      const rows = await q(`select * from page_ad_settings order by page_key`);
      return { rows };
    } catch {
      return { enabled: true, rows: [] };
    }
  });

export const adminSetPageAdsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { pageKey: string; adsEnabled: boolean; label?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into page_ad_settings (page_key, ads_enabled, label, updated_at)
       values ($1,$2,coalesce($3,''), now())
       on conflict (page_key) do update set
         ads_enabled = excluded.ads_enabled,
         label = case when excluded.label = '' then page_ad_settings.label else excluded.label end,
         updated_at = now()`,
      [data.pageKey, data.adsEnabled, data.label || ""],
    );
    return { ok: true };
  });

export const adminListPageAdsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const rows = await q(`select * from page_ad_settings order by page_key`);
    return { rows };
  });
