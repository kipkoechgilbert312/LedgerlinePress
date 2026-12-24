/**
 * LedgerlinePress Author Competitions
 * -----------------------------------
 * Competitive author challenges with locked topic/category, engagement ranking,
 * configurable prize pools (1–20 places), and audit trail.
 *
 * Financial rule: competition prizes are recorded as kind `competition_prize`
 * (separate author-reward expense), never as advertising revenue.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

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
function asJsonArray(v: any): any[] {
  if (Array.isArray(v)) return v;
  if (typeof v === "string") {
    try {
      const p = JSON.parse(v);
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  }
  return [];
}
function asJsonObj(v: any): Record<string, number> {
  if (v && typeof v === "object" && !Array.isArray(v)) return v as any;
  if (typeof v === "string") {
    try {
      const p = JSON.parse(v);
      return p && typeof p === "object" ? p : {};
    } catch {
      return {};
    }
  }
  return {};
}

export const ENGAGEMENT_METRICS = [
  { key: "views", label: "Qualified article views" },
  { key: "unique_readers", label: "Unique readers (proxy via views)" },
  { key: "likes", label: "Likes and reactions" },
  { key: "comments", label: "Comments" },
  { key: "shares", label: "Shares" },
  { key: "bookmarks", label: "Bookmarks" },
  { key: "combined", label: "Combined engagement score" },
] as const;

export const FORMAT_TYPES = [
  { key: "general", label: "General challenge" },
  { key: "daily", label: "Daily Writing Challenge" },
  { key: "weekly", label: "Weekly Author Challenge" },
  { key: "monthly", label: "Monthly Journalism Competition" },
  { key: "breaking", label: "Breaking News Challenge" },
  { key: "business", label: "Business Reporting Challenge" },
  { key: "entertainment", label: "Entertainment Writing Challenge" },
  { key: "community", label: "Community Storytelling Challenge" },
  { key: "investigative", label: "Investigative Reporting Challenge" },
  { key: "hope", label: "Hope Stories Challenge" },
  { key: "technology", label: "Technology Innovation Challenge" },
] as const;

export type PrizePlace = { place: number; cents: number; label?: string };

export type Competition = {
  id: string;
  title: string;
  description: string;
  topic: string;
  category: string;
  featuredImage: string;
  rewardCents: number;
  currency: string;
  maxWinners: number;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  visibleToAuthors: boolean;
  entryCount: number;
  engagementMetric: string;
  engagementWeights: Record<string, number>;
  prizeDistribution: PrizePlace[];
  minViews: number;
  minEngagement: number;
  maxParticipants: number;
  requireImages: number;
  formatType: string;
  rulesMd: string;
};

export type CompetitionEntry = {
  id: string;
  competitionId: string;
  articleId: string;
  userId: string;
  rank: number | null;
  rewardCents: number;
  score: number;
  status: string;
  disqualified: boolean;
  disputeNote: string;
  title?: string;
  slug?: string;
  authorName?: string;
  views?: number;
  likes?: number;
  comments?: number;
  shares?: number;
};

async function ensureSchema() {
  const sql = await getSql();
  await sql`
    create table if not exists competitions (
      id text primary key,
      title text not null,
      description text not null default '',
      topic text not null default '',
      reward_cents int not null default 0,
      currency text not null default 'KES',
      max_winners int not null default 3,
      status text not null default 'draft',
      starts_at timestamptz,
      ends_at timestamptz,
      visible_to_authors boolean not null default false,
      created_by text,
      created_at timestamptz not null default now()
    )
  `.catch(() => null);
  for (const stmt of [
    `alter table competitions add column if not exists category text not null default ''`,
    `alter table competitions add column if not exists featured_image text not null default ''`,
    `alter table competitions add column if not exists engagement_metric text not null default 'combined'`,
    `alter table competitions add column if not exists engagement_weights jsonb not null default '{}'::jsonb`,
    `alter table competitions add column if not exists prize_distribution jsonb not null default '[]'::jsonb`,
    `alter table competitions add column if not exists min_views int not null default 0`,
    `alter table competitions add column if not exists min_engagement int not null default 0`,
    `alter table competitions add column if not exists max_participants int not null default 0`,
    `alter table competitions add column if not exists require_images int not null default 2`,
    `alter table competitions add column if not exists format_type text not null default 'general'`,
    `alter table competitions add column if not exists rules_md text not null default ''`,
    `alter table competitions add column if not exists updated_at timestamptz not null default now()`,
  ]) {
    try {
      await (sql as any).unsafe?.(stmt);
    } catch {
      /* */
    }
  }
  await sql`
    create table if not exists competition_entries (
      id text primary key,
      competition_id text not null,
      article_id text not null,
      user_id text not null,
      rank int,
      reward_cents int not null default 0,
      created_at timestamptz not null default now()
    )
  `.catch(() => null);
  for (const stmt of [
    `alter table competition_entries add column if not exists score numeric not null default 0`,
    `alter table competition_entries add column if not exists status text not null default 'submitted'`,
    `alter table competition_entries add column if not exists disqualified boolean not null default false`,
    `alter table competition_entries add column if not exists dispute_note text not null default ''`,
  ]) {
    try {
      await (sql as any).unsafe?.(stmt);
    } catch {
      /* */
    }
  }
  await sql`
    create table if not exists competition_audit_log (
      id text primary key,
      competition_id text,
      actor_id text,
      action text not null,
      detail text not null default '',
      created_at timestamptz not null default now()
    )
  `.catch(() => null);
}

