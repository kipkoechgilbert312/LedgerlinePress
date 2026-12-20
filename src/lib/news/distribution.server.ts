/**
 * Intelligent Content Distribution Engine
 * Weighted round-robin + priority ranking + exposure tracking + fair rotation.
 * All weights/caps/quotas live in distribution_settings — nothing hardcoded in UI.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function id() {
  return randomBytes(12).toString("hex");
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

const STAFF = new Set(["admin", "super_admin", "editor"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

export async function ensureDistributionSchema() {
  await q(`
    create table if not exists distribution_settings (
      id int primary key default 1,
      auto_enabled boolean not null default true,
      fair_rotation boolean not null default true,
      weighted_rr boolean not null default true,
      priority_ranking boolean not null default true,
      exposure_balancing boolean not null default true,
      content_rotation boolean not null default true,
      campaign_scheduling boolean not null default true,
      auto_expiry boolean not null default true,
      weight_sponsored int not null default 5,
      weight_premium int not null default 4,
      weight_boosted int not null default 3,
      weight_trending int not null default 2,
      weight_standard int not null default 2,
      weight_jobs int not null default 2,
      weight_entertainment int not null default 2,
      weight_marketplace int not null default 2,
      min_free_pct int not null default 30,
      max_paid_pct int not null default 50,
      frequency_cap_per_user int not null default 3,
      rotation_interval_sec int not null default 60,
      updated_at timestamptz not null default now()
    )
  `);
  await q(`insert into distribution_settings (id) values (1) on conflict (id) do nothing`);

  await q(`
    create table if not exists distribution_placements (
      id text primary key,
      key text not null unique,
      label text not null,
      capacity int not null default 3,
      eligible_groups text not null default 'sponsored,premium,boosted,trending,standard',
      active boolean not null default true
    )
  `);

  const defaults = [
    ["home_hero", "Homepage hero", 2, "sponsored,premium,trending,standard"],
    ["home_sponsored", "Homepage sponsored cards", 4, "sponsored,premium,boosted"],
    ["home_rail", "Homepage rail", 3, "sponsored,boosted,standard,jobs,entertainment"],
    ["story_inline", "In-article", 2, "sponsored,standard"],
    ["sidebar", "Sidebar", 3, "sponsored,boosted,marketplace"],
    ["jobs_promo", "Jobs promotions", 3, "jobs,sponsored"],
    ["entertainment_feed", "Entertainment feed promos", 3, "entertainment,sponsored"],
    ["marketplace", "Marketplace promos", 3, "marketplace,sponsored"],
  ];
  for (const [key, label, cap, groups] of defaults) {
    await q(
      `insert into distribution_placements (id, key, label, capacity, eligible_groups)
       values ($1,$2,$3,$4,$5) on conflict (key) do nothing`,
      [id(), key, label, cap, groups],
    ).catch(() => null);
  }

  await q(`
    create table if not exists distribution_ads (
      id text primary key,
      title text not null default '',
      description text not null default '',
      advertiser text not null default '',
      image_url text not null default '',
      destination_url text not null default '',
      cta text not null default 'Learn more',
      category text not null default 'general',
      placements text not null default 'home_sponsored',
      priority int not null default 3,
      content_group text not null default 'sponsored',
      status text not null default 'draft',
      starts_at timestamptz,
      ends_at timestamptz,
      budget_cents int not null default 0,
      impression_target int not null default 0,
      click_target int not null default 0,
      impressions int not null default 0,
      unique_reach int not null default 0,
      clicks int not null default 0,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);
  await q(`create index if not exists dist_ads_status on distribution_ads (status, starts_at, ends_at)`);

  await q(`
    create table if not exists distribution_items (
      id text primary key,
      source_type text not null,
      source_id text not null,
      title text not null default '',
      summary text not null default '',
      image_url text not null default '',
      href text not null default '',
      content_group text not null default 'standard',
      priority int not null default 5,
      placements text not null default 'home_rail',
      status text not null default 'active',
      impressions int not null default 0,
      clicks int not null default 0,
      last_shown_at timestamptz,
      created_at timestamptz not null default now(),
      unique (source_type, source_id)
    )
  `);
  await q(`create index if not exists dist_items_group on distribution_items (content_group, status, last_shown_at)`);

  await q(`
    create table if not exists distribution_events (
      id text primary key,
      item_id text not null default '',
      ad_id text not null default '',
      placement text not null default '',
      event_type text not null,
      viewer_key text not null default '',
      created_at timestamptz not null default now()
    )
  `);
  await q(`create index if not exists dist_events_created on distribution_events (created_at desc)`);
  await q(`create index if not exists dist_events_dedupe on distribution_events (ad_id, item_id, viewer_key, event_type, created_at)`);
}

export type DistributionSettings = {
  autoEnabled: boolean;
  fairRotation: boolean;
  weightedRr: boolean;
  priorityRanking: boolean;
  exposureBalancing: boolean;
  contentRotation: boolean;
  campaignScheduling: boolean;
  autoExpiry: boolean;
  weights: Record<string, number>;
  minFreePct: number;
  maxPaidPct: number;
  frequencyCapPerUser: number;
  rotationIntervalSec: number;
};

const DEFAULT_WEIGHTS = {
  sponsored: 5,
  premium: 4,
  boosted: 3,
  trending: 2,
  standard: 2,
  jobs: 2,
  entertainment: 2,
  marketplace: 2,
};

export async function getDistributionSettings(): Promise<DistributionSettings> {
  try {
    await ensureDistributionSchema();
    const rows = await q(`select * from distribution_settings where id = 1`);
    const r = rows[0] || {};
    return {
      autoEnabled: r.auto_enabled == null ? true : flag(r.auto_enabled),
      fairRotation: r.fair_rotation == null ? true : flag(r.fair_rotation),
      weightedRr: r.weighted_rr == null ? true : flag(r.weighted_rr),
      priorityRanking: r.priority_ranking == null ? true : flag(r.priority_ranking),
      exposureBalancing: r.exposure_balancing == null ? true : flag(r.exposure_balancing),
      contentRotation: r.content_rotation == null ? true : flag(r.content_rotation),
      campaignScheduling: r.campaign_scheduling == null ? true : flag(r.campaign_scheduling),
      autoExpiry: r.auto_expiry == null ? true : flag(r.auto_expiry),
      weights: {
        sponsored: num(r.weight_sponsored) || DEFAULT_WEIGHTS.sponsored,
        premium: num(r.weight_premium) || DEFAULT_WEIGHTS.premium,
        boosted: num(r.weight_boosted) || DEFAULT_WEIGHTS.boosted,
        trending: num(r.weight_trending) || DEFAULT_WEIGHTS.trending,
        standard: num(r.weight_standard) || DEFAULT_WEIGHTS.standard,
        jobs: num(r.weight_jobs) || DEFAULT_WEIGHTS.jobs,
        entertainment: num(r.weight_entertainment) || DEFAULT_WEIGHTS.entertainment,
        marketplace: num(r.weight_marketplace) || DEFAULT_WEIGHTS.marketplace,
      },
      minFreePct: num(r.min_free_pct) || 30,
      maxPaidPct: num(r.max_paid_pct) || 50,
      frequencyCapPerUser: num(r.frequency_cap_per_user) || 3,
      rotationIntervalSec: num(r.rotation_interval_sec) || 60,
    };
  } catch {
    return {
      autoEnabled: true,
      fairRotation: true,
      weightedRr: true,
      priorityRanking: true,
      exposureBalancing: true,
      contentRotation: true,
      campaignScheduling: true,
      autoExpiry: true,
      weights: { ...DEFAULT_WEIGHTS },
      minFreePct: 30,
      maxPaidPct: 50,
      frequencyCapPerUser: 3,
      rotationIntervalSec: 60,
    };
  }
}

export async function adminSaveDistributionSettings(data: any, context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureDistributionSchema();
  const w = data.weights || {};
  await q(
    `update distribution_settings set
      auto_enabled = coalesce($1, auto_enabled),
      fair_rotation = coalesce($2, fair_rotation),
      weighted_rr = coalesce($3, weighted_rr),
      priority_ranking = coalesce($4, priority_ranking),
      exposure_balancing = coalesce($5, exposure_balancing),
      content_rotation = coalesce($6, content_rotation),
      campaign_scheduling = coalesce($7, campaign_scheduling),
      auto_expiry = coalesce($8, auto_expiry),
      weight_sponsored = coalesce($9, weight_sponsored),
      weight_premium = coalesce($10, weight_premium),
      weight_boosted = coalesce($11, weight_boosted),
      weight_trending = coalesce($12, weight_trending),
      weight_standard = coalesce($13, weight_standard),
      weight_jobs = coalesce($14, weight_jobs),
      weight_entertainment = coalesce($15, weight_entertainment),
      weight_marketplace = coalesce($16, weight_marketplace),
      min_free_pct = coalesce($17, min_free_pct),
      max_paid_pct = coalesce($18, max_paid_pct),
      frequency_cap_per_user = coalesce($19, frequency_cap_per_user),
      rotation_interval_sec = coalesce($20, rotation_interval_sec),
      updated_at = now()
     where id = 1`,
    [
      data.autoEnabled == null ? null : !!data.autoEnabled,
      data.fairRotation == null ? null : !!data.fairRotation,
      data.weightedRr == null ? null : !!data.weightedRr,
      data.priorityRanking == null ? null : !!data.priorityRanking,
      data.exposureBalancing == null ? null : !!data.exposureBalancing,
      data.contentRotation == null ? null : !!data.contentRotation,
      data.campaignScheduling == null ? null : !!data.campaignScheduling,
      data.autoExpiry == null ? null : !!data.autoExpiry,
      w.sponsored == null ? null : num(w.sponsored),
      w.premium == null ? null : num(w.premium),
      w.boosted == null ? null : num(w.boosted),
      w.trending == null ? null : num(w.trending),
      w.standard == null ? null : num(w.standard),
      w.jobs == null ? null : num(w.jobs),
      w.entertainment == null ? null : num(w.entertainment),
      w.marketplace == null ? null : num(w.marketplace),
      data.minFreePct == null ? null : num(data.minFreePct),
      data.maxPaidPct == null ? null : num(data.maxPaidPct),
      data.frequencyCapPerUser == null ? null : num(data.frequencyCapPerUser),
      data.rotationIntervalSec == null ? null : num(data.rotationIntervalSec),
    ],
  );
  return { ok: true };
}

function scoreCandidate(
  row: any,
  settings: DistributionSettings,
  groupWeight: number,
): number {
  let score = 0;
  if (settings.priorityRanking) {
    // lower priority number = higher importance (P0..P5)
    score += (6 - Math.min(5, Math.max(0, num(row.priority)))) * 100;
  }
  if (settings.weightedRr) score += groupWeight * 20;
  if (settings.fairRotation || settings.exposureBalancing) {
    // Prefer underexposed: fewer impressions → higher score
    score += Math.max(0, 500 - num(row.impressions));
    const last = row.last_shown_at ? new Date(row.last_shown_at).getTime() : 0;
    const ageMin = last ? (Date.now() - last) / 60000 : 9999;
    score += Math.min(200, ageMin);
  }
  // slight randomness to avoid sticky ties
  score += Math.random() * 5;
  return score;
}

/**
 * Resolve items for a placement using WRR + priority + fair exposure.
 */
