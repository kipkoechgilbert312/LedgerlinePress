/**
 * The homepage's story selection, shared by the page and the admin diagnostics, so
 * both always agree (fixes "By the numbers" being approximate).
 *
 * Steps (the same as the live page):
 *  1. The lead is the first story; the mosaic is the next four.
 *  2. The must-reads are chosen by the reader's ranking, avoiding the lead and mosaic.
 *  3. "By the numbers" takes the sitewide most-read order (views and engagement),
 *     avoiding everything above it, and shows four.
 * Pure: no React, no network.
 */
import { excludeHidden, pickForBlock, rankItems, type RankItem, type RankPrefs } from "./home-rank.ts";
import { freshFirst } from "./home-pools.ts";
import { detectLocation } from "./locations.ts";

export type SelStory = {
  id: string;
  title?: string | null;
  dek?: string | null;
  category?: string | null;
  publishedOn?: string | null;
  authorId?: string | null;
  featured?: boolean | null;
  views?: number | null;
  likes?: number | null;
  shares?: number | null;
  comments?: number | null;
};

/** The same engagement score the homepage has always used for "most read". */
export function scoreStory(s: SelStory): number {
  return (s.views || 0) + (s.likes || 0) * 3 + (s.shares || 0) * 5 + (s.comments || 0) * 4;
}

export function toRankItem(s: SelStory, readIds: ReadonlySet<string>): RankItem {
  return {
    id: s.id,
    category: s.category,
    publishedAt: s.publishedOn,
    quality: null,
    location: detectLocation(s.title, s.dek, s.category),
    featured: !!s.featured,
    authorId: s.authorId ?? null,
    read: readIds.has(s.id),
    engagement: scoreStory(s),
  };
}

export type PageCentre = { lead: SelStory | undefined; sideStack: SelStory[]; mustReads: SelStory[]; centre: Set<string> };

/** The lead, the mosaic and the must-reads, chosen the way the page chooses them. */
export function computeCentre(unique: readonly SelStory[], prefs: RankPrefs, readIds: ReadonlySet<string>, hiddenIds: readonly string[], now: number): PageCentre {
  const lead = unique[0];
  const sideStack = unique.slice(1, 5);
  const rankedVisible = excludeHidden(rankItems(unique.map((s) => toRankItem(s, readIds)), prefs, now), hiddenIds);
  const used = new Set<string>(unique.slice(0, 5).map((s) => s.id));
  const picks = pickForBlock(rankedVisible, { count: 6, used });
  const byId = new Map(unique.map((s) => [s.id, s] as const));
  const mustReads = picks.map((p) => byId.get(p.id)).filter((s): s is SelStory => !!s);
  const centre = new Set<string>([lead?.id, ...sideStack.map((s) => s.id), ...mustReads.map((s) => s.id)].filter((x): x is string => !!x));
  return { lead, sideStack, mustReads, centre };
}

/** "By the numbers": the sitewide most-read order, avoiding everything above it, shown as four. */
export function mostReadBand(unique: readonly SelStory[], centre: ReadonlySet<string>, limit = 4): SelStory[] {
  const byScore = [...unique].sort((a, b) => scoreStory(b) - scoreStory(a));
  return freshFirst(byScore, 8, 0, centre).slice(0, limit);
}