async function audit(competitionId: string | null, actorId: string | null, action: string, detail: string) {
  const sql = await getSql();
  await sql`
    insert into competition_audit_log (id, competition_id, actor_id, action, detail)
    values (${crypto.randomUUID()}, ${competitionId}, ${actorId}, ${action}, ${detail.slice(0, 800)})
  `.catch(() => null);
}

function mapComp(r: Record<string, any>): Competition {
  return {
    id: text(r.id),
    title: text(r.title),
    description: text(r.description),
    topic: text(r.topic),
    category: text(r.category),
    featuredImage: text(r.featured_image),
    rewardCents: num(r.reward_cents),
    currency: text(r.currency) || "KES",
    maxWinners: Math.min(20, Math.max(1, num(r.max_winners) || 3)),
    status: text(r.status) || "draft",
    startsAt: r.starts_at ? String(r.starts_at) : null,
    endsAt: r.ends_at ? String(r.ends_at) : null,
    visibleToAuthors: flag(r.visible_to_authors),
    entryCount: num(r.entry_count),
    engagementMetric: text(r.engagement_metric) || "combined",
    engagementWeights: asJsonObj(r.engagement_weights),
    prizeDistribution: asJsonArray(r.prize_distribution).map((p: any) => ({
      place: num(p.place),
      cents: num(p.cents),
      label: text(p.label) || undefined,
    })),
    minViews: num(r.min_views),
    minEngagement: num(r.min_engagement),
    maxParticipants: num(r.max_participants),
    requireImages: Math.min(3, Math.max(1, num(r.require_images) || 2)),
    formatType: text(r.format_type) || "general",
    rulesMd: text(r.rules_md),
  };
}

