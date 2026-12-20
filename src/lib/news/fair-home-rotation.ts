/**
 * Fair home-page rotation
 * -----------------------
 * Goal: many services & content kinds (editorial, premium, sponsored, ads,
 * polls, jobs, hope, heartbridge, reporters, classifieds, courses, …)
 * cannot all fit above the fold at once — but over time / refreshes /
 * scroll windows, every lane must get visible slots.
 *
 * Formula (weighted interleaved round-robin + time bucket):
 *  1. Split inventory into named "lanes".
 *  2. Each lane has a weight (relative share of slots).
 *  3. Walk lanes in weight-proportional order, taking 1 unused item each turn.
 *  4. Rotate the starting lane by a time bucket so successive page loads
 *     surface different heads of each queue (everyone eventually appears).
 *  5. Never place two ads back-to-back; never starve a lane that still has items.
 */

export type FairLaneId =
  | "editorial"
  | "premium"
  | "sponsored"
  | "promoted"
  | "service"
  | "reporter"
  | "hope"
  | "heartbridge"
  | "job"
  | "classified"
  | "course"
  | "event"
  | "directory"
  | "poll"
  | "ad"
  | "open_feed"
  | "savings"
  | "entertainment"
  | "meme"
  | "community"
  | "discover";

export type FairItem<T = unknown> = {
  lane: FairLaneId;
  id: string;
  payload: T;
  /** Higher = prefer earlier within the same lane (optional) */
  score?: number;
};

export type LaneWeight = { lane: FairLaneId; weight: number };

/** Default shares — editorial still leads; paid & services always get room */
export const DEFAULT_LANE_WEIGHTS: LaneWeight[] = [
  { lane: "editorial", weight: 5 },
  { lane: "premium", weight: 2 },
  { lane: "sponsored", weight: 2 },
  { lane: "promoted", weight: 2 },
  { lane: "job", weight: 3 },
  { lane: "entertainment", weight: 3 },
  { lane: "meme", weight: 2 },
  { lane: "community", weight: 1 },
  { lane: "discover", weight: 2 },
  { lane: "service", weight: 1 },
  { lane: "reporter", weight: 1 },
  { lane: "hope", weight: 1 },
  { lane: "heartbridge", weight: 1 },
  { lane: "classified", weight: 1 },
  { lane: "course", weight: 1 },
  { lane: "event", weight: 1 },
  { lane: "directory", weight: 1 },
  { lane: "poll", weight: 1 },
  { lane: "ad", weight: 2 },
  { lane: "open_feed", weight: 1 },
  { lane: "savings", weight: 1 },
];

/** Minutes per rotation bucket — change seed every bucket so content cycles */
export const ROTATION_BUCKET_MINUTES = 12;

export function rotationSeed(now = Date.now()): number {
  const bucket = Math.floor(now / (ROTATION_BUCKET_MINUTES * 60_000));
  // Mix bits for a stable pseudo-random offset per bucket
  let x = bucket * 2654435761;
  x = ((x >>> 16) ^ x) * 0x45d9f3b;
  x = ((x >>> 16) ^ x) * 0x45d9f3b;
  x = (x >>> 16) ^ x;
  return Math.abs(x);
}

/**
 * Weighted interleaved fair queue.
 * Returns up to `limit` items; every non-empty lane appears at least once
 * before any lane is repeated beyond its weight (when inventory allows).
 */
