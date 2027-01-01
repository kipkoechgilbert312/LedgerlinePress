/**
 * Multi-network advertising (AdSense, Adsterra, PropellerAds, house, custom).
 * All scripts and placement HTML are admin-configured — nothing hardcoded.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export type AdProvider =
  | "adsense"
  | "adsterra"
  | "propeller"
  | "meta"
  | "medianet"
  | "hilltop"
  | "custom"
  | "house";

export type AdPlacementKey =
  | "home"
  | "story"
  | "rail"
  | "jobs"
  | "footer"
  | "community"
  | "community_left"
  | "community_right"
  | "open_feed"
  | "live";

export type AdNetwork = {
  id: string;
  name: string;
  provider: AdProvider;
  enabled: boolean;
  /** Injected once in <head> or before first ad */
  headerScript: string;
  placements: Partial<Record<AdPlacementKey, string>>;
  /** AdSense-only helpers */
  adsenseClient?: string;
  adsenseSlots?: Partial<Record<AdPlacementKey, string>>;
};

export type AdPlacementsConfig = {
  adsEnabled: boolean;
  networks: AdNetwork[];
  assignment: Record<AdPlacementKey, string>;
  /** Legacy AdSense fields for backward compatibility */
  adsenseClient: string;
  adSlotHome: string;
  adSlotStory: string;
  adSlotRail: string;
};

