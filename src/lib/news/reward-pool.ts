/**
 * Creator reward pool, bonuses and quality rules. Pure: no database, no framework.
 * Money is integer KES cents. Every run must reconcile exactly:
 *   pool = allocated + reserve, where reserve holds amounts not paid this run.
 * Nothing here hard-codes an amount, rate or threshold: every value is an input.
 */

export type PoolRules = {
  poolCents: number;
  creatorCapBps: number; // 0 = no cap; 1000 = no creator may take more than 10% of the pool
  minPayoutCents: number; // allocations below this stay in reserve
};

export type PoolResult = {
  allocations: Record<string, number>;
  allocatedCents: number;
  reserveCents: number;
  cappedUsers: string[];
  belowMinimum: Record<string, number>;
};

/** Splits the pool in proportion to eligible earnings, applies the creator cap, and redistributes excess. */
export function splitPool(rules: PoolRules, eligible: Record<string, number>): PoolResult {
  const pool = Math.max(0, Math.trunc(rules.poolCents) || 0);
  const cap = rules.creatorCapBps > 0 ? Math.floor((pool * Math.min(10000, rules.creatorCapBps)) / 10000) : pool;
  const min = Math.max(0, Math.trunc(rules.minPayoutCents) || 0);
  const users = Object.keys(eligible).filter((u) => (eligible[u] || 0) > 0);
  const alloc: Record<string, number> = {};
  const cappedUsers: string[] = [];
  users.forEach((u) => (alloc[u] = 0));

  let remaining = pool;
  let active = [...users];
  for (let guard = 0; guard < users.length + 2 && active.length && remaining > 0; guard++) {
    const sum = active.reduce((a, u) => a + eligible[u], 0);
    if (sum <= 0) break;
    const tentative: Record<string, number> = {};
    for (const u of active) tentative[u] = Math.floor((remaining * eligible[u]) / sum);
    const newlyCapped = active.filter((u) => alloc[u] + tentative[u] > cap);
    if (newlyCapped.length === 0) {
      for (const u of active) alloc[u] += tentative[u];
      remaining -= active.reduce((a, u) => a + tentative[u], 0);
      active = [];
      break;
    }
    for (const u of newlyCapped) {
      remaining -= cap - alloc[u];
      alloc[u] = cap;
      cappedUsers.push(u);
    }
    active = active.filter((u) => !newlyCapped.includes(u));
  }

  // Hand out the leftover cents one at a time, largest eligible first, never above the cap.
  const order = [...users].sort((a, b) => eligible[b] - eligible[a] || (a < b ? -1 : 1));
  let left = remaining;
  for (let i = 0; left > 0 && i < order.length * 2; i++) {
    const u = order[i % order.length];
    if (alloc[u] + 1 <= cap) {
      alloc[u] += 1;
      left -= 1;
    }
  }

  const belowMinimum: Record<string, number> = {};
  for (const u of users) {
    if (alloc[u] > 0 && alloc[u] < min) {
      belowMinimum[u] = alloc[u];
      alloc[u] = 0;
    }
  }
  const allocatedCents = Object.values(alloc).reduce((a, b) => a + b, 0);
  return {
    allocations: alloc,
    allocatedCents,
    reserveCents: pool - allocatedCents,
    cappedUsers,
    belowMinimum,
  };
}

export type ArticleMetrics = {
  articleId: string;
  userId: string;
  category: string;
  isRecipe: boolean;
  publishedAtMs: number;
  qualifiedReads: number;
  completionRate: number; // 0-100
  avgReadSeconds: number;
};

export type BonusRules = {
  performance: { enabled: boolean; minReads: number; minCompletionPct: number; minAvgSeconds: number; amountCents: number };
  trending: { enabled: boolean; topN: number; amountCents: number };
  evergreen: { enabled: boolean; minAgeDays: number; minReads: number; amountCents: number };
  recipe: { enabled: boolean; minReads: number; amountCents: number };
  creatorBonusCapCents: number; // 0 = no cap
};

export type Bonus = { articleId: string; userId: string; kind: "performance" | "trending" | "evergreen" | "recipe"; amountCents: number };