export function fairInterleave<T>(
  items: FairItem<T>[],
  options?: {
    limit?: number;
    weights?: LaneWeight[];
    seed?: number;
    /** Min gap between ad lane items (default 3 non-ad items) */
    minNonAdBetweenAds?: number;
  },
): FairItem<T>[] {
  const limit = Math.max(1, options?.limit ?? 40);
  const weights = options?.weights ?? DEFAULT_LANE_WEIGHTS;
  const seed = options?.seed ?? rotationSeed();
  const minNonAd = Math.max(1, options?.minNonAdBetweenAds ?? 3);

  // Group by lane, sort by score desc
  const queues = new Map<FairLaneId, FairItem<T>[]>();
  for (const it of items) {
    const list = queues.get(it.lane) || [];
    list.push(it);
    queues.set(it.lane, list);
  }
  for (const [, list] of queues) {
    list.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  }

  // Build repeating schedule of lanes proportional to weight, rotated by seed
  const present = weights.filter((w) => (queues.get(w.lane) || []).length > 0);
  if (!present.length) return [];

  const schedule: FairLaneId[] = [];
  for (const w of present) {
    const times = Math.max(1, Math.round(w.weight));
    for (let i = 0; i < times; i++) schedule.push(w.lane);
  }
  const rot = seed % schedule.length;
  const rotated = schedule.slice(rot).concat(schedule.slice(0, rot));

  const cursors = new Map<FairLaneId, number>();
  for (const w of present) cursors.set(w.lane, 0);

  const out: FairItem<T>[] = [];
  const usedIds = new Set<string>();
  let nonAdSinceAd = minNonAd; // allow first ad after min gap from "start"
  let guard = 0;

  while (out.length < limit && guard < limit * 20) {
    guard += 1;
    let progressed = false;
    for (const lane of rotated) {
      if (out.length >= limit) break;
      const q = queues.get(lane) || [];
      let c = cursors.get(lane) || 0;
      // skip already used
      while (c < q.length && usedIds.has(q[c].id)) c += 1;
      cursors.set(lane, c);
      if (c >= q.length) continue;

      if (lane === "ad" && nonAdSinceAd < minNonAd) continue;

      const pick = q[c];
      cursors.set(lane, c + 1);
      usedIds.add(pick.id);
      out.push(pick);
      progressed = true;
      if (lane === "ad") nonAdSinceAd = 0;
      else nonAdSinceAd += 1;
    }
    if (!progressed) break;
  }

  // Second pass: if any lane still has leftovers and we have room, append fairly
  if (out.length < limit) {
    for (const w of present) {
      const q = queues.get(w.lane) || [];
      for (const it of q) {
        if (out.length >= limit) break;
        if (usedIds.has(it.id)) continue;
        if (it.lane === "ad" && nonAdSinceAd < minNonAd) continue;
        usedIds.add(it.id);
        out.push(it);
        if (it.lane === "ad") nonAdSinceAd = 0;
        else nonAdSinceAd += 1;
      }
    }
  }

  return out;
}

/** Rotate an array so index `seed % length` is first (for service chips, widget order). */
export function rotateArray<T>(arr: T[], seed: number): T[] {
  if (!arr.length) return arr;
  const i = ((seed % arr.length) + arr.length) % arr.length;
  return arr.slice(i).concat(arr.slice(0, i));
}

/** Take a window of `size` items from a rotated list (sliding spotlight). */
export function spotlightWindow<T>(arr: T[], seed: number, size: number): T[] {
  if (!arr.length || size <= 0) return [];
  const rotated = rotateArray(arr, seed);
  if (rotated.length <= size) return rotated;
  return rotated.slice(0, size);
}

/** All services / product surfaces that should cycle on the home discovery rail */
export const HOME_SERVICES: { href: string; label: string; lane: FairLaneId }[] = [
  { href: "/polls", label: "Elections & Polls", lane: "poll" },
  { href: "/reporters", label: "Community Reporters", lane: "reporter" },
  { href: "/jobs", label: "CareerBridge", lane: "job" },
  { href: "/classifieds", label: "SokoHub", lane: "classified" },
  { href: "/heartbridge/home", label: "HeartBridge", lane: "heartbridge" },
  { href: "/hope", label: "Hope Stories", lane: "hope" },
  { href: "/directory", label: "BizConnect", lane: "directory" },
  { href: "/courses", label: "StudyHub", lane: "course" },
  { href: "/events", label: "EventsHub", lane: "event" },
  { href: "/services/cv-builder", label: "CV builder", lane: "service" },
  { href: "/tools", label: "Kenya Tools", lane: "service" },
  { href: "/rooms/football", label: "Football", lane: "service" },
  { href: "/rooms/chat", label: "Community chat", lane: "service" },
  { href: "/open-feed", label: "Open Feed", lane: "service" },
  { href: "/promote", label: "Promote", lane: "promoted" },
  { href: "/advertise", label: "Advertise", lane: "sponsored" },
  { href: "/premium", label: "Premium", lane: "premium" },
  { href: "/newsletter", label: "Newsletter", lane: "service" },
  { href: "/predictions", label: "Predictions", lane: "service" },
  { href: "/quiz", label: "Quiz", lane: "service" },
];

export type WidgetBlockId =
  | "elections"
  | "predictions"
  | "habit"
  | "employer"
  | "revenue"
  | "poll"
  | "promoted"
  | "team"
  | "community_network";

/** Widget blocks rotate order each bucket so none is permanently buried */
export const HOME_WIDGET_ORDER: WidgetBlockId[] = [
  "promoted",
  "team",
  "elections",
  "predictions",
  "habit",
  "employer",
  "revenue",
  "poll",
];

export function homeServicesForRail(
  adminRows?: { href: string; label: string; lane?: string; active?: boolean }[] | null,
): { href: string; label: string; lane: FairLaneId }[] {
  if (adminRows && adminRows.length) {
    return adminRows
      .filter((r) => r.active !== false)
      .map((r) => ({
        href: r.href,
        label: r.label,
        lane: ((r.lane as FairLaneId) || "service"),
      }));
  }
  return HOME_SERVICES;
}

export function roundRobinServices(
  services: { href: string; label: string; lane: FairLaneId }[],
  seed = rotationSeed(),
  size = 12,
) {
  return spotlightWindow(services, seed, size);
}