export async function resolvePlacementFeed(placementKey: string, limit?: number) {
  await ensureDistributionSchema();
  const settings = await getDistributionSettings();
  const placeRows = await q(`select * from distribution_placements where key = $1 and active = true limit 1`, [
    text(placementKey),
  ]);
  const place = placeRows[0];
  const capacity = Math.min(Math.max(num(limit) || num(place?.capacity) || 3, 1), 12);
  const groups = text(place?.eligible_groups || "sponsored,premium,boosted,trending,standard")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);

  if (settings.autoExpiry) {
    await q(
      `update distribution_ads set status = 'expired'
       where status = 'active' and ends_at is not null and ends_at < now()`,
    ).catch(() => null);
  }

  // Load eligible ads + content items for placement
  const ads = await q(
    `select id, title, description, advertiser, image_url, destination_url, cta, category,
            content_group, priority, impressions, clicks, status, placements,
            starts_at, ends_at, null::timestamptz as last_shown_at, 'ad' as source_type
     from distribution_ads
     where status = 'active'
       and (starts_at is null or starts_at <= now())
       and (ends_at is null or ends_at > now())
       and placements ilike $1
     limit 80`,
    [`%${text(placementKey)}%`],
  ).catch(() => []);

  const items = await q(
    `select id, title, summary as description, '' as advertiser, image_url, href as destination_url,
            'Open' as cta, source_type as category, content_group, priority, impressions, clicks,
            status, placements, last_shown_at, source_type
     from distribution_items
     where status = 'active' and placements ilike $1
     limit 80`,
    [`%${text(placementKey)}%`],
  ).catch(() => []);

  type Cand = any;
  const pool: Cand[] = [...ads.map((a) => ({ ...a, kind: "ad" })), ...items.map((i) => ({ ...i, kind: "item" }))];

  // Filter by eligible groups
  let eligible = pool.filter((c) => groups.includes(text(c.content_group) || "standard"));
  if (!eligible.length) eligible = pool;

  if (!settings.autoEnabled) {
    // Manual mode: return by priority then freshness, no WRR
    eligible.sort((a, b) => num(a.priority) - num(b.priority) || num(b.impressions) - num(a.impressions));
    return {
      settings,
      placement: text(placementKey),
      items: eligible.slice(0, capacity).map(mapPublicCard),
    };
  }

  // Weighted buckets
  const byGroup = new Map<string, Cand[]>();
  for (const c of eligible) {
    const g = text(c.content_group) || "standard";
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g)!.push(c);
  }
  for (const [, arr] of byGroup) {
    arr.sort((a, b) => scoreCandidate(b, settings, settings.weights[text(a.content_group)] || 1) - scoreCandidate(a, settings, settings.weights[text(a.content_group)] || 1));
  }

  // Build weighted sequence of group picks
  const sequence: string[] = [];
  if (settings.weightedRr) {
    for (const g of groups) {
      const w = Math.max(0, settings.weights[g] || 0);
      for (let i = 0; i < w; i++) sequence.push(g);
    }
  } else {
    sequence.push(...groups);
  }
  if (!sequence.length) sequence.push("standard");

  const picked: Cand[] = [];
  const used = new Set<string>();
  const pointers = new Map<string, number>();
  let paid = 0;
  let free = 0;
  let seqIdx = 0;
  let guard = 0;

  while (picked.length < capacity && guard < capacity * 20) {
    guard++;
    const g = sequence[seqIdx % sequence.length];
    seqIdx++;
    const arr = byGroup.get(g) || [];
    let ptr = pointers.get(g) || 0;
    let chosen: Cand | null = null;
    for (let i = 0; i < arr.length; i++) {
      const c = arr[(ptr + i) % arr.length];
      if (!c || used.has(text(c.id))) continue;
      const isPaid = ["sponsored", "premium", "boosted"].includes(text(c.content_group));
      if (isPaid && settings.maxPaidPct > 0) {
        const paidPct = ((paid + 1) / capacity) * 100;
        if (paidPct > settings.maxPaidPct && free + paid + 1 < capacity) continue;
      }
      if (!isPaid && settings.minFreePct > 0 && picked.length + 1 === capacity) {
        const freePct = (free / capacity) * 100;
        if (freePct < settings.minFreePct && (byGroup.get("standard") || []).some((x) => !used.has(text(x.id)))) {
          // try force a free item next loop
          continue;
        }
      }
      chosen = c;
      pointers.set(g, (ptr + i + 1) % Math.max(arr.length, 1));
      break;
    }
    if (!chosen) continue;
    used.add(text(chosen.id));
    picked.push(chosen);
    if (["sponsored", "premium", "boosted"].includes(text(chosen.content_group))) paid++;
    else free++;
  }

  // Fill remainder from any underexposed eligible
  if (picked.length < capacity) {
    const rest = eligible
      .filter((c) => !used.has(text(c.id)))
      .sort((a, b) => num(a.impressions) - num(b.impressions));
    for (const c of rest) {
      if (picked.length >= capacity) break;
      picked.push(c);
    }
  }

  return {
    settings: {
      autoEnabled: settings.autoEnabled,
      minFreePct: settings.minFreePct,
      maxPaidPct: settings.maxPaidPct,
    },
    placement: text(placementKey),
    items: picked.map(mapPublicCard),
  };
}