export async function getAdNetworksConfig(): Promise<AdPlacementsConfig> {
  const sql = await getSql();
  const rows = await sql`
    select
      ads_enabled, adsense_client, ad_slot_home, ad_slot_story, ad_slot_rail,
      ad_networks_json,
      ad_placement_home_network, ad_placement_story_network,
      ad_placement_rail_network, ad_placement_jobs_network, ad_placement_footer_network,
      ad_placement_community_network, ad_placement_community_left_network, ad_placement_community_right_network,
      ad_placement_open_feed_network, ad_placement_live_network,
      jobs_adsense_slot, jobs_ad_html, jobs_ads_enabled,
      social_ads_enabled
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  let networks: AdNetwork[] = [];
  try {
    const parsed = JSON.parse(String(r.ad_networks_json || "[]"));
    if (Array.isArray(parsed)) networks = parsed;
  } catch {
    networks = [];
  }

  // Seed legacy AdSense as a network if client set and not already present
  const client = text(r.adsense_client);
  if (client && !networks.some((n) => n.provider === "adsense")) {
    networks.unshift({
      id: "adsense-default",
      name: "Google AdSense",
      provider: "adsense",
      enabled: flag(r.ads_enabled),
      headerScript: "",
      placements: {},
      adsenseClient: client,
      adsenseSlots: {
        home: text(r.ad_slot_home),
        story: text(r.ad_slot_story),
        rail: text(r.ad_slot_rail),
        jobs: text(r.jobs_adsense_slot),
      },
    });
  }

  // If jobs has custom HTML only, expose as house network for jobs
  if (text(r.jobs_ad_html) && !networks.some((n) => n.id === "jobs-house")) {
    networks.push({
      id: "jobs-house",
      name: "Jobs board house ad",
      provider: "house",
      enabled: flag(r.jobs_ads_enabled),
      headerScript: "",
      placements: { jobs: text(r.jobs_ad_html) },
    });
  }

  return {
    adsEnabled: flag(r.ads_enabled),
    networks,
    assignment: {
      home: text(r.ad_placement_home_network) || "adsense-default",
      story: text(r.ad_placement_story_network) || "adsense-default",
      rail: text(r.ad_placement_rail_network) || "adsense-default",
      jobs: text(r.ad_placement_jobs_network) || (flag(r.jobs_ads_enabled) ? "jobs-house" : "adsense-default"),
      footer: text(r.ad_placement_footer_network) || "",
      community: text(r.ad_placement_community_network) || text(r.ad_placement_home_network) || "adsense-default",
      community_left: text(r.ad_placement_community_left_network) || "",
      community_right: text(r.ad_placement_community_right_network) || "",
      open_feed: text(r.ad_placement_open_feed_network) || "",
      live: text(r.ad_placement_live_network) || "",
    },
    adsenseClient: client,
    adSlotHome: text(r.ad_slot_home),
    adSlotStory: text(r.ad_slot_story),
    adSlotRail: text(r.ad_slot_rail),
  };
}

export async function saveAdNetworksConfig(input: {
  adsEnabled: boolean;
  networks: AdNetwork[];
  assignment: AdPlacementsConfig["assignment"];
  adsenseClient?: string;
  adSlotHome?: string;
  adSlotStory?: string;
  adSlotRail?: string;
}): Promise<void> {
  const sql = await getSql();
  const networksJson = JSON.stringify(input.networks || []);
  if (networksJson.length > 500000) throw new Error("Ad codes are too large. Remove unused partners.");
  // keep placements the caller did not send
  const a = { ...(await getAdNetworksConfig()).assignment, ...input.assignment };
  await sql`
    update site_settings set
      ads_enabled = ${Boolean(input.adsEnabled)},
      ad_networks_json = ${networksJson},
      ad_placement_home_network = ${String(a.home || "").slice(0, 80)},
      ad_placement_story_network = ${String(a.story || "").slice(0, 80)},
      ad_placement_rail_network = ${String(a.rail || "").slice(0, 80)},
      ad_placement_jobs_network = ${String(a.jobs || "").slice(0, 80)},
      ad_placement_footer_network = ${String(a.footer || "").slice(0, 80)},
      ad_placement_community_network = ${String(a.community || "").slice(0, 80)},
      ad_placement_community_left_network = ${String(a.community_left || "").slice(0, 80)},
      ad_placement_community_right_network = ${String(a.community_right || "").slice(0, 80)},
      ad_placement_open_feed_network = ${String(a.open_feed || "").slice(0, 80)},
      ad_placement_live_network = ${String(a.live || "").slice(0, 80)},
      adsense_client = ${String(input.adsenseClient || "").slice(0, 40)},
      ad_slot_home = ${String(input.adSlotHome || "").slice(0, 40)},
      ad_slot_story = ${String(input.adSlotStory || "").slice(0, 40)},
      ad_slot_rail = ${String(input.adSlotRail || "").slice(0, 40)},
      updated_at = now()
    where id = 1
  `;
}

/** Resolve HTML or AdSense descriptor for a placement key */
export function resolvePlacement(
  cfg: AdPlacementsConfig,
  placement: keyof AdPlacementsConfig["assignment"],
): {
  kind: "empty" | "adsense" | "html";
  networkId: string;
  networkName: string;
  headerScript: string;
  html: string;
  adsenseClient: string;
  adsenseSlot: string;
} {
  if (!cfg.adsEnabled) {
    return { kind: "empty", networkId: "", networkName: "", headerScript: "", html: "", adsenseClient: "", adsenseSlot: "" };
  }
  const networkId = cfg.assignment[placement] || "";
  const net = cfg.networks.find((n) => n.id === networkId && n.enabled);
  if (!net) {
    // Fallback legacy AdSense (community → home/rail slots)
    const legacyOk =
      placement === "home" ||
      placement === "story" ||
      placement === "rail" ||
      placement === "community" ||
      placement === "community_left" ||
      placement === "community_right";
    if (cfg.adsenseClient && legacyOk) {
      let slot = cfg.adSlotRail;
      if (placement === "home" || placement === "community") slot = cfg.adSlotHome;
      else if (placement === "story") slot = cfg.adSlotStory;
      if (slot) {
        return {
          kind: "adsense",
          networkId: "adsense-default",
          networkName: "Google AdSense",
          headerScript: "",
          html: "",
          adsenseClient: cfg.adsenseClient,
          adsenseSlot: slot,
        };
      }
    }
    return { kind: "empty", networkId: "", networkName: "", headerScript: "", html: "", adsenseClient: "", adsenseSlot: "" };
  }

  if (net.provider === "adsense") {
    const client = net.adsenseClient || cfg.adsenseClient;
    const slot = net.adsenseSlots?.[placement] || "";
    if (client && slot) {
      return {
        kind: "adsense",
        networkId: net.id,
        networkName: net.name,
        headerScript: net.headerScript || "",
        html: "",
        adsenseClient: client,
        adsenseSlot: slot,
      };
    }
  }

  const html = net.placements?.[placement] || "";
  if (html) {
    return {
      kind: "html",
      networkId: net.id,
      networkName: net.name,
      headerScript: net.headerScript || "",
      html,
      adsenseClient: "",
      adsenseSlot: "",
    };
  }

  return { kind: "empty", networkId: net.id, networkName: net.name, headerScript: net.headerScript || "", html: "", adsenseClient: "", adsenseSlot: "" };
}

export const adNetworksConfigFn = createServerFn({ method: "GET" }).handler(async () => getAdNetworksConfig());

export const saveAdNetworksConfigFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    adsEnabled: boolean;
    networks: AdNetwork[];
    assignment: AdPlacementsConfig["assignment"];
    adsenseClient?: string;
    adSlotHome?: string;
    adSlotStory?: string;
    adSlotRail?: string;
  }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
    await saveAdNetworksConfig(data);
    return { ok: true };
  });


export type ContextualMapEntry = {
  networkId?: string;
  placement?: "home" | "story" | "rail" | "jobs" | "footer" | "community" | "community_left" | "community_right";
  keywords?: string[];
};

export async function getContextualAdsSettings() {
  const sql = await getSql();
  const rows = await sql`
    select contextual_ads_enabled, contextual_ads_map,
           related_jobs_ads_enabled, related_jobs_ads_limit, related_stories_in_ads
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  let map: Record<string, ContextualMapEntry> = {};
  try {
    map = JSON.parse(String(r.contextual_ads_map || "{}"));
  } catch {
    map = {};
  }
  return {
    enabled: r.contextual_ads_enabled === undefined || r.contextual_ads_enabled === null ? true : flag(r.contextual_ads_enabled),
    map,
    relatedJobsEnabled: r.related_jobs_ads_enabled === undefined || r.related_jobs_ads_enabled === null ? true : flag(r.related_jobs_ads_enabled),
    relatedJobsLimit: Math.max(1, num(r.related_jobs_ads_limit) || 4),
    relatedStoriesInAds: r.related_stories_in_ads === undefined || r.related_stories_in_ads === null ? true : flag(r.related_stories_in_ads),
  };
}

