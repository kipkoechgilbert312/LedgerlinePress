/**
 * Server: reward programme settings, monthly pool runs, approval and analytics.
 * Money moves only in approveRun, which is staff-only and idempotent per creator and month.
 */
import { randomBytes } from "node:crypto";
import { getSql, withTransaction } from "@/lib/db";
import { splitPool, computeBonuses, capBonusesPerCreator, qualityScore, similarity, type ArticleMetrics, type BonusRules } from "./reward-pool";
import { isWithinQualifyingWindow } from "./qualifying-window";

const STAFF = new Set(["admin", "super_admin", "editor"]);
const text = (v: unknown) => (v == null ? "" : String(v));
const int = (v: unknown) => Math.trunc(Number(v) || 0);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const hex = () => randomBytes(10).toString("hex");

export type RewardSettings = {
  poolBudgetCents: number;
  creatorCapBps: number;
  minPayoutCents: number;
  creatorBonusCapCents: number;
  performance: { enabled: boolean; minReads: number; minCompletionPct: number; minAvgSeconds: number; amountCents: number };
  trending: { enabled: boolean; topN: number; amountCents: number };
  evergreen: { enabled: boolean; minAgeDays: number; minReads: number; amountCents: number };
  recipe: { enabled: boolean; minReads: number; amountCents: number };
  quality: { weights: { completion: number; readTime: number; uniqueReaders: number; originality: number } };
};

export const DEFAULT_SETTINGS: RewardSettings = {
  poolBudgetCents: 0,
  creatorCapBps: 1000,
  minPayoutCents: 0,
  creatorBonusCapCents: 0,
  performance: { enabled: false, minReads: 10, minCompletionPct: 40, minAvgSeconds: 60, amountCents: 0 },
  trending: { enabled: false, topN: 5, amountCents: 0 },
  evergreen: { enabled: false, minAgeDays: 30, minReads: 5, amountCents: 0 },
  recipe: { enabled: false, minReads: 5, amountCents: 0 },
  quality: { weights: { completion: 0.3, readTime: 0.25, uniqueReaders: 0.2, originality: 0.25 } },
};

/** Merges and clamps admin input so no setting can be set to an invalid or unsafe value. */
export function normaliseSettings(input: any, current: RewardSettings = DEFAULT_SETTINGS): RewardSettings {
  const g = (k: string, base: any) => (input && typeof input[k] === "object" && input[k] !== null ? { ...base, ...input[k] } : base);
  const perf = g("performance", current.performance);
  const tr = g("trending", current.trending);
  const ev = g("evergreen", current.evergreen);
  const rc = g("recipe", current.recipe);
  return {
    poolBudgetCents: clamp(int(input?.poolBudgetCents ?? current.poolBudgetCents), 0, 1e12),
    creatorCapBps: clamp(int(input?.creatorCapBps ?? current.creatorCapBps), 0, 10000),
    minPayoutCents: clamp(int(input?.minPayoutCents ?? current.minPayoutCents), 0, 1e9),
    creatorBonusCapCents: clamp(int(input?.creatorBonusCapCents ?? current.creatorBonusCapCents), 0, 1e12),
    performance: {
      enabled: perf.enabled === true,
      minReads: clamp(int(perf.minReads), 0, 1e7),
      minCompletionPct: clamp(int(perf.minCompletionPct), 0, 100),
      minAvgSeconds: clamp(int(perf.minAvgSeconds), 0, 86400),
      amountCents: clamp(int(perf.amountCents), 0, 1e9),
    },
    trending: { enabled: tr.enabled === true, topN: clamp(int(tr.topN), 0, 1000), amountCents: clamp(int(tr.amountCents), 0, 1e9) },
    evergreen: {
      enabled: ev.enabled === true,
      minAgeDays: clamp(int(ev.minAgeDays), 0, 3650),
      minReads: clamp(int(ev.minReads), 0, 1e7),
      amountCents: clamp(int(ev.amountCents), 0, 1e9),
    },
    recipe: { enabled: rc.enabled === true, minReads: clamp(int(rc.minReads), 0, 1e7), amountCents: clamp(int(rc.amountCents), 0, 1e9) },
    quality: current.quality,
  };
}