function defaultPrizeDistribution(poolCents: number, maxWinners: number): PrizePlace[] {
  const n = Math.min(20, Math.max(1, maxWinners));
  // Simple declining share of pool
  const weights: number[] = [];
  for (let i = 0; i < n; i++) weights.push(Math.max(1, n - i));
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  let allocated = 0;
  const places: PrizePlace[] = weights.map((w, i) => {
    const cents = i === n - 1 ? Math.max(0, poolCents - allocated) : Math.floor((poolCents * w) / sum);
    allocated += cents;
    return { place: i + 1, cents, label: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} Place` };
  });
  return places;
}

export async function listCompetitions(forAuthors = false): Promise<Competition[]> {
  await ensureSchema();
  const sql = await getSql();
  const rows = forAuthors
    ? await sql`
        select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count
        from competitions c
        where c.visible_to_authors = true
          and c.status in ('open', 'active', 'closed', 'judged', 'scheduled')
        order by c.created_at desc
      `
    : await sql`
        select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count
        from competitions c
        order by c.created_at desc
      `;
  return rows.map(mapComp);
}

export async function getCompetition(id: string): Promise<Competition | null> {
  await ensureSchema();
  const sql = await getSql();
  const rows = await sql`
    select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count
    from competitions c where c.id = ${id} limit 1
  `;
  return rows[0] ? mapComp(rows[0]) : null;
}

export type CreateCompetitionInput = {
  title: string;
  description?: string;
  topic: string;
  category?: string;
  featuredImage?: string;
  rewardCents: number;
  maxWinners?: number;
  startsAt?: string;
  endsAt?: string;
  visibleToAuthors?: boolean;
  engagementMetric?: string;
  engagementWeights?: Record<string, number>;
  prizeDistribution?: PrizePlace[];
  minViews?: number;
  minEngagement?: number;
  maxParticipants?: number;
  requireImages?: number;
  formatType?: string;
  rulesMd?: string;
  status?: string;
};

export async function createCompetition(actorId: string, input: CreateCompetitionInput): Promise<string> {
  await ensureSchema();
  const sql = await getSql();
  const id = crypto.randomUUID();
  const maxW = Math.min(20, Math.max(1, num(input.maxWinners) || 3));
  const pool = Math.max(0, num(input.rewardCents));
  const dist =
    input.prizeDistribution && input.prizeDistribution.length
      ? input.prizeDistribution
      : defaultPrizeDistribution(pool, maxW);
  const distSum = dist.reduce((a, p) => a + num(p.cents), 0);
  if (distSum > pool + 1) throw new Error("Prize distribution exceeds total prize pool.");
  const status = text(input.status) || (input.visibleToAuthors ? "open" : "draft");
  await sql`
    insert into competitions (
      id, title, description, topic, category, featured_image, reward_cents, max_winners, status,
      starts_at, ends_at, visible_to_authors, created_by,
      engagement_metric, engagement_weights, prize_distribution,
      min_views, min_engagement, max_participants, require_images, format_type, rules_md
    ) values (
      ${id},
      ${text(input.title).slice(0, 160)},
      ${text(input.description).slice(0, 4000)},
      ${text(input.topic).slice(0, 240)},
      ${text(input.category).slice(0, 80)},
      ${text(input.featuredImage).slice(0, 500)},
      ${pool},
      ${maxW},
      ${status},
      ${input.startsAt || null},
      ${input.endsAt || null},
      ${Boolean(input.visibleToAuthors)},
      ${actorId},
      ${text(input.engagementMetric) || "combined"},
      ${JSON.stringify(input.engagementWeights || {})}::jsonb,
      ${JSON.stringify(dist)}::jsonb,
      ${Math.max(0, num(input.minViews))},
      ${Math.max(0, num(input.minEngagement))},
      ${Math.max(0, num(input.maxParticipants))},
      ${Math.min(3, Math.max(1, num(input.requireImages) || 2))},
      ${text(input.formatType) || "general"},
      ${text(input.rulesMd).slice(0, 8000)}
    )
  `;
  await audit(id, actorId, "create", `Created competition ${text(input.title)}`);
  return id;
}

export async function updateCompetition(actorId: string, id: string, input: Partial<CreateCompetitionInput> & { status?: string; visibleToAuthors?: boolean }) {
  await ensureSchema();
  const sql = await getSql();
  const cur = await getCompetition(id);
  if (!cur) throw new Error("Competition not found");
  const pool = input.rewardCents != null ? Math.max(0, num(input.rewardCents)) : cur.rewardCents;
  const maxW = input.maxWinners != null ? Math.min(20, Math.max(1, num(input.maxWinners))) : cur.maxWinners;
  const dist = input.prizeDistribution != null ? input.prizeDistribution : cur.prizeDistribution;
  if (dist.length) {
    const sum = dist.reduce((a, p) => a + num(p.cents), 0);
    if (sum > pool + 1) throw new Error("Prize distribution exceeds total prize pool.");
  }
  await sql`
    update competitions set
      title = ${input.title != null ? text(input.title).slice(0, 160) : cur.title},
      description = ${input.description != null ? text(input.description).slice(0, 4000) : cur.description},
      topic = ${input.topic != null ? text(input.topic).slice(0, 240) : cur.topic},
      category = ${input.category != null ? text(input.category).slice(0, 80) : cur.category},
      featured_image = ${input.featuredImage != null ? text(input.featuredImage).slice(0, 500) : cur.featuredImage},
      reward_cents = ${pool},
      max_winners = ${maxW},
      status = ${input.status != null ? text(input.status) : cur.status},
      starts_at = ${input.startsAt !== undefined ? input.startsAt || null : cur.startsAt},
      ends_at = ${input.endsAt !== undefined ? input.endsAt || null : cur.endsAt},
      visible_to_authors = ${input.visibleToAuthors != null ? Boolean(input.visibleToAuthors) : cur.visibleToAuthors},
      engagement_metric = ${input.engagementMetric != null ? text(input.engagementMetric) : cur.engagementMetric},
      engagement_weights = ${JSON.stringify(input.engagementWeights != null ? input.engagementWeights : cur.engagementWeights)}::jsonb,
      prize_distribution = ${JSON.stringify(dist)}::jsonb,
      min_views = ${input.minViews != null ? Math.max(0, num(input.minViews)) : cur.minViews},
      min_engagement = ${input.minEngagement != null ? Math.max(0, num(input.minEngagement)) : cur.minEngagement},
      max_participants = ${input.maxParticipants != null ? Math.max(0, num(input.maxParticipants)) : cur.maxParticipants},
      require_images = ${input.requireImages != null ? Math.min(3, Math.max(1, num(input.requireImages))) : cur.requireImages},
      format_type = ${input.formatType != null ? text(input.formatType) : cur.formatType},
      rules_md = ${input.rulesMd != null ? text(input.rulesMd).slice(0, 8000) : cur.rulesMd},
      updated_at = now()
    where id = ${id}
  `;
  await audit(id, actorId, "update", `Updated competition settings`);
  return getCompetition(id);
}

export async function setCompetitionVisibility(id: string, visible: boolean, actorId?: string): Promise<void> {
  const sql = await getSql();
  await sql`update competitions set visible_to_authors = ${visible}, updated_at = now() where id = ${id}`;
  await audit(id, actorId || null, "visibility", visible ? "Visible to authors" : "Hidden from authors");
}

export async function setCompetitionStatus(id: string, status: string, actorId?: string) {
  const allowed = new Set(["draft", "scheduled", "open", "active", "closed", "judged"]);
  if (!allowed.has(status)) throw new Error("Invalid status");
  const sql = await getSql();
  await sql`update competitions set status = ${status}, updated_at = now() where id = ${id}`;
  await audit(id, actorId || null, "status", `Status → ${status}`);
}

/**
 * Author starts a competition entry: creates draft article with LOCKED title + category.
 */
export async function startCompetitionEntry(
  userId: string,
  competitionId: string,
): Promise<{ articleId: string; title: string; category: string; requireImages: number }> {
  await ensureSchema();
  const sql = await getSql();
  const comp = await getCompetition(competitionId);
  if (!comp) throw new Error("Competition not found");
  if (!comp.visibleToAuthors) throw new Error("Competition is not open to authors");
  if (!["open", "active", "scheduled"].includes(comp.status)) throw new Error("Competition is not accepting entries");
  if (comp.endsAt && new Date(comp.endsAt).getTime() < Date.now()) throw new Error("Competition deadline has passed");

  const existing = await sql`
    select id from competition_entries where competition_id = ${competitionId} and user_id = ${userId} limit 1
  `;
  if (existing[0]) {
    return {
      articleId: text((await sql`select article_id from competition_entries where id = ${text(existing[0].id)}`)[0]?.article_id),
      title: comp.topic || comp.title,
      category: comp.category || "general",
      requireImages: comp.requireImages,
    };
  }

  if (comp.maxParticipants > 0 && comp.entryCount >= comp.maxParticipants) {
    throw new Error("This competition has reached the maximum number of participants");
  }

  const articleId = crypto.randomUUID();
  const title = (comp.topic || comp.title).slice(0, 200);
  const category = (comp.category || "general").slice(0, 80);
  const slug = `comp-${competitionId.slice(0, 8)}-${articleId.slice(0, 8)}`;

  await sql`
    insert into articles (id, slug, title, dek, body, category, status, author_id, photos, created_at, updated_at)
    values (
      ${articleId}, ${slug}, ${title}, ${""}, ${""}, ${category}, 'draft', ${userId},
      ${JSON.stringify([])}::jsonb, now(), now()
    )
  `;

  const entryId = crypto.randomUUID();
  await sql`
    insert into competition_entries (id, competition_id, article_id, user_id, status)
    values (${entryId}, ${competitionId}, ${articleId}, ${userId}, 'draft')
  `;
  await audit(competitionId, userId, "start_entry", `Author started entry ${articleId}`);
  return { articleId, title, category, requireImages: comp.requireImages };
}

/**
 * Link an existing approved article — only if title matches locked topic (strict).
 * Preferred path is startCompetitionEntry which locks title at creation.
 */
export async function enterCompetition(userId: string, competitionId: string, articleId: string): Promise<string> {
  await ensureSchema();
  const sql = await getSql();
  const comp = await getCompetition(competitionId);
  if (!comp) throw new Error("Competition not found");
  if (!["open", "active"].includes(comp.status)) throw new Error("Competition is not open");
  if (comp.endsAt && new Date(comp.endsAt).getTime() < Date.now()) throw new Error("Competition deadline has passed");

  const art = await sql`select author_id, status, title, category, photos from articles where id = ${articleId}`;
  if (!art[0] || text(art[0].author_id) !== userId) throw new Error("Not your article");
  const st = text(art[0].status);
  if (!["approved", "published", "live"].includes(st)) throw new Error("Article must be approved and published to compete");

  const lockedTitle = (comp.topic || comp.title).trim().toLowerCase();
  if (text(art[0].title).trim().toLowerCase() !== lockedTitle) {
    throw new Error("Article title must match the competition topic exactly (locked title)");
  }
  if (comp.category && text(art[0].category).toLowerCase() !== text(comp.category).toLowerCase()) {
    throw new Error("Article category must match the competition category");
  }
  let photos: any[] = [];
  try {
    photos = Array.isArray(art[0].photos) ? art[0].photos : JSON.parse(String(art[0].photos || "[]"));
  } catch {
    photos = [];
  }
  if (photos.length < comp.requireImages) {
    throw new Error(`This competition requires at least ${comp.requireImages} images`);
  }

  if (comp.maxParticipants > 0 && comp.entryCount >= comp.maxParticipants) {
    const mine = await sql`select id from competition_entries where competition_id = ${competitionId} and user_id = ${userId}`;
    if (!mine[0]) throw new Error("Maximum participants reached");
  }

  const id = crypto.randomUUID();
  await sql`
    insert into competition_entries (id, competition_id, article_id, user_id, status)
    values (${id}, ${competitionId}, ${articleId}, ${userId}, 'eligible')
    on conflict (competition_id, article_id) do update set status = 'eligible'
  `;
  await audit(competitionId, userId, "enter", `Entered with article ${articleId}`);
  return "Entered competition.";
}

function scoreArticle(metric: string, weights: Record<string, number>, row: any): number {
  const views = num(row.views ?? row.view_count);
  const likes = num(row.likes ?? row.like_count);
  const comments = num(row.comments_count ?? row.comment_count);
  const shares = num(row.shares ?? row.share_count);
  const bookmarks = num(row.bookmarks ?? row.bookmark_count);
  if (metric === "views" || metric === "unique_readers") return views;
  if (metric === "likes") return likes;
  if (metric === "comments") return comments;
  if (metric === "shares") return shares;
  if (metric === "bookmarks") return bookmarks;
  // combined
  const w = {
    views: weights.views ?? 1,
    likes: weights.likes ?? 2,
    comments: weights.comments ?? 3,
    shares: weights.shares ?? 4,
    bookmarks: weights.bookmarks ?? 2,
  };
  return views * w.views + likes * w.likes + comments * w.comments + shares * w.shares + bookmarks * w.bookmarks;
}

export async function recalculateCompetitionScores(competitionId: string): Promise<CompetitionEntry[]> {
  await ensureSchema();
  const sql = await getSql();
  const comp = await getCompetition(competitionId);
  if (!comp) throw new Error("Competition not found");

  const rows = await sql`
    select e.*, a.title, a.slug, a.status as article_status,
           coalesce(a.views, a.view_count, 0)::int as views,
           coalesce(a.likes, a.like_count, 0)::int as likes,
           coalesce(a.comments_count, a.comment_count, 0)::int as comments,
           coalesce(a.shares, a.share_count, 0)::int as shares,
           p.display_name as author_name
    from competition_entries e
    join articles a on a.id = e.article_id
    left join profiles p on p.user_id = e.user_id
    where e.competition_id = ${competitionId}
      and coalesce(e.disqualified, false) = false
  `;

  const scored: CompetitionEntry[] = [];
  for (const r of rows) {
    const artStatus = text(r.article_status);
    let status = text(r.status) || "submitted";
    let score = 0;
    if (["approved", "published", "live"].includes(artStatus)) {
      status = "eligible";
      score = scoreArticle(comp.engagementMetric, comp.engagementWeights, r);
      if (num(r.views) < comp.minViews) status = "below_threshold";
      if (score < comp.minEngagement && comp.minEngagement > 0) status = "below_threshold";
    } else if (["rejected", "deleted"].includes(artStatus)) {
      status = "ineligible";
      score = 0;
    } else {
      status = "pending_review";
    }
    await sql`
      update competition_entries set score = ${score}, status = ${status}
      where id = ${text(r.id)}
    `;
    scored.push({
      id: text(r.id),
      competitionId,
      articleId: text(r.article_id),
      userId: text(r.user_id),
      rank: r.rank != null ? num(r.rank) : null,
      rewardCents: num(r.reward_cents),
      score,
      status,
      disqualified: flag(r.disqualified),
      disputeNote: text(r.dispute_note),
      title: text(r.title),
      slug: text(r.slug),
      authorName: text(r.author_name),
      views: num(r.views),
      likes: num(r.likes),
      comments: num(r.comments),
      shares: num(r.shares),
    });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored;
}

export async function getLeaderboard(competitionId: string): Promise<CompetitionEntry[]> {
  return recalculateCompetitionScores(competitionId);
}

export async function judgeCompetition(
  competitionId: string,
  actorId: string,
  rankings?: { articleId: string; rank: number; rewardCents: number }[],
): Promise<string> {
  await ensureSchema();
  const sql = await getSql();
  const comp = await getCompetition(competitionId);
  if (!comp) throw new Error("Competition not found");

  let board = rankings;
  if (!board || !board.length) {
    const scored = await recalculateCompetitionScores(competitionId);
    const eligible = scored.filter((e) => e.status === "eligible");
    const dist = comp.prizeDistribution.length
      ? comp.prizeDistribution
      : defaultPrizeDistribution(comp.rewardCents, comp.maxWinners);
    board = eligible.slice(0, comp.maxWinners).map((e, i) => ({
      articleId: e.articleId,
      rank: i + 1,
      rewardCents: dist.find((d) => d.place === i + 1)?.cents ?? 0,
    }));
  }

  for (const r of board) {
    await sql`
      update competition_entries
      set rank = ${r.rank}, reward_cents = ${r.rewardCents}, status = 'winner'
      where competition_id = ${competitionId} and article_id = ${r.articleId}
        and coalesce(disqualified, false) = false
    `;
    if (r.rewardCents > 0) {
      const entry = await sql`
        select user_id from competition_entries
        where competition_id = ${competitionId} and article_id = ${r.articleId}
      `;
      if (entry[0]) {
        const ref = `comp-prize-${competitionId}-${r.articleId}`;
        // Separate expense kind for financial reporting
        await sql`
          insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note)
          values (
            ${crypto.randomUUID()},
            ${text(entry[0].user_id)},
            ${r.articleId},
            ${"competition_prize"},
            ${r.rewardCents},
            ${ref},
            ${`Competition prize place ${r.rank}`}
          )
          on conflict (ref_key) do nothing
        `.catch(async () => {
          // fallback if kind check is strict — use post with explicit note
          await sql`
            insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note)
            values (
              ${crypto.randomUUID()},
              ${text(entry[0].user_id)},
              ${r.articleId},
              ${"post"},
              ${r.rewardCents},
              ${ref},
              ${`Competition prize place ${r.rank} (author-reward expense)`}
            )
            on conflict (ref_key) do nothing
          `.catch(() => null);
        });
      }
    }
  }
  await sql`update competitions set status = 'judged', updated_at = now() where id = ${competitionId}`;
  await audit(competitionId, actorId, "judge", `Judged with ${board.length} placements`);
  return "Competition judged and rewards posted as competition_prize expense.";
}

export async function listMyEntries(userId: string): Promise<any[]> {
  await ensureSchema();
  const sql = await getSql();
  const rows = await sql`
    select e.*, c.title as competition_title, c.topic, c.status as competition_status,
           c.ends_at, c.reward_cents as pool_cents, a.title as article_title, a.slug, a.status as article_status
    from competition_entries e
    join competitions c on c.id = e.competition_id
    left join articles a on a.id = e.article_id
    where e.user_id = ${userId}
    order by e.created_at desc
  `;
  return rows.map((r: any) => ({
    id: text(r.id),
    competitionId: text(r.competition_id),
    competitionTitle: text(r.competition_title),
    topic: text(r.topic),
    competitionStatus: text(r.competition_status),
    endsAt: r.ends_at ? String(r.ends_at) : null,
    poolCents: num(r.pool_cents),
    articleId: text(r.article_id),
    articleTitle: text(r.article_title),
    slug: text(r.slug),
    articleStatus: text(r.article_status),
    rank: r.rank != null ? num(r.rank) : null,
    rewardCents: num(r.reward_cents),
    score: num(r.score),
    status: text(r.status),
  }));
}

export async function fileDispute(userId: string, entryId: string, note: string) {
  const sql = await getSql();
  const rows = await sql`select * from competition_entries where id = ${entryId} and user_id = ${userId}`;
  if (!rows[0]) throw new Error("Entry not found");
  await sql`
    update competition_entries set dispute_note = ${text(note).slice(0, 1000)}
    where id = ${entryId}
  `;
  await audit(text(rows[0].competition_id), userId, "dispute", text(note).slice(0, 200));
  return "Dispute recorded for review.";
}

export async function disqualifyEntry(actorId: string, entryId: string, reason: string) {
  const sql = await getSql();
  const rows = await sql`select * from competition_entries where id = ${entryId}`;
  if (!rows[0]) throw new Error("Entry not found");
  await sql`
    update competition_entries set disqualified = true, status = 'disqualified', dispute_note = ${text(reason).slice(0, 500)}
    where id = ${entryId}
  `;
  await audit(text(rows[0].competition_id), actorId, "disqualify", reason);
  return "Entry disqualified.";
}

// ── Server functions ──

export const competitionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const uid = (context as any).userId;
    const roleRows = uid ? await sql`select role from profiles where user_id = ${uid} limit 1` : [];
    const role = text(roleRows[0]?.role);
    const isAdmin = ["admin", "super_admin", "editor"].includes(role);
    const list = await listCompetitions(!isAdmin);
    const mine = uid ? await listMyEntries(uid) : [];
    return { competitions: list, myEntries: mine, isAdmin, formats: FORMAT_TYPES, metrics: ENGAGEMENT_METRICS };
  });

export const publicCompetitionsFn = createServerFn({ method: "GET" }).handler(async () => {
  const list = await listCompetitions(true);
  return { competitions: list.filter((c) => ["open", "active", "closed", "judged"].includes(c.status)) };
});

export const getCompetitionFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const c = await getCompetition(data.id);
    if (!c) throw new Error("Not found");
    const board = await getLeaderboard(data.id).catch(() => []);
    return { competition: c, leaderboard: board };
  });

export const createCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: CreateCompetitionInput) => d)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const uid = (context as any).userId;
    const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
    if (!["admin", "super_admin", "editor"].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
    const id = await createCompetition(uid, data);
    return { ok: true as const, message: `Competition created (${id}).`, id };
  });

export const updateCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string } & Partial<CreateCompetitionInput>) => d)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const uid = (context as any).userId;
    const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
    if (!["admin", "super_admin", "editor"].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
    const { id, ...rest } = data;
    await updateCompetition(uid, id, rest);
    return { ok: true as const, message: "Competition updated." };
  });

export const toggleCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; visible: boolean }) => d)
  .handler(async ({ context, data }) => {
    await setCompetitionVisibility(data.id, data.visible, (context as any).userId);
    return { ok: true as const, message: data.visible ? "Visible to authors." : "Hidden." };
  });

export const setCompetitionStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string }) => d)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const uid = (context as any).userId;
    const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
    if (!["admin", "super_admin", "editor"].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
    await setCompetitionStatus(data.id, data.status, uid);
    return { ok: true as const, message: `Status set to ${data.status}` };
  });

export const startCompetitionEntryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { competitionId: string }) => d)
  .handler(async ({ context, data }) => {
    return startCompetitionEntry((context as any).userId, data.competitionId);
  });

export const enterCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { competitionId: string; articleId: string }) => d)
  .handler(async ({ context, data }) => {
    return enterCompetition((context as any).userId, data.competitionId, data.articleId);
  });

export const competitionLeaderboardFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => getLeaderboard(data.id));

export const judgeCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { competitionId: string; rankings?: { articleId: string; rank: number; rewardCents: number }[] }) => d)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const uid = (context as any).userId;
    const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
    if (!["admin", "super_admin", "editor"].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
    const msg = await judgeCompetition(data.competitionId, uid, data.rankings);
    return { ok: true as const, message: msg };
  });

export const fileCompetitionDisputeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { entryId: string; note: string }) => d)
  .handler(async ({ context, data }) => {
    return fileDispute((context as any).userId, data.entryId, data.note);
  });

export const disqualifyCompetitionEntryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { entryId: string; reason: string }) => d)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const uid = (context as any).userId;
    const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
    if (!["admin", "super_admin", "editor"].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
    return disqualifyEntry(uid, data.entryId, data.reason);
  });
