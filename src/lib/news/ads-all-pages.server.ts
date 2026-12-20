/**
 * Admin: enable ads on all pages, pick which ad/partner shows, add partners.
 */
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  getAdNetworksConfig,
  listAdPartners,
  resolvePlacement,
  type AdPlacementKey,
} from "./ad-networks";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function requireUser(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

const STAFF = new Set(["admin", "super_admin", "editor", "marketer"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

export type SiteAdsPolicy = {
  adsEnabled: boolean;
  allPagesEnabled: boolean;
  defaultNetwork: string;
  globalTop: boolean;
  globalBottom: boolean;
  globalRail: boolean;
};

export async function getSiteAdsPolicy(): Promise<SiteAdsPolicy> {
  try {
    const rows = await q(
      `select
         coalesce(ads_enabled, false) as ads_enabled,
         coalesce(ads_all_pages_enabled, true) as ads_all_pages_enabled,
         coalesce(ads_default_network, 'house') as ads_default_network,
         coalesce(ads_global_top_enabled, true) as ads_global_top_enabled,
         coalesce(ads_global_bottom_enabled, true) as ads_global_bottom_enabled,
         coalesce(ads_global_rail_enabled, false) as ads_global_rail_enabled
       from site_settings where id = 1`,
    );
    const r = rows[0] || {};
    return {
      adsEnabled: flag(r.ads_enabled),
      allPagesEnabled: r.ads_all_pages_enabled == null ? true : flag(r.ads_all_pages_enabled),
      defaultNetwork: text(r.ads_default_network) || "house",
      globalTop: r.ads_global_top_enabled == null ? true : flag(r.ads_global_top_enabled),
      globalBottom: r.ads_global_bottom_enabled == null ? true : flag(r.ads_global_bottom_enabled),
      globalRail: flag(r.ads_global_rail_enabled),
    };
  } catch {
    return {
      adsEnabled: false,
      allPagesEnabled: true,
      defaultNetwork: "house",
      globalTop: true,
      globalBottom: true,
      globalRail: false,
    };
  }
}

export const adminGetSiteAdsPolicyFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(requireUser(context));
    const policy = await getSiteAdsPolicy();
    const pages = await q(
      `select page_key, ads_enabled, label, coalesce(network_id,'') as network_id,
              coalesce(slot_preference,'both') as slot_preference
       from page_ad_settings order by page_key`,
    ).catch(() => []);
    const partners = await listAdPartners();
    const cfg = await getAdNetworksConfig();
    return {
      policy,
      pages: pages.map((r) => ({
        pageKey: text(r.page_key),
        adsEnabled: r.ads_enabled !== false,
        label: text(r.label),
        networkId: text(r.network_id),
        slotPreference: text(r.slot_preference) || "both",
      })),
      partners,
      networks: cfg.networks.map((n) => ({ id: n.id, name: n.name, enabled: n.enabled, provider: n.provider })),
    };
  });

export const adminSetSiteAdsPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      adsEnabled?: boolean;
      allPagesEnabled?: boolean;
      defaultNetwork?: string;
      globalTop?: boolean;
      globalBottom?: boolean;
      globalRail?: boolean;
      /** Enable ads on every known page_key at once */
      enableAllPages?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update site_settings set
         ads_enabled = coalesce($1, ads_enabled),
         ads_master_enabled = coalesce($1, ads_master_enabled),
         ads_all_pages_enabled = coalesce($2, ads_all_pages_enabled),
         ads_default_network = coalesce($3, ads_default_network),
         ads_global_top_enabled = coalesce($4, ads_global_top_enabled),
         ads_global_bottom_enabled = coalesce($5, ads_global_bottom_enabled),
         ads_global_rail_enabled = coalesce($6, ads_global_rail_enabled)
       where id = 1`,
      [
        data.adsEnabled ?? null,
        data.allPagesEnabled ?? null,
        data.defaultNetwork != null ? text(data.defaultNetwork).slice(0, 80) : null,
        data.globalTop ?? null,
        data.globalBottom ?? null,
        data.globalRail ?? null,
      ],
    );

    if (data.enableAllPages || data.allPagesEnabled === true) {
      await q(`update page_ad_settings set ads_enabled = true, updated_at = now()`).catch(() => null);
      await q(
        `update page_ad_settings set ads_enabled = true where page_key = 'global'`,
      ).catch(() => null);
    }

    return getSiteAdsPolicy();
  });

/** Select which partner/ad shows on a page */
export const adminSetPageAdSelectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      pageKey: string;
      adsEnabled?: boolean;
      networkId?: string;
      slotPreference?: "top" | "bottom" | "both" | "inline";
      label?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    const pageKey = text(data.pageKey).slice(0, 60);
    if (!pageKey) throw new Error("pageKey required");
    await q(
      `insert into page_ad_settings (page_key, ads_enabled, label, network_id, slot_preference, updated_at)
       values ($1, coalesce($2, true), coalesce($3,''), coalesce($4,''), coalesce($5,'both'), now())
       on conflict (page_key) do update set
         ads_enabled = coalesce($2, page_ad_settings.ads_enabled),
         label = case when $3 is null or $3 = '' then page_ad_settings.label else $3 end,
         network_id = coalesce($4, page_ad_settings.network_id),
         slot_preference = coalesce($5, page_ad_settings.slot_preference),
         updated_at = now()`,
      [
        pageKey,
        data.adsEnabled ?? null,
        data.label ?? null,
        data.networkId != null ? text(data.networkId).slice(0, 80) : null,
        data.slotPreference ?? null,
      ],
    );
    return { ok: true };
  });

/** Add a new custom ad partner */
export const adminAddAdPartnerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      name: string;
      provider?: string;
      headerScript?: string;
      defaultHtml?: string;
      adsenseClient?: string;
      notes?: string;
      enabled?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    const name = text(data.name).slice(0, 80);
    if (!name) throw new Error("Partner name required");
    const id =
      text(data.id).slice(0, 40) ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40) ||
      `partner-${Date.now()}`;
    const provider = text(data.provider || "custom").slice(0, 30) || "custom";
    await q(
      `insert into ad_partners (id, name, provider, enabled, header_script, default_html, adsense_client, notes, is_custom, sort_order)
       values ($1,$2,$3,$4,$5,$6,$7,$8,true,200)
       on conflict (id) do update set
         name = excluded.name,
         provider = excluded.provider,
         enabled = excluded.enabled,
         header_script = excluded.header_script,
         default_html = excluded.default_html,
         adsense_client = excluded.adsense_client,
         notes = excluded.notes,
         is_custom = true,
         updated_at = now()`,
      [
        id,
        name,
        provider,
        data.enabled !== false,
        text(data.headerScript).slice(0, 20000),
        text(data.defaultHtml).slice(0, 20000),
        text(data.adsenseClient).slice(0, 40),
        text(data.notes).slice(0, 300),
      ],
    );
    // Also register in networks JSON via save path
    try {
      const { saveAdPartnerFn } = await import("./ad-networks");
      await saveAdPartnerFn({
        data: {
          id,
          name,
          provider,
          enabled: data.enabled !== false,
          headerScript: text(data.headerScript),
          defaultHtml: text(data.defaultHtml),
          adsenseClient: text(data.adsenseClient),
          notes: text(data.notes),
        },
      });
    } catch {
      /* saveAdPartnerFn needs context when called as server fn from client; ignore server-side */
    }
    return { ok: true, id };
  });

/**
 * Public: resolve whether a page should show ads and which network to use.
 */
export const resolvePageAdFn = createServerFn({ method: "GET" })
  .validator((d: { pageKey?: string; placement?: string } = {}) => d)
  .handler(async ({ data }) => {
    const pageKey = text(data.pageKey) || "global";
    const policy = await getSiteAdsPolicy();
    if (!policy.adsEnabled) {
      return { enabled: false, networkId: "", placement: "home" as AdPlacementKey, resolved: null };
    }

    let pageEnabled = policy.allPagesEnabled;
    let networkId = policy.defaultNetwork;
    try {
      const row = await q(
        `select ads_enabled, coalesce(network_id,'') as network_id from page_ad_settings where page_key = $1`,
        [pageKey],
      );
      const global = await q(
        `select ads_enabled from page_ad_settings where page_key = 'global'`,
      );
      if (global[0] && global[0].ads_enabled === false) pageEnabled = false;
      if (row[0]) {
        if (row[0].ads_enabled === false) pageEnabled = false;
        if (text(row[0].network_id)) networkId = text(row[0].network_id);
      } else if (!policy.allPagesEnabled) {
        pageEnabled = false;
      }
    } catch {
      /* */
    }

    // Also respect page_ad_policy (0159) when present
    try {
      const pol = await q(
        `select ads_enabled from page_ad_policy where page_key = $1`,
        [pageKey],
      );
      if (pol[0] && pol[0].ads_enabled === false) pageEnabled = false;
    } catch { /* optional table */ }

    if (!pageEnabled) {
      return { enabled: false, networkId: "", placement: "home" as AdPlacementKey, resolved: null };
    }

    // Map pageKey → placement for resolvePlacement
    const map: Record<string, AdPlacementKey> = {
      home: "home",
      story: "story",
      article: "story",
      rail: "rail",
      jobs: "jobs",
      footer: "footer",
      community: "community",
      open_feed: "open_feed",
      live: "live",
      global: "home",
    };
    const placement = (map[pageKey] ||
      (["home", "story", "rail", "jobs", "footer", "community", "open_feed", "live"].includes(
        text(data.placement),
      )
        ? (text(data.placement) as AdPlacementKey)
        : "home")) as AdPlacementKey;

    const cfg = await getAdNetworksConfig();
    // Prefer page network assignment for this resolve
    if (networkId) {
      cfg.assignment[placement] = networkId;
    } else if (policy.defaultNetwork) {
      cfg.assignment[placement] = policy.defaultNetwork;
    }
    const resolved = resolvePlacement(cfg, placement);
    return {
      enabled: true,
      networkId: resolved.networkId || networkId,
      placement,
      resolved,
      policy: {
        globalTop: policy.globalTop,
        globalBottom: policy.globalBottom,
        globalRail: policy.globalRail,
      },
    };
  });