function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** Pick best network placement for article category + text keywords */
export async function resolveContextualPlacement(input: {
  category?: string;
  title?: string;
  body?: string;
  fallbackPlacement?: "home" | "story" | "rail" | "jobs" | "footer" | "community" | "community_left" | "community_right";
}): Promise<ReturnType<typeof resolvePlacement> & { matchedKey: string; reason: string }> {
  const cfg = await getAdNetworksConfig();
  const ctx = await getContextualAdsSettings();
  const fallback = input.fallbackPlacement || "story";
  if (!ctx.enabled) {
    const base = resolvePlacement(cfg, fallback);
    return { ...base, matchedKey: "DEFAULT", reason: "contextual ads disabled" };
  }

  const cat = (input.category || "").toLowerCase().trim();
  const blob = `${input.title || ""} ${input.body || ""}`.toLowerCase();

  // 1) Exact category key in map
  if (cat && ctx.map[cat]?.networkId) {
    const entry = ctx.map[cat];
    const placement = entry.placement || fallback;
    // Temporarily assign for resolve — use network from map
    const prev = cfg.assignment[placement];
    cfg.assignment[placement] = entry.networkId!;
    const resolved = resolvePlacement(cfg, placement);
    cfg.assignment[placement] = prev;
    if (resolved.kind !== "empty") {
      return { ...resolved, matchedKey: cat, reason: `category:${cat}` };
    }
  }

  // 2) Keyword match against map entries
  let bestKey = "";
  let bestHits = 0;
  let bestEntry: ContextualMapEntry | null = null;
  for (const [key, entry] of Object.entries(ctx.map)) {
    if (key === "DEFAULT" || !entry?.keywords?.length) continue;
    let hits = 0;
    for (const kw of entry.keywords) {
      if (kw && blob.includes(kw.toLowerCase())) hits += 1;
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestKey = key;
      bestEntry = entry;
    }
  }
  if (bestEntry?.networkId && bestHits > 0) {
    const placement = bestEntry.placement || fallback;
    const prev = cfg.assignment[placement];
    cfg.assignment[placement] = bestEntry.networkId;
    const resolved = resolvePlacement(cfg, placement);
    cfg.assignment[placement] = prev;
    if (resolved.kind !== "empty") {
      return { ...resolved, matchedKey: bestKey, reason: `keywords:${bestHits}` };
    }
  }

  // 3) DEFAULT map entry
  if (ctx.map.DEFAULT?.networkId) {
    const entry = ctx.map.DEFAULT;
    const placement = entry.placement || fallback;
    const prev = cfg.assignment[placement];
    if (entry.networkId) cfg.assignment[placement] = entry.networkId;
    const resolved = resolvePlacement(cfg, placement);
    if (prev === undefined) delete cfg.assignment[placement];
    else cfg.assignment[placement] = prev;
    return { ...resolved, matchedKey: "DEFAULT", reason: "default map" };
  }

  const base = resolvePlacement(cfg, fallback);
  return { ...base, matchedKey: "fallback", reason: "global assignment" };
}