async function roleOf(userId: string) {
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text((r[0] as any)?.role).toLowerCase();
}

async function requireStaff(actorId: string) {
  if (!actorId) throw new Error("Sign in required.");
  if (!STAFF.has(await roleOf(actorId))) throw new Error("Not authorised.");
}

export async function getRewardProgramme() {
  const sql = await getSql();
  const r = await sql.query(`select enabled, settings from reward_programme_settings where id = 1`);
  const row: any = r[0] || {};
  const raw = typeof row.settings === "string" ? JSON.parse(row.settings || "{}") : row.settings || {};
  return { enabled: row.enabled === true, settings: normaliseSettings(raw) };
}

export async function setRewardProgramme(actorId: string, enabled: boolean | undefined, patch: any) {
  await requireStaff(actorId);
  const current = await getRewardProgramme();
  const next = normaliseSettings(patch, current.settings);
  const sql = await getSql();
  await sql.query(
    `update reward_programme_settings set enabled = $1, settings = $2::jsonb, updated_at = now() where id = 1`,
    [enabled === undefined ? current.enabled : enabled === true, JSON.stringify(next)],
  );
  return { enabled: enabled === undefined ? current.enabled : enabled === true, settings: next };
}

/** Article metrics for a month, from genuine (unflagged) read sessions. */
async function articleMetrics(period: string): Promise<ArticleMetrics[]> {
  const sql = await getSql();
  const rows = await sql.query(
    `select a.id, a.author_id, a.category, a.post_format, coalesce(a.published_at, a.created_at) as published,
       count(s.id) filter (where s.qualified and s.flagged = '')::int as qualified_reads,
       coalesce(round(100.0 * count(s.id) filter (where s.completed and s.flagged = '') /
         nullif(count(s.id) filter (where s.qualified and s.flagged = ''), 0)), 0)::int as completion_pct,
       coalesce(round(avg(s.active_seconds) filter (where s.qualified and s.flagged = '')), 0)::int as avg_seconds
     from articles a
     join article_read_sessions s on s.article_id = a.id
     where to_char(s.started_at at time zone 'UTC', 'YYYY-MM') = $1
       and a.status in ('approved','published','live')
     group by a.id`,
    [period],
  );
  return (rows as any[]).map((r) => ({
    articleId: text(r.id),
    userId: text(r.author_id),
    category: text(r.category),
    isRecipe: text(r.post_format) === "recipe",
    publishedAtMs: new Date(r.published).getTime(),
    qualifiedReads: int(r.qualified_reads),
    completionRate: int(r.completion_pct),
    avgReadSeconds: int(r.avg_seconds),
  }));
}

/** Eligible earnings per creator for the month: reader rewards only, never pool or bonus rows, never reversed. */
async function eligibleByCreator(period: string): Promise<Record<string, number>> {
  const sql = await getSql();
  const rows = await sql.query(
    `select user_id, coalesce(sum(amount_cents),0)::bigint as t from earnings
     where to_char(created_at at time zone 'UTC','YYYY-MM') = $1
       and status <> 'reversed'
       and kind not in ('creator_pool','performance_bonus','trending_bonus','evergreen_bonus','recipe_bonus')
     group by user_id`,
    [period],
  );
  const out: Record<string, number> = {};
  for (const r of rows as any[]) out[text(r.user_id)] = int(r.t);
  return out;
}

