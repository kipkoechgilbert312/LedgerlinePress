import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DQZhupqQ.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/competitions.ts?tss-serverfn-split
/**
* LedgerlinePress Author Competitions
* -----------------------------------
* Competitive author challenges with locked topic/category, engagement ranking,
* configurable prize pools (1–20 places), and audit trail.
*
* Financial rule: competition prizes are recorded as kind `competition_prize`
* (separate author-reward expense), never as advertising revenue.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function asJsonArray(v) {
	if (Array.isArray(v)) return v;
	if (typeof v === "string") try {
		const p = JSON.parse(v);
		return Array.isArray(p) ? p : [];
	} catch {
		return [];
	}
	return [];
}
function asJsonObj(v) {
	if (v && typeof v === "object" && !Array.isArray(v)) return v;
	if (typeof v === "string") try {
		const p = JSON.parse(v);
		return p && typeof p === "object" ? p : {};
	} catch {
		return {};
	}
	return {};
}
var ENGAGEMENT_METRICS = [
	{
		key: "views",
		label: "Qualified article views"
	},
	{
		key: "unique_readers",
		label: "Unique readers (proxy via views)"
	},
	{
		key: "likes",
		label: "Likes and reactions"
	},
	{
		key: "comments",
		label: "Comments"
	},
	{
		key: "shares",
		label: "Shares"
	},
	{
		key: "bookmarks",
		label: "Bookmarks"
	},
	{
		key: "combined",
		label: "Combined engagement score"
	}
];
var FORMAT_TYPES = [
	{
		key: "general",
		label: "General challenge"
	},
	{
		key: "daily",
		label: "Daily Writing Challenge"
	},
	{
		key: "weekly",
		label: "Weekly Author Challenge"
	},
	{
		key: "monthly",
		label: "Monthly Journalism Competition"
	},
	{
		key: "breaking",
		label: "Breaking News Challenge"
	},
	{
		key: "business",
		label: "Business Reporting Challenge"
	},
	{
		key: "entertainment",
		label: "Entertainment Writing Challenge"
	},
	{
		key: "community",
		label: "Community Storytelling Challenge"
	},
	{
		key: "investigative",
		label: "Investigative Reporting Challenge"
	},
	{
		key: "hope",
		label: "Hope Stories Challenge"
	},
	{
		key: "technology",
		label: "Technology Innovation Challenge"
	}
];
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
		`alter table competitions add column if not exists updated_at timestamptz not null default now()`
	]) try {
		await sql.unsafe?.(stmt);
	} catch {}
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
		`alter table competition_entries add column if not exists dispute_note text not null default ''`
	]) try {
		await sql.unsafe?.(stmt);
	} catch {}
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
async function audit(competitionId, actorId, action, detail) {
	await (await getSql())`
    insert into competition_audit_log (id, competition_id, actor_id, action, detail)
    values (${crypto.randomUUID()}, ${competitionId}, ${actorId}, ${action}, ${detail.slice(0, 800)})
  `.catch(() => null);
}
function mapComp(r) {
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
		prizeDistribution: asJsonArray(r.prize_distribution).map((p) => ({
			place: num(p.place),
			cents: num(p.cents),
			label: text(p.label) || void 0
		})),
		minViews: num(r.min_views),
		minEngagement: num(r.min_engagement),
		maxParticipants: num(r.max_participants),
		requireImages: Math.min(3, Math.max(1, num(r.require_images) || 2)),
		formatType: text(r.format_type) || "general",
		rulesMd: text(r.rules_md)
	};
}
function defaultPrizeDistribution(poolCents, maxWinners) {
	const n = Math.min(20, Math.max(1, maxWinners));
	const weights = [];
	for (let i = 0; i < n; i++) weights.push(Math.max(1, n - i));
	const sum = weights.reduce((a, b) => a + b, 0) || 1;
	let allocated = 0;
	return weights.map((w, i) => {
		const cents = i === n - 1 ? Math.max(0, poolCents - allocated) : Math.floor(poolCents * w / sum);
		allocated += cents;
		return {
			place: i + 1,
			cents,
			label: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} Place`
		};
	});
}
async function listCompetitions(forAuthors = false) {
	await ensureSchema();
	const sql = await getSql();
	return (forAuthors ? await sql`
        select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count
        from competitions c
        where c.visible_to_authors = true
          and c.status in ('open', 'active', 'closed', 'judged', 'scheduled')
        order by c.created_at desc
      ` : await sql`
        select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count
        from competitions c
        order by c.created_at desc
      `).map(mapComp);
}
async function getCompetition(id) {
	await ensureSchema();
	const rows = await (await getSql())`
    select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count
    from competitions c where c.id = ${id} limit 1
  `;
	return rows[0] ? mapComp(rows[0]) : null;
}
async function createCompetition(actorId, input) {
	await ensureSchema();
	const sql = await getSql();
	const id = crypto.randomUUID();
	const maxW = Math.min(20, Math.max(1, num(input.maxWinners) || 3));
	const pool = Math.max(0, num(input.rewardCents));
	const dist = input.prizeDistribution && input.prizeDistribution.length ? input.prizeDistribution : defaultPrizeDistribution(pool, maxW);
	if (dist.reduce((a, p) => a + num(p.cents), 0) > pool + 1) throw new Error("Prize distribution exceeds total prize pool.");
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
      ${text(input.description).slice(0, 4e3)},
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
      ${text(input.rulesMd).slice(0, 8e3)}
    )
  `;
	await audit(id, actorId, "create", `Created competition ${text(input.title)}`);
	return id;
}
async function updateCompetition(actorId, id, input) {
	await ensureSchema();
	const sql = await getSql();
	const cur = await getCompetition(id);
	if (!cur) throw new Error("Competition not found");
	const pool = input.rewardCents != null ? Math.max(0, num(input.rewardCents)) : cur.rewardCents;
	const maxW = input.maxWinners != null ? Math.min(20, Math.max(1, num(input.maxWinners))) : cur.maxWinners;
	const dist = input.prizeDistribution != null ? input.prizeDistribution : cur.prizeDistribution;
	if (dist.length) {
		if (dist.reduce((a, p) => a + num(p.cents), 0) > pool + 1) throw new Error("Prize distribution exceeds total prize pool.");
	}
	await sql`
    update competitions set
      title = ${input.title != null ? text(input.title).slice(0, 160) : cur.title},
      description = ${input.description != null ? text(input.description).slice(0, 4e3) : cur.description},
      topic = ${input.topic != null ? text(input.topic).slice(0, 240) : cur.topic},
      category = ${input.category != null ? text(input.category).slice(0, 80) : cur.category},
      featured_image = ${input.featuredImage != null ? text(input.featuredImage).slice(0, 500) : cur.featuredImage},
      reward_cents = ${pool},
      max_winners = ${maxW},
      status = ${input.status != null ? text(input.status) : cur.status},
      starts_at = ${input.startsAt !== void 0 ? input.startsAt || null : cur.startsAt},
      ends_at = ${input.endsAt !== void 0 ? input.endsAt || null : cur.endsAt},
      visible_to_authors = ${input.visibleToAuthors != null ? Boolean(input.visibleToAuthors) : cur.visibleToAuthors},
      engagement_metric = ${input.engagementMetric != null ? text(input.engagementMetric) : cur.engagementMetric},
      engagement_weights = ${JSON.stringify(input.engagementWeights != null ? input.engagementWeights : cur.engagementWeights)}::jsonb,
      prize_distribution = ${JSON.stringify(dist)}::jsonb,
      min_views = ${input.minViews != null ? Math.max(0, num(input.minViews)) : cur.minViews},
      min_engagement = ${input.minEngagement != null ? Math.max(0, num(input.minEngagement)) : cur.minEngagement},
      max_participants = ${input.maxParticipants != null ? Math.max(0, num(input.maxParticipants)) : cur.maxParticipants},
      require_images = ${input.requireImages != null ? Math.min(3, Math.max(1, num(input.requireImages))) : cur.requireImages},
      format_type = ${input.formatType != null ? text(input.formatType) : cur.formatType},
      rules_md = ${input.rulesMd != null ? text(input.rulesMd).slice(0, 8e3) : cur.rulesMd},
      updated_at = now()
    where id = ${id}
  `;
	await audit(id, actorId, "update", `Updated competition settings`);
	return getCompetition(id);
}
async function setCompetitionVisibility(id, visible, actorId) {
	await (await getSql())`update competitions set visible_to_authors = ${visible}, updated_at = now() where id = ${id}`;
	await audit(id, actorId || null, "visibility", visible ? "Visible to authors" : "Hidden from authors");
}
async function setCompetitionStatus(id, status, actorId) {
	if (!(/* @__PURE__ */ new Set([
		"draft",
		"scheduled",
		"open",
		"active",
		"closed",
		"judged"
	])).has(status)) throw new Error("Invalid status");
	await (await getSql())`update competitions set status = ${status}, updated_at = now() where id = ${id}`;
	await audit(id, actorId || null, "status", `Status → ${status}`);
}
async function startCompetitionEntry(userId, competitionId) {
	await ensureSchema();
	const sql = await getSql();
	const comp = await getCompetition(competitionId);
	if (!comp) throw new Error("Competition not found");
	if (!comp.visibleToAuthors) throw new Error("Competition is not open to authors");
	if (![
		"open",
		"active",
		"scheduled"
	].includes(comp.status)) throw new Error("Competition is not accepting entries");
	if (comp.endsAt && new Date(comp.endsAt).getTime() < Date.now()) throw new Error("Competition deadline has passed");
	const existing = await sql`
    select id from competition_entries where competition_id = ${competitionId} and user_id = ${userId} limit 1
  `;
	if (existing[0]) return {
		articleId: text((await sql`select article_id from competition_entries where id = ${text(existing[0].id)}`)[0]?.article_id),
		title: comp.topic || comp.title,
		category: comp.category || "general",
		requireImages: comp.requireImages
	};
	if (comp.maxParticipants > 0 && comp.entryCount >= comp.maxParticipants) throw new Error("This competition has reached the maximum number of participants");
	const articleId = crypto.randomUUID();
	const title = (comp.topic || comp.title).slice(0, 200);
	const category = (comp.category || "general").slice(0, 80);
	await sql`
    insert into articles (id, slug, title, dek, body, category, status, author_id, photos, created_at, updated_at)
    values (
      ${articleId}, ${`comp-${competitionId.slice(0, 8)}-${articleId.slice(0, 8)}`}, ${title}, ${""}, ${""}, ${category}, 'draft', ${userId},
      ${JSON.stringify([])}::jsonb, now(), now()
    )
  `;
	await sql`
    insert into competition_entries (id, competition_id, article_id, user_id, status)
    values (${crypto.randomUUID()}, ${competitionId}, ${articleId}, ${userId}, 'draft')
  `;
	await audit(competitionId, userId, "start_entry", `Author started entry ${articleId}`);
	return {
		articleId,
		title,
		category,
		requireImages: comp.requireImages
	};
}
async function enterCompetition(userId, competitionId, articleId) {
	await ensureSchema();
	const sql = await getSql();
	const comp = await getCompetition(competitionId);
	if (!comp) throw new Error("Competition not found");
	if (!["open", "active"].includes(comp.status)) throw new Error("Competition is not open");
	if (comp.endsAt && new Date(comp.endsAt).getTime() < Date.now()) throw new Error("Competition deadline has passed");
	const art = await sql`select author_id, status, title, category, photos from articles where id = ${articleId}`;
	if (!art[0] || text(art[0].author_id) !== userId) throw new Error("Not your article");
	const st = text(art[0].status);
	if (![
		"approved",
		"published",
		"live"
	].includes(st)) throw new Error("Article must be approved and published to compete");
	const lockedTitle = (comp.topic || comp.title).trim().toLowerCase();
	if (text(art[0].title).trim().toLowerCase() !== lockedTitle) throw new Error("Article title must match the competition topic exactly (locked title)");
	if (comp.category && text(art[0].category).toLowerCase() !== text(comp.category).toLowerCase()) throw new Error("Article category must match the competition category");
	let photos = [];
	try {
		photos = Array.isArray(art[0].photos) ? art[0].photos : JSON.parse(String(art[0].photos || "[]"));
	} catch {
		photos = [];
	}
	if (photos.length < comp.requireImages) throw new Error(`This competition requires at least ${comp.requireImages} images`);
	if (comp.maxParticipants > 0 && comp.entryCount >= comp.maxParticipants) {
		if (!(await sql`select id from competition_entries where competition_id = ${competitionId} and user_id = ${userId}`)[0]) throw new Error("Maximum participants reached");
	}
	await sql`
    insert into competition_entries (id, competition_id, article_id, user_id, status)
    values (${crypto.randomUUID()}, ${competitionId}, ${articleId}, ${userId}, 'eligible')
    on conflict (competition_id, article_id) do update set status = 'eligible'
  `;
	await audit(competitionId, userId, "enter", `Entered with article ${articleId}`);
	return "Entered competition.";
}
function scoreArticle(metric, weights, row) {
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
	const w = {
		views: weights.views ?? 1,
		likes: weights.likes ?? 2,
		comments: weights.comments ?? 3,
		shares: weights.shares ?? 4,
		bookmarks: weights.bookmarks ?? 2
	};
	return views * w.views + likes * w.likes + comments * w.comments + shares * w.shares + bookmarks * w.bookmarks;
}
async function recalculateCompetitionScores(competitionId) {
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
	const scored = [];
	for (const r of rows) {
		const artStatus = text(r.article_status);
		let status = text(r.status) || "submitted";
		let score = 0;
		if ([
			"approved",
			"published",
			"live"
		].includes(artStatus)) {
			status = "eligible";
			score = scoreArticle(comp.engagementMetric, comp.engagementWeights, r);
			if (num(r.views) < comp.minViews) status = "below_threshold";
			if (score < comp.minEngagement && comp.minEngagement > 0) status = "below_threshold";
		} else if (["rejected", "deleted"].includes(artStatus)) {
			status = "ineligible";
			score = 0;
		} else status = "pending_review";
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
			shares: num(r.shares)
		});
	}
	scored.sort((a, b) => b.score - a.score);
	return scored;
}
async function getLeaderboard(competitionId) {
	return recalculateCompetitionScores(competitionId);
}
async function judgeCompetition(competitionId, actorId, rankings) {
	await ensureSchema();
	const sql = await getSql();
	const comp = await getCompetition(competitionId);
	if (!comp) throw new Error("Competition not found");
	let board = rankings;
	if (!board || !board.length) {
		const eligible = (await recalculateCompetitionScores(competitionId)).filter((e) => e.status === "eligible");
		const dist = comp.prizeDistribution.length ? comp.prizeDistribution : defaultPrizeDistribution(comp.rewardCents, comp.maxWinners);
		board = eligible.slice(0, comp.maxWinners).map((e, i) => ({
			articleId: e.articleId,
			rank: i + 1,
			rewardCents: dist.find((d) => d.place === i + 1)?.cents ?? 0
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
async function listMyEntries(userId) {
	await ensureSchema();
	return (await (await getSql())`
    select e.*, c.title as competition_title, c.topic, c.status as competition_status,
           c.ends_at, c.reward_cents as pool_cents, a.title as article_title, a.slug, a.status as article_status
    from competition_entries e
    join competitions c on c.id = e.competition_id
    left join articles a on a.id = e.article_id
    where e.user_id = ${userId}
    order by e.created_at desc
  `).map((r) => ({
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
		status: text(r.status)
	}));
}
async function fileDispute(userId, entryId, note) {
	const sql = await getSql();
	const rows = await sql`select * from competition_entries where id = ${entryId} and user_id = ${userId}`;
	if (!rows[0]) throw new Error("Entry not found");
	await sql`
    update competition_entries set dispute_note = ${text(note).slice(0, 1e3)}
    where id = ${entryId}
  `;
	await audit(text(rows[0].competition_id), userId, "dispute", text(note).slice(0, 200));
	return "Dispute recorded for review.";
}
async function disqualifyEntry(actorId, entryId, reason) {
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
var competitionsFn_createServerFn_handler = createServerRpc({
	id: "919a7143681c835675e96aa3867f158ef6702b6e50c704ebfd50efb6bdcb0146",
	name: "competitionsFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => competitionsFn.__executeServer(opts));
var competitionsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(competitionsFn_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const uid = context.userId;
	const role = text((uid ? await sql`select role from profiles where user_id = ${uid} limit 1` : [])[0]?.role);
	const isAdmin = [
		"admin",
		"super_admin",
		"editor"
	].includes(role);
	return {
		competitions: await listCompetitions(!isAdmin),
		myEntries: uid ? await listMyEntries(uid) : [],
		isAdmin,
		formats: FORMAT_TYPES,
		metrics: ENGAGEMENT_METRICS
	};
});
var publicCompetitionsFn_createServerFn_handler = createServerRpc({
	id: "da5f78e2d2523715ead985c8a445cc64da04a0740ae0650d0c8cd1839469c371",
	name: "publicCompetitionsFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => publicCompetitionsFn.__executeServer(opts));
var publicCompetitionsFn = createServerFn({ method: "GET" }).handler(publicCompetitionsFn_createServerFn_handler, async () => {
	return { competitions: (await listCompetitions(true)).filter((c) => [
		"open",
		"active",
		"closed",
		"judged"
	].includes(c.status)) };
});
var getCompetitionFn_createServerFn_handler = createServerRpc({
	id: "4ca343357ccfab98d309b2ae262e7ca90480f7df9e1143b353f11ba742624016",
	name: "getCompetitionFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => getCompetitionFn.__executeServer(opts));
var getCompetitionFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCompetitionFn_createServerFn_handler, async ({ data }) => {
	const c = await getCompetition(data.id);
	if (!c) throw new Error("Not found");
	return {
		competition: c,
		leaderboard: await getLeaderboard(data.id).catch(() => [])
	};
});
var createCompetitionFn_createServerFn_handler = createServerRpc({
	id: "5b41658e630e7c48851533c792c9d9fb01f1ec8cae9f91ec8420a998a81f109e",
	name: "createCompetitionFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => createCompetitionFn.__executeServer(opts));
var createCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createCompetitionFn_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const uid = context.userId;
	const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
	const id = await createCompetition(uid, data);
	return {
		ok: true,
		message: `Competition created (${id}).`,
		id
	};
});
var updateCompetitionFn_createServerFn_handler = createServerRpc({
	id: "4e601503db0c114f9906314427deb138f04521ec2a7ebb8193f3453c77b48bb7",
	name: "updateCompetitionFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => updateCompetitionFn.__executeServer(opts));
var updateCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(updateCompetitionFn_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const uid = context.userId;
	const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
	const { id, ...rest } = data;
	await updateCompetition(uid, id, rest);
	return {
		ok: true,
		message: "Competition updated."
	};
});
var toggleCompetitionFn_createServerFn_handler = createServerRpc({
	id: "8583fa21001ca20b40794a2b03a57cbf33fad8549c08bfca4592173177dd810a",
	name: "toggleCompetitionFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => toggleCompetitionFn.__executeServer(opts));
var toggleCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(toggleCompetitionFn_createServerFn_handler, async ({ context, data }) => {
	await setCompetitionVisibility(data.id, data.visible, context.userId);
	return {
		ok: true,
		message: data.visible ? "Visible to authors." : "Hidden."
	};
});
var setCompetitionStatusFn_createServerFn_handler = createServerRpc({
	id: "885fc0c951cac46b3d660f411f79b93215a302a10d79e77807ffe59250a4f780",
	name: "setCompetitionStatusFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => setCompetitionStatusFn.__executeServer(opts));
var setCompetitionStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setCompetitionStatusFn_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const uid = context.userId;
	const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
	await setCompetitionStatus(data.id, data.status, uid);
	return {
		ok: true,
		message: `Status set to ${data.status}`
	};
});
var startCompetitionEntryFn_createServerFn_handler = createServerRpc({
	id: "90d23e53129563ac0bd425a151c78fc6c9707ffa91b7084633e45a0c6abbadde",
	name: "startCompetitionEntryFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => startCompetitionEntryFn.__executeServer(opts));
var startCompetitionEntryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(startCompetitionEntryFn_createServerFn_handler, async ({ context, data }) => {
	return startCompetitionEntry(context.userId, data.competitionId);
});
var enterCompetitionFn_createServerFn_handler = createServerRpc({
	id: "8306a35d5f77aa700c1aec93f0ea0132efc49b793d552cb6e67fc680a0d527c1",
	name: "enterCompetitionFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => enterCompetitionFn.__executeServer(opts));
var enterCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(enterCompetitionFn_createServerFn_handler, async ({ context, data }) => {
	return enterCompetition(context.userId, data.competitionId, data.articleId);
});
var competitionLeaderboardFn_createServerFn_handler = createServerRpc({
	id: "1ecbebd7c54e26faf2ce721059e170a3319fbc5af14ee3169d97e45dba597e1f",
	name: "competitionLeaderboardFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => competitionLeaderboardFn.__executeServer(opts));
var competitionLeaderboardFn = createServerFn({ method: "GET" }).validator((d) => d).handler(competitionLeaderboardFn_createServerFn_handler, async ({ data }) => getLeaderboard(data.id));
var judgeCompetitionFn_createServerFn_handler = createServerRpc({
	id: "714ba8d634af7c825a45154510dd53422d5f95fdbdac5d5d8e502ab350ebc5fc",
	name: "judgeCompetitionFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => judgeCompetitionFn.__executeServer(opts));
var judgeCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(judgeCompetitionFn_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const uid = context.userId;
	const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
	return {
		ok: true,
		message: await judgeCompetition(data.competitionId, uid, data.rankings)
	};
});
var fileCompetitionDisputeFn_createServerFn_handler = createServerRpc({
	id: "6734a35c63f2bad9ae8e022dfb66147df69a6f4da2b94a6026a87caae18a7e2b",
	name: "fileCompetitionDisputeFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => fileCompetitionDisputeFn.__executeServer(opts));
var fileCompetitionDisputeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(fileCompetitionDisputeFn_createServerFn_handler, async ({ context, data }) => {
	return fileDispute(context.userId, data.entryId, data.note);
});
var disqualifyCompetitionEntryFn_createServerFn_handler = createServerRpc({
	id: "fe5cb263834d8e99d77c40e5afc3b746f0d97704844be071879c0615a1112108",
	name: "disqualifyCompetitionEntryFn",
	filename: "src/lib/news/competitions.ts"
}, (opts) => disqualifyCompetitionEntryFn.__executeServer(opts));
var disqualifyCompetitionEntryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(disqualifyCompetitionEntryFn_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const uid = context.userId;
	const roleRows = await sql`select role from profiles where user_id = ${uid} limit 1`;
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(text(roleRows[0]?.role))) throw new Error("Staff only");
	return disqualifyEntry(uid, data.entryId, data.reason);
});
//#endregion
export { competitionLeaderboardFn_createServerFn_handler, competitionsFn_createServerFn_handler, createCompetitionFn_createServerFn_handler, disqualifyCompetitionEntryFn_createServerFn_handler, enterCompetitionFn_createServerFn_handler, fileCompetitionDisputeFn_createServerFn_handler, getCompetitionFn_createServerFn_handler, judgeCompetitionFn_createServerFn_handler, publicCompetitionsFn_createServerFn_handler, setCompetitionStatusFn_createServerFn_handler, startCompetitionEntryFn_createServerFn_handler, toggleCompetitionFn_createServerFn_handler, updateCompetitionFn_createServerFn_handler };

//# sourceMappingURL=competitions-fDbJXbOr.js.map