function mapPublicCard(r: any) {
  const group = text(r.content_group) || "standard";
  const isAd = text(r.kind) === "ad" || group === "sponsored" || text(r.source_type) === "ad";
  return {
    id: text(r.id),
    kind: isAd ? "ad" : "content",
    title: text(r.title),
    description: text(r.description),
    advertiser: text(r.advertiser),
    imageUrl: text(r.image_url),
    href: text(r.destination_url) || text(r.href) || "#",
    cta: text(r.cta) || (isAd ? "Learn more" : "Open"),
    contentGroup: group,
    priority: num(r.priority),
    sponsoredLabel: isAd || group === "sponsored" ? "Sponsored" : group === "premium" ? "Featured" : "",
  };
}

export async function trackDistributionEvent(data: {
  adId?: string;
  itemId?: string;
  placement: string;
  eventType: "impression" | "click";
  viewerKey?: string;
}) {
  await ensureDistributionSchema();
  const viewer = text(data.viewerKey).slice(0, 80) || "anon";
  const adId = text(data.adId);
  const itemId = text(data.itemId);
  const eventType = data.eventType === "click" ? "click" : "impression";

  // Dedupe impressions: same viewer + same creative within 30 minutes
  if (eventType === "impression") {
    const recent = await q(
      `select 1 from distribution_events
       where event_type = 'impression'
         and viewer_key = $1
         and ad_id = $2 and item_id = $3
         and created_at > now() - interval '30 minutes'
       limit 1`,
      [viewer, adId, itemId],
    ).catch(() => []);
    if (recent[0]) return { ok: true, deduped: true };
  }

  await q(
    `insert into distribution_events (id, item_id, ad_id, placement, event_type, viewer_key)
     values ($1,$2,$3,$4,$5,$6)`,
    [id(), itemId, adId, text(data.placement).slice(0, 60), eventType, viewer],
  );

  if (adId) {
    if (eventType === "impression") {
      await q(`update distribution_ads set impressions = impressions + 1, updated_at = now() where id = $1`, [adId]);
    } else {
      await q(`update distribution_ads set clicks = clicks + 1, updated_at = now() where id = $1`, [adId]);
    }
  }
  if (itemId) {
    if (eventType === "impression") {
      await q(
        `update distribution_items set impressions = impressions + 1, last_shown_at = now() where id = $1`,
        [itemId],
      );
    } else {
      await q(`update distribution_items set clicks = clicks + 1 where id = $1`, [itemId]);
    }
  }
  return { ok: true, deduped: false };
}