/** Builds (or rebuilds) the draft run for a month. Never touches an approved run. */
export async function computeRun(actorId: string, period: string) {
  await requireStaff(actorId);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new Error("Choose a valid month.");
  const programme = await getRewardProgramme();
  const s = programme.settings;
  const sql = await getSql();
  const existing = await sql.query(`select id, status from creator_pool_runs where period = $1`, [period]);
  if ((existing[0] as any)?.status === "approved") throw new Error("This month is already approved and cannot be recalculated.");
  const runId = (existing[0] as any)?.id || hex();

  const eligible = await eligibleByCreator(period);
  const pool = splitPool({ poolCents: s.poolBudgetCents, creatorCapBps: s.creatorCapBps, minPayoutCents: s.minPayoutCents }, eligible);

  const metrics = await articleMetrics(period);
  const bonusRules: BonusRules = {
    performance: s.performance,
    trending: s.trending,
    evergreen: s.evergreen,
    recipe: s.recipe,
    creatorBonusCapCents: s.creatorBonusCapCents,
  };
  // Evergreen bonuses respect the same qualifying window as reader rewards.
  const qualifying = await sql.query(`select evergreen_qualifying_enabled, qualifying_window_days from site_settings where id = 1`);
  const q: any = qualifying[0] || {};
  const nowMs = Date.now();
  const eligibleMetrics = metrics.filter((m) =>
    isWithinQualifyingWindow(m.publishedAtMs, nowMs, {
      evergreenEnabled: q.evergreen_qualifying_enabled == null ? true : q.evergreen_qualifying_enabled === true,
      windowDays: int(q.qualifying_window_days ?? 30),
    }).ok,
  );
  const bonuses = computeBonuses(eligibleMetrics, bonusRules, nowMs);

  await withTransaction(async (tx) => {
    if (existing[0]) {
      await tx.query(`delete from creator_pool_allocations where run_id = $1`, [runId]);
      await tx.query(`delete from creator_bonus_allocations where run_id = $1`, [runId]);
      await tx.query(
        `update creator_pool_runs set pool_cents=$2, allocated_cents=$3, reserve_cents=$4, eligible_cents=$5, rules=$6::jsonb, created_at=now() where id=$1`,
        [runId, s.poolBudgetCents, pool.allocatedCents, pool.reserveCents, Object.values(eligible).reduce((a, b) => a + b, 0), JSON.stringify(bonusRules)],
      );
    } else {
      await tx.query(
        `insert into creator_pool_runs (id, period, status, pool_cents, allocated_cents, reserve_cents, eligible_cents, rules)
         values ($1,$2,'draft',$3,$4,$5,$6,$7::jsonb)`,
        [runId, period, s.poolBudgetCents, pool.allocatedCents, pool.reserveCents, Object.values(eligible).reduce((a, b) => a + b, 0), JSON.stringify(bonusRules)],
      );
    }
    for (const [user, cents] of Object.entries(eligible)) {
      await tx.query(
        `insert into creator_pool_allocations (run_id, user_id, eligible_cents, allocated_cents, capped, below_minimum_cents)
         values ($1,$2,$3,$4,$5,$6)`,
        [runId, user, cents, pool.allocations[user] || 0, pool.cappedUsers.includes(user), pool.belowMinimum[user] || 0],
      );
    }
    for (const b of bonuses) {
      await tx.query(
        `insert into creator_bonus_allocations (run_id, article_id, user_id, kind, amount_cents) values ($1,$2,$3,$4,$5)
         on conflict (run_id, article_id, kind) do update set amount_cents = excluded.amount_cents`,
        [runId, b.articleId, b.userId, b.kind, b.amountCents],
      );
    }
  });
  return getRun(actorId, period);
}