/** Bonuses earned from read data for the month. Each bonus rule is independent and switched by an admin. */
export function computeBonuses(articles: ArticleMetrics[], rules: BonusRules, nowMs: number): Bonus[] {
  const out: Bonus[] = [];
  const DAY = 86_400_000;
  const trendingIds = new Set(
    rules.trending.enabled
      ? [...articles]
          .filter((a) => a.qualifiedReads > 0)
          .sort((a, b) => b.qualifiedReads - a.qualifiedReads || (a.articleId < b.articleId ? -1 : 1))
          .slice(0, Math.max(0, rules.trending.topN))
          .map((a) => a.articleId)
      : [],
  );
  for (const a of articles) {
    const p = rules.performance;
    if (p.enabled && a.qualifiedReads >= p.minReads && a.completionRate >= p.minCompletionPct && a.avgReadSeconds >= p.minAvgSeconds && p.amountCents > 0) {
      out.push({ articleId: a.articleId, userId: a.userId, kind: "performance", amountCents: p.amountCents });
    }
    if (trendingIds.has(a.articleId) && rules.trending.amountCents > 0) {
      out.push({ articleId: a.articleId, userId: a.userId, kind: "trending", amountCents: rules.trending.amountCents });
    }
    const e = rules.evergreen;
    const ageDays = (nowMs - a.publishedAtMs) / DAY;
    if (e.enabled && ageDays >= e.minAgeDays && a.qualifiedReads >= e.minReads && e.amountCents > 0) {
      out.push({ articleId: a.articleId, userId: a.userId, kind: "evergreen", amountCents: e.amountCents });
    }
    if (rules.recipe.enabled && a.isRecipe && a.qualifiedReads >= rules.recipe.minReads && rules.recipe.amountCents > 0) {
      out.push({ articleId: a.articleId, userId: a.userId, kind: "recipe", amountCents: rules.recipe.amountCents });
    }
  }
  return capBonusesPerCreator(out, rules.creatorBonusCapCents);
}

/** Limits total bonuses per creator for the month. Excess is dropped from the end of each creator's list. */
export function capBonusesPerCreator(bonuses: Bonus[], capCents: number): Bonus[] {
  if (!(capCents > 0)) return bonuses;
  const used: Record<string, number> = {};
  const kept: Bonus[] = [];
  for (const b of bonuses) {
    const room = capCents - (used[b.userId] || 0);
    if (room <= 0) continue;
    const amt = Math.min(room, b.amountCents);
    used[b.userId] = (used[b.userId] || 0) + amt;
    kept.push({ ...b, amountCents: amt });
  }
  return kept;
}

/** Word shingles for originality checks. Lowercased, punctuation removed. */
export function shingles(text: string, size = 5): Set<string> {
  const words = String(text || "").toLowerCase().replace(/[^a-z0-9\s]+/g, " ").split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + size <= words.length; i++) out.add(words.slice(i, i + size).join(" "));
  return out;
}

/** Jaccard similarity between two texts, 0 (no overlap) to 1 (identical shingles). */
export function similarity(a: string, b: string): number {
  const A = shingles(a);
  const B = shingles(b);
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  for (const s of A) if (B.has(s)) inter++;
  return inter / (A.size + B.size - inter);
}

export type QualityInput = {
  completionRate: number; // 0-100
  avgReadSeconds: number;
  qualifiedReads: number;
  uniqueReaders: number;
  flaggedSessions: number;
  totalSessions: number;
  originality: number; // 0-1, 1 = fully original
};

/** Explainable 0-100 quality score. Weights are inputs so an admin can change them. */
export function qualityScore(
  m: QualityInput,
  w = { completion: 0.3, readTime: 0.25, uniqueReaders: 0.2, originality: 0.25 },
): { score: number; parts: Record<string, number> } {
  const completion = Math.min(1, Math.max(0, m.completionRate / 100));
  const readTime = Math.min(1, Math.max(0, m.avgReadSeconds / 180));
  const unique = m.qualifiedReads > 0 ? Math.min(1, m.uniqueReaders / m.qualifiedReads) : 0;
  const originality = Math.min(1, Math.max(0, m.originality));
  const raw = completion * w.completion + readTime * w.readTime + unique * w.uniqueReaders + originality * w.originality;
  const flagRatio = m.totalSessions > 0 ? m.flaggedSessions / m.totalSessions : 0;
  const penalty = Math.min(0.5, flagRatio);
  const score = Math.round(Math.max(0, raw - penalty) * 100);
  return { score, parts: { completion, readTime, unique, originality, flagPenalty: penalty } };
}
