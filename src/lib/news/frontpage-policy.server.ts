/**
 * Admin-managed front-page round-robin + per-page monetization.
 * Lanes: editorial posts, premium, sponsored, ads, services, jobs, hope, etc.
 */
import { getSql } from "@/lib/db";
import type { FairLaneId, LaneWeight } from "@/lib/news/fair-home-rotation";
import { DEFAULT_LANE_WEIGHTS } from "@/lib/news/fair-home-rotation";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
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

export type HomeRotationSettings = {
  bucketMinutes: number;
  maxFeedItems: number;
  maxServiceChips: number;
  neverTwoAdsAdjacent: boolean;
  includePosts: boolean;
  includeAds: boolean;
  includeSponsored: boolean;
  includePremium: boolean;
  includeServices: boolean;
};

export async function getHomeRotationSettings(): Promise<HomeRotationSettings> {
  try {
    const rows = await q(`select * from home_rotation_settings where id = 1`);
    const r = rows[0];
    if (!r) throw new Error("missing");
    return {
      bucketMinutes: num(r.bucket_minutes) || 12,
      maxFeedItems: num(r.max_feed_items) || 40,
      maxServiceChips: num(r.max_service_chips) || 12,
      neverTwoAdsAdjacent: r.never_two_ads_adjacent !== false,
      includePosts: r.include_posts !== false,
      includeAds: r.include_ads !== false,
      includeSponsored: r.include_sponsored !== false,
      includePremium: r.include_premium !== false,
      includeServices: r.include_services !== false,
    };
  } catch {
    return {
      bucketMinutes: 12,
      maxFeedItems: 40,
      maxServiceChips: 12,
      neverTwoAdsAdjacent: true,
      includePosts: true,
      includeAds: true,
      includeSponsored: true,
      includePremium: true,
      includeServices: true,
    };
  }
}

export async function getAdminLaneWeights(): Promise<LaneWeight[]> {
  try {
    const rows = await q(
      `select lane, weight, active from home_lane_weights where active = true and weight > 0 order by weight desc`,
    );
    if (!rows.length) return DEFAULT_LANE_WEIGHTS;
    return rows.map((r) => ({
      lane: text(r.lane) as FairLaneId,
      weight: Math.max(0, num(r.weight)),
    }));
  } catch {
    return DEFAULT_LANE_WEIGHTS;
  }
}

export async function listHomeServiceRail(): Promise<
  { id: string; label: string; href: string; lane: string; weight: number; active: boolean }[]
> {
  try {
    const rows = await q(
      `select id, label, href, lane, weight, active from home_service_rail where active = true order by sort_order, label`,
    );
    return rows.map((r) => ({
      id: text(r.id),
      label: text(r.label),
      href: text(r.href),
      lane: text(r.lane) || "service",
      weight: num(r.weight) || 1,
      active: true,
    }));
  } catch {
    return [];
  }
}

/** Resolve whether ads are enabled for a page surface */
export async function resolvePageAdsEnabled(pageKey: string): Promise<boolean> {
  const key = text(pageKey).slice(0, 80) || "home";
  try {
    const rows = await q(`select ads_enabled from page_ad_policy where page_key = $1`, [key]);
    if (rows[0]) return flag(rows[0].ads_enabled);
  } catch {
    /* table may not exist yet */
  }
  // Global kill-switch
  try {
    const rows = await q(`select ads_enabled from site_settings where id = 1`);
    if (rows[0] && rows[0].ads_enabled != null) return flag(rows[0].ads_enabled);
  } catch {
    /* */
  }
  return true;
}

export async function adminListPageAdPolicies() {
  try {
    return await q(`select page_key, ads_enabled, label, updated_at from page_ad_policy order by page_key`);
  } catch {
    return [];
  }
}

export async function adminSetPageAdPolicy(pageKey: string, adsEnabled: boolean, label?: string) {
  const key = text(pageKey).slice(0, 80);
  await q(
    `insert into page_ad_policy (page_key, ads_enabled, label, updated_at)
     values ($1,$2,$3,now())
     on conflict (page_key) do update set ads_enabled = excluded.ads_enabled,
       label = coalesce(nullif(excluded.label,''), page_ad_policy.label),
       updated_at = now()`,
    [key, adsEnabled, text(label)],
  );
  return { ok: true };
}

export async function adminSetLaneWeight(lane: string, weight: number, active = true) {
  await q(
    `insert into home_lane_weights (lane, weight, active, updated_at)
     values ($1,$2,$3,now())
     on conflict (lane) do update set weight = excluded.weight, active = excluded.active, updated_at = now()`,
    [text(lane).slice(0, 40), Math.max(0, Math.min(100, Math.round(weight))), active],
  );
  return { ok: true };
}

export async function adminSaveRotationSettings(input: Partial<HomeRotationSettings>) {
  await q(
    `insert into home_rotation_settings (
       id, bucket_minutes, max_feed_items, max_service_chips, never_two_ads_adjacent,
       include_posts, include_ads, include_sponsored, include_premium, include_services, updated_at
     ) values (
       1, $1,$2,$3,$4,$5,$6,$7,$8,$9, now()
     )
     on conflict (id) do update set
       bucket_minutes = excluded.bucket_minutes,
       max_feed_items = excluded.max_feed_items,
       max_service_chips = excluded.max_service_chips,
       never_two_ads_adjacent = excluded.never_two_ads_adjacent,
       include_posts = excluded.include_posts,
       include_ads = excluded.include_ads,
       include_sponsored = excluded.include_sponsored,
       include_premium = excluded.include_premium,
       include_services = excluded.include_services,
       updated_at = now()`,
    [
      input.bucketMinutes ?? 12,
      input.maxFeedItems ?? 40,
      input.maxServiceChips ?? 12,
      input.neverTwoAdsAdjacent !== false,
      input.includePosts !== false,
      input.includeAds !== false,
      input.includeSponsored !== false,
      input.includePremium !== false,
      input.includeServices !== false,
    ],
  );
  return { ok: true };
}