export async function getRun(actorId: string, period: string) {
  await requireStaff(actorId);
  const sql = await getSql();
  const runs = await sql.query(`select * from creator_pool_runs where period = $1`, [period]);
  const run: any = runs[0];
  if (!run) return null;
  const allocs = await sql.query(
    `select a.user_id, a.eligible_cents, a.allocated_cents, a.capped, a.below_minimum_cents, p.display_name
     from creator_pool_allocations a left join profiles p on p.user_id = a.user_id
     where a.run_id = $1 order by a.allocated_cents desc, a.eligible_cents desc`,
    [run.id],
  );
  const bonuses = await sql.query(
    `select b.article_id, b.user_id, b.kind, b.amount_cents, a.title from creator_bonus_allocations b
     left join articles a on a.id = b.article_id where b.run_id = $1 order by b.amount_cents desc limit 500`,
    [run.id],
  );
  return {
    id: text(run.id),
    period: text(run.period),
    status: text(run.status),
    poolCents: int(run.pool_cents),
    allocatedCents: int(run.allocated_cents),
    reserveCents: int(run.reserve_cents),
    eligibleCents: int(run.eligible_cents),
    approvedAt: run.approved_at ? String(run.approved_at) : null,
    allocations: (allocs as any[]).map((r) => ({
      userId: text(r.user_id),
      name: text(r.display_name),
      eligibleCents: int(r.eligible_cents),
      allocatedCents: int(r.allocated_cents),
      capped: r.capped === true,
      belowMinimumCents: int(r.below_minimum_cents),
    })),
    bonuses: (bonuses as any[]).map((r) => ({
      articleId: text(r.article_id),
      title: text(r.title),
      userId: text(r.user_id),
      kind: text(r.kind),
      amountCents: int(r.amount_cents),
    })),
  };
}

/** Credits approved allocations to creators. Idempotent per creator and per bonus. */
export async function approveRun(actorId: string, period: string) {
  await requireStaff(actorId);
  const sql = await getSql();
  const runs = await sql.query(`select id, status from creator_pool_runs where period = $1`, [period]);
  const run: any = runs[0];
  if (!run) throw new Error("Compute the month first.");
  if (run.status === "approved") throw new Error("This month is already approved.");
  const allocs = await sql.query(`select user_id, allocated_cents from creator_pool_allocations where run_id = $1 and allocated_cents > 0`, [run.id]);
  const bonuses = await sql.query(`select article_id, user_id, kind, amount_cents from creator_bonus_allocations where run_id = $1 and amount_cents > 0`, [run.id]);
  const kindOf: Record<string, string> = { performance: "performance_bonus", trending: "trending_bonus", evergreen: "evergreen_bonus", recipe: "recipe_bonus" };

  await withTransaction(async (tx) => {
    const locked = await tx.query(`select status from creator_pool_runs where id = $1 for update`, [run.id]);
    if ((locked[0] as any)?.status === "approved") throw new Error("This month is already approved.");
    for (const a of allocs as any[]) {
      await tx.query(
        `insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
         values ($1,$2,null,'creator_pool',$3,$4,$5,'available',now()) on conflict (ref_key) do nothing`,
        [hex(), text(a.user_id), int(a.allocated_cents), `pool:${period}:${text(a.user_id)}`, `Monthly creator pool ${period}`],
      );
    }
    for (const b of bonuses as any[]) {
      const kind = kindOf[text(b.kind)];
      if (!kind) continue;
      await tx.query(
        `insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
         values ($1,$2,$3,$4,$5,$6,$7,'available',now()) on conflict (ref_key) do nothing`,
        [hex(), text(b.user_id), text(b.article_id), kind, int(b.amount_cents), `bonus:${period}:${text(b.article_id)}:${kind}`, `${text(b.kind)} bonus ${period}`],
      );
    }
    await tx.query(`update creator_pool_runs set status = 'approved', approved_at = now(), approved_by = $2 where id = $1`, [run.id, actorId]);
  });
  return { ok: true, creditedCreators: allocs.length, creditedBonuses: bonuses.length };
}

