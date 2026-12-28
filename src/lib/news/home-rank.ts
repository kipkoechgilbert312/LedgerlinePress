/**
 * Rules-based ranking for the personalised homepage (strategy sections 8 and 10).
 *
 * Pure functions only: no database, no network, no React. The same code runs on
 * the server and in tests. Editorial overrides (breaking news) sit outside the
 * weighted score, so an engagement signal can never bury public-interest news.
 */

export const FEED_BALANCES = ["balanced", "latest", "interests"] as const;
export type FeedBalance = (typeof FEED_BALANCES)[number];

export type RankItem = {
  id: string;
  category?: string | null;
  franchise?: string | null;
  /** ISO string or epoch milliseconds. */
  publishedAt?: string | number | null;
  /** Optional editorial quality 0..1; defaults to 0.5. */
  quality?: number | null;
  /** Location key (for example a county or town slug) the story is about. */
  location?: string | null;
  /** Editorial breaking flag: always ranks above the weighted score. */
  breaking?: boolean;
  /** Editor's selection (featured by the desk). Used for the reason label only. */
  featured?: boolean;
  /** Author id: used for the per-author diversity cap. */
  authorId?: string | null;
  /** Already read by this reader (their own reading history). Reduces, never removes. */
  read?: boolean;
  /** Raw engagement (views, shares, likes, comments) for the popularity tie-break. */
  engagement?: number | null;
};

export type RankPrefs = {
  /** Explicit follows (categories/topics). */
  topics: string[];
  /** Explicit franchise follows (slugs). */
  franchises: string[];
  /** Categories read recently (reading history). */
  activity: string[];
  /** Locations the reader chose. Empty when no location was supplied. */
  locations: string[];
  feedBalance: FeedBalance;
  /** Stories the reader chose "Not interested" in. Breaking news is never removed by this. */
  hiddenItems?: string[];
  /** Topics marked "More like this": count as an explicit interest. */
  moreLike?: string[];
  /** Topics marked "Less like this": lowered, and dropped when nothing else is available. */
  lessLike?: string[];
  /** Topics the reader muted: never shown in personal blocks. */
  mutedTopics?: string[];
};

export const EMPTY_RANK_PREFS: RankPrefs = {
  topics: [],
  franchises: [],
  activity: [],
  locations: [],
  feedBalance: "balanced",
  hiddenItems: [],
  moreLike: [],
  lessLike: [],
  mutedTopics: [],
};

/** Penalty for a topic marked "less like this". Large enough to matter, small enough to be reversible. */
export const LESS_LIKE_PENALTY = 25;
/** Small reduction for stories already read, so unread stories lead without hiding read ones. */
export const READ_PENALTY = 10;

/**
 * Popularity in 0..1 from raw engagement, on a log scale so one viral story cannot
 * flatten everything else. Unknown engagement scores 0.5 (neutral).
 */
export function popularityScore(engagement: number | null | undefined): number {
  if (typeof engagement !== "number" || !Number.isFinite(engagement) || engagement < 0) return 0.5;
  return Math.min(1, Math.log10(1 + engagement) / 4);
}

/** Weights from the strategy's starting score (30/20/15/15/10/10). */
export const WEIGHTS = {
  balanced: { interest: 30, activity: 20, location: 15, freshness: 15, quality: 10, discovery: 10 },
  latest: { interest: 15, activity: 10, location: 10, freshness: 40, quality: 15, discovery: 10 },
  interests: { interest: 45, activity: 25, location: 15, freshness: 5, quality: 5, discovery: 5 },
} as const;

const HALF_LIFE_HOURS = 48;

export type Ranked<T extends RankItem> = { item: T; score: number; breaking: boolean };

function toMillis(v: RankItem["publishedAt"], now: number): number | null {
  if (v == null || v === "") return null;
  const ms = typeof v === "number" ? v : Date.parse(v);
  return Number.isFinite(ms) ? Math.min(ms, now) : null;
}

/** Freshness in 0..1: halves every 48 hours. Unknown dates score 0.25. */
export function freshnessScore(publishedAt: RankItem["publishedAt"], now = Date.now()): number {
  const ms = toMillis(publishedAt, now);
  if (ms == null) return 0.25;
  const hours = Math.max(0, (now - ms) / 3_600_000);
  return Math.pow(0.5, hours / HALF_LIFE_HOURS);
}

/** Weighted relevance score in 0..100 for one item. */
export function scoreItem(item: RankItem, prefs: RankPrefs, now = Date.now()): number {
  const w = WEIGHTS[prefs.feedBalance] ?? WEIGHTS.balanced;
  const followed = !!item.category && prefs.topics.includes(item.category);
  const franchiseFollowed = !!item.franchise && prefs.franchises.includes(item.franchise);
  const moreLiked = !!item.category && (prefs.moreLike ?? []).includes(item.category);
  const interest = followed || franchiseFollowed || moreLiked ? 1 : 0;
  const lessLiked = !!item.category && (prefs.lessLike ?? []).includes(item.category);
  const activity = !!item.category && prefs.activity.includes(item.category) ? 1 : 0;
  const location = !!item.location && prefs.locations.includes(item.location) ? 1 : 0;
  const freshness = freshnessScore(item.publishedAt, now);
  const quality = typeof item.quality === "number" ? Math.min(1, Math.max(0, item.quality)) : popularityScore(item.engagement);
  // Discovery value: a topic the reader does not follow yet earns the full share.
  const discovery = interest ? 0 : 1;
  const total =
    w.interest * interest +
    w.activity * activity +
    w.location * location +
    w.freshness * freshness +
    w.quality * quality +
    w.discovery * discovery -
    (lessLiked ? LESS_LIKE_PENALTY : 0) -
    (item.read ? READ_PENALTY : 0);
  return Math.round(Math.max(0, total) * 100) / 100;
}