export async function adminUpsertDistributionAd(data: any, context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureDistributionSchema();
  const adId = text(data.id) || id();
  await q(
    `insert into distribution_ads (
      id, title, description, advertiser, image_url, destination_url, cta, category,
      placements, priority, content_group, status, starts_at, ends_at,
      budget_cents, impression_target, click_target, updated_at
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,now())
    on conflict (id) do update set
      title = excluded.title,
      description = excluded.description,
      advertiser = excluded.advertiser,
      image_url = excluded.image_url,
      destination_url = excluded.destination_url,
      cta = excluded.cta,
      category = excluded.category,
      placements = excluded.placements,
      priority = excluded.priority,
      content_group = excluded.content_group,
      status = excluded.status,
      starts_at = excluded.starts_at,
      ends_at = excluded.ends_at,
      budget_cents = excluded.budget_cents,
      impression_target = excluded.impression_target,
      click_target = excluded.click_target,
      updated_at = now()`,
    [
      adId,
      text(data.title).slice(0, 160),
      text(data.description).slice(0, 500),
      text(data.advertiser).slice(0, 120),
      text(data.imageUrl).slice(0, 800),
      text(data.destinationUrl).slice(0, 800),
      text(data.cta || "Learn more").slice(0, 40),
      text(data.category || "general").slice(0, 60),
      text(data.placements || "home_sponsored").slice(0, 300),
      Math.min(5, Math.max(0, num(data.priority) || 1)),
      text(data.contentGroup || "sponsored"),
      text(data.status || "draft"),
      data.startsAt || null,
      data.endsAt || null,
      num(data.budgetCents),
      num(data.impressionTarget),
      num(data.clickTarget),
    ],
  );
  return { id: adId };
}