/** Read-only creator rankings for a month. Staff only. */
export async function creatorRankings(actorId: string, period: string) {
  await requireStaff(actorId);
  const sql = await getSql();
  const rows = await sql.query(
    `select a.author_id, coalesce(nullif(p.display_name,''),'Creator') as name,
       count(distinct a.id)::int as articles,
       count(s.id) filter (where s.qualified and s.flagged = '')::int as qualified_reads,
       count(distinct s.visitor_key) filter (where s.qualified and s.flagged = '')::int as unique_readers,
       coalesce(round(100.0 * count(s.id) filter (where s.completed and s.flagged = '') /
         nullif(count(s.id) filter (where s.qualified and s.flagged = ''), 0)), 0)::int as completion_pct,
       coalesce(round(avg(s.active_seconds) filter (where s.qualified and s.flagged = '')), 0)::int as avg_seconds
     from articles a
     join article_read_sessions s on s.article_id = a.id
     left join profiles p on p.user_id = a.author_id
     where to_char(s.started_at at time zone 'UTC','YYYY-MM') = $1 and a.status in ('approved','published','live')
     group by a.author_id, p.display_name
     order by qualified_reads desc limit 100`,
    [period],
  );
  return (rows as any[]).map((r, i) => ({
    rank: i + 1,
    userId: text(r.author_id),
    name: text(r.name),
    articles: int(r.articles),
    qualifiedReads: int(r.qualified_reads),
    uniqueReaders: int(r.unique_readers),
    completionPct: int(r.completion_pct),
    avgReadSeconds: int(r.avg_seconds),
  }));
}

/** Quality and originality for the month's most-read articles. Read-only. Staff only. */
export async function articleQuality(actorId: string, period: string) {
  await requireStaff(actorId);
  const sql = await getSql();
  const rows = await sql.query(
    `select a.id, a.title, a.body, a.author_id,
       count(s.id) filter (where s.qualified and s.flagged = '')::int as qualified_reads,
       count(distinct s.visitor_key) filter (where s.qualified and s.flagged = '')::int as unique_readers,
       count(s.id)::int as total_sessions,
       count(s.id) filter (where s.flagged <> '')::int as flagged_sessions,
       coalesce(round(100.0 * count(s.id) filter (where s.completed and s.flagged = '') /
         nullif(count(s.id) filter (where s.qualified and s.flagged = ''), 0)), 0)::int as completion_pct,
       coalesce(round(avg(s.active_seconds) filter (where s.qualified and s.flagged = '')), 0)::int as avg_seconds
     from articles a join article_read_sessions s on s.article_id = a.id
     where to_char(s.started_at at time zone 'UTC','YYYY-MM') = $1 and a.status in ('approved','published','live')
     group by a.id order by qualified_reads desc limit 50`,
    [period],
  );
  const others = await sql.query(
    `select id, body from articles where status in ('approved','published','live') order by coalesce(published_at, created_at) desc limit 200`,
  );
  const otherList = (others as any[]).map((o) => ({ id: text(o.id), body: text(o.body).slice(0, 3000) }));
  const out = [];
  for (const r of rows as any[]) {
    const body = text(r.body).slice(0, 3000);
    let maxSim = 0;
    for (const o of otherList) {
      if (o.id === text(r.id)) continue;
      const s = similarity(body, o.body);
      if (s > maxSim) maxSim = s;
    }
    const originality = 1 - maxSim;
    const q = qualityScore({
      completionRate: int(r.completion_pct),
      avgReadSeconds: int(r.avg_seconds),
      qualifiedReads: int(r.qualified_reads),
      uniqueReaders: int(r.unique_readers),
      flaggedSessions: int(r.flagged_sessions),
      totalSessions: int(r.total_sessions),
      originality,
    });
    out.push({
      articleId: text(r.id),
      title: text(r.title),
      qualifiedReads: int(r.qualified_reads),
      completionPct: int(r.completion_pct),
      avgReadSeconds: int(r.avg_seconds),
      originalityPct: Math.round(originality * 100),
      qualityScore: q.score,
    });
  }
  return out.sort((a, b) => b.qualityScore - a.qualityScore);
}