/** Sorts items: breaking first, then by score (newest wins a tie). Input is not mutated. */
export function rankItems<T extends RankItem>(items: readonly T[], prefs: RankPrefs, now = Date.now()): Ranked<T>[] {
  const seen = new Set<string>();
  const muted = new Set(prefs.mutedTopics ?? []);
  const ranked: Ranked<T>[] = [];
  for (const item of items) {
    if (!item || !item.id || seen.has(item.id)) continue;
    // Muted topics never reach a personal block. Breaking news is never muted.
    if (!item.breaking && item.category && muted.has(item.category)) continue;
    seen.add(item.id);
    ranked.push({ item, score: scoreItem(item, prefs, now), breaking: !!item.breaking });
  }
  ranked.sort((a, b) => {
    if (a.breaking !== b.breaking) return a.breaking ? -1 : 1;
    if (b.score !== a.score) return b.score - a.score;
    return (toMillis(b.item.publishedAt, now) ?? 0) - (toMillis(a.item.publishedAt, now) ?? 0);
  });
  return ranked;
}

export type PickOptions = {
  count: number;
  /** IDs already shown elsewhere on the page. They are never picked again. */
  used: Set<string>;
  /** Max items per category inside one block (diversity cap). */
  maxPerCategory?: number;
  /** Max items per franchise inside one block. */
  maxPerFranchise?: number;
  /** Max items per author inside one block. */
  maxPerAuthor?: number;
};

/**
 * Picks up to `count` items for one block. Respects the page-wide `used` set and
 * per-block caps. If the caps leave the block short, it relaxes the caps so a
 * rail never goes empty (strategy section 4: fall back, never blank).
 */
export function pickForBlock<T extends RankItem>(ranked: readonly Ranked<T>[], opts: PickOptions): T[] {
  const maxCat = opts.maxPerCategory ?? 2;
  const maxFr = opts.maxPerFranchise ?? 2;
  const maxAu = opts.maxPerAuthor ?? 2;
  const picked: T[] = [];
  const pickedIds = new Set<string>();
  const cat = new Map<string, number>();
  const fr = new Map<string, number>();
  const au = new Map<string, number>();

  const take = (capped: boolean) => {
    for (const r of ranked) {
      if (picked.length >= opts.count) return;
      const it = r.item;
      if (opts.used.has(it.id) || pickedIds.has(it.id)) continue;
      if (capped) {
        const c = it.category ?? "";
        const f = it.franchise ?? "";
        if (c && (cat.get(c) ?? 0) >= maxCat) continue;
        if (f && (fr.get(f) ?? 0) >= maxFr) continue;
        const a = it.authorId ?? "";
        if (a && (au.get(a) ?? 0) >= maxAu) continue;
      }
      picked.push(it);
      pickedIds.add(it.id);
      if (it.category) cat.set(it.category, (cat.get(it.category) ?? 0) + 1);
      if (it.franchise) fr.set(it.franchise, (fr.get(it.franchise) ?? 0) + 1);
      if (it.authorId) au.set(it.authorId, (au.get(it.authorId) ?? 0) + 1);
    }
  };
  take(true);
  take(false);
  for (const id of pickedIds) opts.used.add(id);
  return picked;
}

/**
 * A short, honest reason for a recommendation (strategy section 9). Returns null
 * when nothing in the reader's own data explains the item.
 */
export function reasonFor(item: RankItem, prefs: RankPrefs): string | null {
  if (item.breaking) return null;
  if (item.franchise && prefs.franchises.includes(item.franchise)) return "New from a franchise you follow";
  if (item.category && prefs.topics.includes(item.category)) return `Because you follow ${item.category}`;
  if (item.category && (prefs.moreLike ?? []).includes(item.category)) return `Because you asked for more ${item.category}`;
  if (item.category && prefs.activity.includes(item.category)) return `Because you read ${item.category}`;
  if (item.location && prefs.locations.includes(item.location)) return "Popular near your selected location";
  if (item.featured) return "Editor's selection";
  return null;
}

/** Drops items the reader hid. Breaking items always stay (editorial override). */
export function excludeHidden<T extends RankItem>(ranked: readonly Ranked<T>[], hidden: readonly string[] | undefined): Ranked<T>[] {
  if (!hidden || !hidden.length) return [...ranked];
  const set = new Set(hidden);
  return ranked.filter((r) => r.breaking || !set.has(r.item.id));
}