export async function adminListDistributionAds(context: any) {
  const userId = requireUser(context);
  await requireStaff(userId);
  await ensureDistributionSchema();
  const rows = await q(`select * from distribution_ads order by updated_at desc limit 100`).catch(() => []);
  return rows.map((r: any) => ({
    id: text(r.id),
    title: text(r.title),
    description: text(r.description),
    advertiser: text(r.advertiser),
    imageUrl: text(r.image_url),
    destinationUrl: text(r.destination_url),
    cta: text(r.cta),
    category: text(r.category),
    placements: text(r.placements),
    priority: num(r.priority),
    contentGroup: text(r.content_group),
    status: text(r.status),
    startsAt: text(r.starts_at),
    endsAt: text(r.ends_at),
    impressions: num(r.impressions),
    clicks: num(r.clicks),
    ctr: num(r.impressions) > 0 ? num(r.clicks) / num(r.impressions) : 0,
    impressionTarget: num(r.impression_target),
  }));
}

export async function registerDistributionItem(data: {
  sourceType: string;
  sourceId: string;
  title: string;
  summary?: string;
  imageUrl?: string;
  href: string;
  contentGroup?: string;
  priority?: number;
  placements?: string;
}) {
  await ensureDistributionSchema();
  const iid = id();
  await q(
    `insert into distribution_items (
      id, source_type, source_id, title, summary, image_url, href, content_group, priority, placements, status
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'active')
    on conflict (source_type, source_id) do update set
      title = excluded.title,
      summary = excluded.summary,
      image_url = excluded.image_url,
      href = excluded.href,
      content_group = excluded.content_group,
      priority = excluded.priority,
      placements = excluded.placements,
      status = 'active'`,
    [
      iid,
      text(data.sourceType).slice(0, 40),
      text(data.sourceId).slice(0, 80),
      text(data.title).slice(0, 200),
      text(data.summary).slice(0, 400),
      text(data.imageUrl).slice(0, 800),
      text(data.href).slice(0, 800),
      text(data.contentGroup || "standard"),
      Math.min(5, Math.max(0, num(data.priority) || 5)),
      text(data.placements || "home_rail").slice(0, 300),
    ],
  );
  return { ok: true };
}

export async function listPlacements() {
  await ensureDistributionSchema();
  const rows = await q(`select * from distribution_placements where active = true order by label`).catch(() => []);
  return rows.map((r: any) => ({
    id: text(r.id),
    key: text(r.key),
    label: text(r.label),
    capacity: num(r.capacity),
    eligibleGroups: text(r.eligible_groups),
  }));
}
