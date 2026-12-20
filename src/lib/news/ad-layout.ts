/**
 * Organized ad placement for feeds.
 * Rules:
 * - Ads never appear back-to-back (content must separate them).
 * - Partners share the page via rotation / slot index — one creative per slot (no stacked overlap).
 * - Spacing is regular and predictable for a clean front page.
 */

export type FeedKind = "story" | "ad";

export type FeedStoryItem<T> = { kind: "story"; story: T; index: number };
export type FeedAdItem = {
  kind: "ad";
  /** Position among ad slots on this page (0, 1, 2…) — used to pick partner without overlap */
  adSlotIndex: number;
  /** Optional label for layout debugging */
  position: "after-hero" | "in-feed" | "footer";
};

export type FeedItem<T> = FeedStoryItem<T> | FeedAdItem;

export type AdLayoutOptions = {
  /** Minimum number of stories between two ads (default 4). */
  minStoriesBetweenAds?: number;
  /** Insert first in-feed ad after this many stories from the top of the list (default 3). */
  firstAdAfterStories?: number;
  /** Maximum ad slots in the visible feed (default 6). */
  maxAds?: number;
  /** Place a single organized ad band after the hero (before list). */
  adAfterHero?: boolean;
};

const DEFAULTS = {
  minStoriesBetweenAds: 4,
  firstAdAfterStories: 3,
  maxAds: 6,
  adAfterHero: true,
};

/**
 * Interleave stories with ad markers so ads never follow each other.
 * Example with minStoriesBetweenAds=4, firstAdAfterStories=3:
 *   S S S | AD | S S S S | AD | S S S S | AD …
 */
export function buildFeedWithAds<T>(
  stories: T[],
  options: AdLayoutOptions = {},
): FeedItem<T>[] {
  const minGap = Math.max(2, options.minStoriesBetweenAds ?? DEFAULTS.minStoriesBetweenAds);
  const firstAfter = Math.max(1, options.firstAdAfterStories ?? DEFAULTS.firstAdAfterStories);
  const maxAds = Math.max(0, options.maxAds ?? DEFAULTS.maxAds);

  const out: FeedItem<T>[] = [];
  let storiesSinceAd = 0;
  let adCount = 0;
  let opened = false;

  for (let i = 0; i < stories.length; i++) {
    out.push({ kind: "story", story: stories[i], index: i });
    storiesSinceAd += 1;

    const readyForFirst = !opened && storiesSinceAd >= firstAfter;
    const readyForNext = opened && storiesSinceAd >= minGap;
    if (adCount < maxAds && (readyForFirst || readyForNext)) {
      out.push({
        kind: "ad",
        adSlotIndex: adCount,
        position: "in-feed",
      });
      adCount += 1;
      storiesSinceAd = 0;
      opened = true;
    }
  }

  return out;
}

/** True if placing an ad at the end of `items` would create consecutive ads. */
export function wouldStackAds(items: { kind: string }[]): boolean {
  if (!items.length) return false;
  return items[items.length - 1]?.kind === "ad";
}

/**
 * Pick partner index for a slot so adjacent slots prefer different networks.
 * slotIndex 0 → partner 0, slot 1 → partner 1, … wrapping the pool.
 */
export function partnerIndexForSlot(slotIndex: number, poolSize: number): number {
  if (poolSize <= 0) return 0;
  return ((slotIndex % poolSize) + poolSize) % poolSize;
}