/** Related published jobs for contextual "more ICT jobs" style units */
export async function listRelatedJobsForContext(input: {
  category?: string;
  title?: string;
  excludeId?: string;
  limit?: number;
}): Promise<{ id: string; title: string; slug: string; companyName: string; category: string; city: string }[]> {
  const sql = await getSql();
  const ctx = await getContextualAdsSettings();
  if (!ctx.relatedJobsEnabled) return [];
  const limit = Math.min(12, input.limit || ctx.relatedJobsLimit);
  const cat = (input.category || "").trim();
  const q = (input.title || "").trim();

  const rows = await sql`
    select j.id, j.title, j.slug, j.category_id, coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name,
           cat.name as category_name, city.name as city_name
    from jobs j
    left join profiles p on p.user_id = j.company_id
    left join job_categories cat on cat.id = j.category_id
    left join job_cities city on city.id = j.city_id
    where j.status = 'published'
      and (${input.excludeId || null}::text is null or j.id <> ${input.excludeId || ""})
      and (
        (${cat} = '' or cat.name ilike ${"%" + cat + "%"} or cat.slug ilike ${"%" + cat.toLowerCase() + "%"})
        or (${q} = '' or j.title ilike ${"%" + q.split(/\s+/).slice(0, 3).join("%") + "%"}
            or j.description ilike ${"%" + (q.split(/\s+/)[0] || "") + "%"})
      )
    order by j.is_premium desc, j.published_at desc nulls last
    limit ${limit}
  `;
  // If too few, fill with latest published
  if (rows.length < Math.min(2, limit)) {
    const more = await sql`
      select j.id, j.title, j.slug, coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name,
             cat.name as category_name, city.name as city_name
      from jobs j
      left join profiles p on p.user_id = j.company_id
      left join job_categories cat on cat.id = j.category_id
      left join job_cities city on city.id = j.city_id
      where j.status = 'published'
        and (${input.excludeId || null}::text is null or j.id <> ${input.excludeId || ""})
      order by j.is_premium desc, j.published_at desc nulls last
      limit ${limit}
    `;
    return more.map((r: Record<string, any>) => ({
      id: text(r.id),
      title: text(r.title),
      slug: text(r.slug),
      companyName: text(r.company_name),
      category: text(r.category_name),
      city: text(r.city_name),
    }));
  }
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    title: text(r.title),
    slug: text(r.slug),
    companyName: text(r.company_name),
    category: text(r.category_name),
    city: text(r.city_name),
  }));
}

export const contextualAdForArticleFn = createServerFn({ method: "POST" })
  .validator((input: { category?: string; title?: string; body?: string }) => input)
  .handler(async ({ data }) => {
    const placement = await resolveContextualPlacement({
      category: data.category,
      title: data.title,
      body: data.body,
      fallbackPlacement: "story",
    });
    return placement;
  });

export const relatedJobsAdFn = createServerFn({ method: "GET" })
  .validator((input: { category?: string; title?: string; excludeId?: string; limit?: number } = {}) => input)
  .handler(async ({ data }) => listRelatedJobsForContext(data || {}));


export async function getAdRotationSettings() {
  const sql = await getSql();
  const rows = await sql`
    select ad_rotation_enabled, ad_rotation_interval_sec, ad_rotation_mode, ad_rotation_pool
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  let pool: Record<string, string[]> = {};
  try {
    pool = JSON.parse(String(r.ad_rotation_pool || "{}"));
  } catch {
    pool = {};
  }
  return {
    enabled: r.ad_rotation_enabled === undefined || r.ad_rotation_enabled === null ? true : flag(r.ad_rotation_enabled),
    intervalSec: Math.max(5, Math.min(600, num(r.ad_rotation_interval_sec) || 30)),
    mode: (text(r.ad_rotation_mode) || "round_robin") as "round_robin" | "random",
    pool,
  };
}

/** Build list of resolvable placements for a slot (for client rotation). */
export async function listRotatingPlacements(placement: "home" | "story" | "rail" | "jobs" | "footer" | "community" | "community_left" | "community_right"): Promise<{
  rotation: { enabled: boolean; intervalSec: number; mode: "round_robin" | "random" };
  items: ReturnType<typeof resolvePlacement>[];
}> {
  const cfg = await getAdNetworksConfig();
  const rot = await getAdRotationSettings();
  if (!cfg.adsEnabled) {
    return { rotation: rot, items: [] };
  }

  const poolIds = rot.pool[placement] || [];
  let networkIds: string[] = [];
  if (poolIds.length) {
    networkIds = poolIds;
  } else {
    // All enabled networks that have this placement (html or adsense slot)
    for (const n of cfg.networks) {
      if (!n.enabled) continue;
      if (n.provider === "adsense" && (n.adsenseSlots?.[placement] || (placement !== "jobs" && cfg.adsenseClient))) {
        networkIds.push(n.id);
        continue;
      }
      if (n.placements?.[placement]) networkIds.push(n.id);
    }
    // Ensure assigned network is included first
    const assigned = cfg.assignment[placement];
    if (assigned && !networkIds.includes(assigned)) networkIds.unshift(assigned);
  }

  // Dedupe preserving order
  const seen = new Set<string>();
  networkIds = networkIds.filter((id) => {
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });

  const items: ReturnType<typeof resolvePlacement>[] = [];
  for (const id of networkIds) {
    const prev = cfg.assignment[placement];
    cfg.assignment[placement] = id;
    const resolved = resolvePlacement(cfg, placement);
    cfg.assignment[placement] = prev;
    if (resolved.kind !== "empty") items.push(resolved);
  }

  // If still empty, single fallback
  if (!items.length) {
    const one = resolvePlacement(cfg, placement);
    if (one.kind !== "empty") items.push(one);
  }

  return { rotation: rot, items };
}

export const rotatingAdsFn = createServerFn({ method: "GET" })
  .validator((input: { placement: "home" | "story" | "rail" | "jobs" | "footer" | "community" | "community_left" | "community_right" }) => input)
  .handler(async ({ data }) => listRotatingPlacements(data.placement));

// ── Partner catalog (admin enable different ad partners) ─────────

const STAFF = new Set(["admin", "super_admin", "editor", "marketer"]);

async function requireStaffUser(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} or id = ${userId} limit 1`;
  if (!rows[0] || !STAFF.has(String(rows[0].role || ""))) throw new Error("Staff only");
}

/** Partner records hold scripts that run on every page, so only admins may change them. */
async function requireAdminUser(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} or id = ${userId} limit 1`;
  if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
}

export type AdPartnerRow = {
  id: string;
  name: string;
  provider: string;
  enabled: boolean;
  headerScript: string;
  defaultHtml: string;
  adsenseClient: string;
  notes: string;
  sortOrder: number;
};

export async function listAdPartners(): Promise<AdPartnerRow[]> {
  const sql = await getSql();
  try {
    const rows = await sql`
      select id, name, provider, enabled, header_script, default_html, adsense_client, notes, sort_order
      from ad_partners order by sort_order, name
    `;
    return rows.map((r: Record<string, any>) => ({
      id: text(r.id),
      name: text(r.name),
      provider: text(r.provider),
      enabled: flag(r.enabled),
      headerScript: text(r.header_script),
      defaultHtml: text(r.default_html),
      adsenseClient: text(r.adsense_client),
      notes: text(r.notes),
      sortOrder: Number(r.sort_order) || 100,
    }));
  } catch {
    return [
      { id: "adsense", name: "Google AdSense", provider: "adsense", enabled: false, headerScript: "", defaultHtml: "", adsenseClient: "", notes: "", sortOrder: 10 },
      { id: "adsterra", name: "Adsterra", provider: "adsterra", enabled: false, headerScript: "", defaultHtml: "", adsenseClient: "", notes: "", sortOrder: 20 },
      { id: "propeller", name: "PropellerAds", provider: "propeller", enabled: false, headerScript: "", defaultHtml: "", adsenseClient: "", notes: "", sortOrder: 30 },
      { id: "house", name: "House ads", provider: "house", enabled: true, headerScript: "", defaultHtml: "", adsenseClient: "", notes: "", sortOrder: 90 },
    ];
  }
}

/** Sync enabled partners into ad_networks_json so placements can use them */
async function syncPartnersIntoNetworks() {
  const sql = await getSql();
  const partners = await listAdPartners();
  const cfg = await getAdNetworksConfig();
  const byId = new Map(cfg.networks.map((n) => [n.id, n]));
  for (const p of partners) {
    const existing = byId.get(p.id);
    if (existing) {
      existing.enabled = p.enabled;
      existing.name = p.name;
      existing.provider = p.provider as AdProvider;
      if (p.headerScript) existing.headerScript = p.headerScript;
      if (p.adsenseClient) existing.adsenseClient = p.adsenseClient;
      if (p.defaultHtml && !existing.placements?.home) {
        existing.placements = { ...(existing.placements || {}), home: p.defaultHtml, story: p.defaultHtml };
      }
    } else if (p.enabled) {
      byId.set(p.id, {
        id: p.id,
        name: p.name,
        provider: (p.provider as AdProvider) || "custom",
        enabled: true,
        headerScript: p.headerScript,
        placements: p.defaultHtml
          ? { home: p.defaultHtml, story: p.defaultHtml, rail: p.defaultHtml }
          : {},
        adsenseClient: p.adsenseClient || undefined,
      });
    }
  }
  // Disable networks that map to a partner marked off
  for (const n of byId.values()) {
    const partner = partners.find((p) => p.id === n.id);
    if (partner && !partner.enabled) n.enabled = false;
  }
  await saveAdNetworksConfig({
    adsEnabled: cfg.adsEnabled,
    networks: Array.from(byId.values()),
    assignment: cfg.assignment,
    adsenseClient: cfg.adsenseClient,
    adSlotHome: cfg.adSlotHome,
    adSlotStory: cfg.adSlotStory,
    adSlotRail: cfg.adSlotRail,
  });
}

export const listAdPartnersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const uid = text((context as { userId?: string }).userId);
    if (uid) await requireStaffUser(uid);
    const partners = await listAdPartners();
    const cfg = await getAdNetworksConfig();
    return { partners, adsEnabled: cfg.adsEnabled, assignment: cfg.assignment };
  });

export const setAdsMasterEnabledFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireStaffUser(text((context as { userId?: string }).userId));
    const sql = await getSql();
    await sql`update site_settings set ads_enabled = ${Boolean(data.enabled)}, ads_master_enabled = ${Boolean(data.enabled)} where id = 1`;
    return { ok: true, adsEnabled: !!data.enabled };
  });

export const setAdPartnerEnabledFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { partnerId: string; enabled: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireStaffUser(text((context as { userId?: string }).userId));
    const sql = await getSql();
    await sql`
      update ad_partners set enabled = ${Boolean(data.enabled)}, updated_at = now()
      where id = ${String(data.partnerId).slice(0, 40)}
    `;
    await syncPartnersIntoNetworks().catch(() => null);
    return { ok: true, partnerId: data.partnerId, enabled: !!data.enabled };
  });

export const saveAdPartnerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id: string;
      name?: string;
      provider?: string;
      enabled?: boolean;
      headerScript?: string;
      defaultHtml?: string;
      adsenseClient?: string;
      notes?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdminUser(text((context as { userId?: string }).userId));
    const sql = await getSql();
    const pid = String(data.id).slice(0, 40);
    await sql`
      insert into ad_partners (id, name, provider, enabled, header_script, default_html, adsense_client, notes)
      values (
        ${pid},
        ${String(data.name || pid).slice(0, 80)},
        ${String(data.provider || "custom").slice(0, 30)},
        ${data.enabled !== false},
        ${String(data.headerScript || "").slice(0, 20000)},
        ${String(data.defaultHtml || "").slice(0, 20000)},
        ${String(data.adsenseClient || "").slice(0, 40)},
        ${String(data.notes || "").slice(0, 300)}
      )
      on conflict (id) do update set
        name = coalesce(nullif(${String(data.name || "")}, ''), ad_partners.name),
        provider = coalesce(nullif(${String(data.provider || "")}, ''), ad_partners.provider),
        enabled = coalesce(${data.enabled ?? null}, ad_partners.enabled),
        header_script = coalesce(${data.headerScript != null ? String(data.headerScript).slice(0, 20000) : null}, ad_partners.header_script),
        default_html = coalesce(${data.defaultHtml != null ? String(data.defaultHtml).slice(0, 20000) : null}, ad_partners.default_html),
        adsense_client = coalesce(${data.adsenseClient != null ? String(data.adsenseClient).slice(0, 40) : null}, ad_partners.adsense_client),
        notes = coalesce(${data.notes != null ? String(data.notes).slice(0, 300) : null}, ad_partners.notes),
        updated_at = now()
    `;
    await syncPartnersIntoNetworks().catch(() => null);
    return { ok: true, id: pid };
  });

/** Assign a partner network id to a placement (home, story, open_feed, live, …) */
export const assignAdPlacementPartnerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { placement: AdPlacementKey; networkId: string }) => d)
  .handler(async ({ data, context }) => {
    await requireStaffUser(text((context as { userId?: string }).userId));
    const placement = data.placement;
    const networkId = String(data.networkId || "").slice(0, 80);
    const col: Record<string, string> = {
      home: "ad_placement_home_network",
      story: "ad_placement_story_network",
      rail: "ad_placement_rail_network",
      jobs: "ad_placement_jobs_network",
      footer: "ad_placement_footer_network",
      community: "ad_placement_community_network",
      community_left: "ad_placement_community_left_network",
      community_right: "ad_placement_community_right_network",
      open_feed: "ad_placement_open_feed_network",
      live: "ad_placement_live_network",
    };
    const column = col[placement];
    if (!column) throw new Error("Unknown placement");
    const sql = await getSql();
    // parameterized column via whitelist only
    // column is whitelisted above; only the value is a parameter
    await sql.query(
      `update site_settings set ${column} = $1, updated_at = now() where id = 1`,
      [networkId],
    );
    return { ok: true, placement, networkId };
  });

/** Enable ads + enable several partners in one call */
export const enableAdsWithPartnersFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { partnerIds?: string[]; enableAds?: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireStaffUser(text((context as { userId?: string }).userId));
    const sql = await getSql();
    if (data.enableAds !== false) {
      await sql`update site_settings set ads_enabled = true, ads_master_enabled = true where id = 1`;
    }
    const ids = Array.isArray(data.partnerIds) ? data.partnerIds : [];
    for (const pid of ids) {
      await sql`update ad_partners set enabled = true, updated_at = now() where id = ${String(pid).slice(0, 40)}`;
    }
    await syncPartnersIntoNetworks().catch(() => null);
    return { ok: true, adsEnabled: true, partnersEnabled: ids };
  });
