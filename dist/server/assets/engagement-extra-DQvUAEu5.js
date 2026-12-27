import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { a as getSql } from "./db-BSqunP1P.js";
import { t as authMiddleware } from "./middleware-DHYMBJAw.js";
//#region src/lib/news/engagement-extra.ts?tss-serverfn-split
/**
* Magazine-style engagement: breaking news, polls, emoji reactions, RSS helpers.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
var REACTION_TYPES = [
	"like",
	"love",
	"wow",
	"sad",
	"angry",
	"fire"
];
/**
* First photo of a linked story. Accepts a web address (http or https, or a
* protocol-relative one) and an uploaded file (a /uploads/... or /api/media/...
* path, from a phone or computer upload, or from S3).
*/
function storyThumb(raw) {
	let v = raw;
	if (typeof v === "string") try {
		v = JSON.parse(v);
	} catch {
		return "";
	}
	let first = Array.isArray(v) && typeof v[0] === "string" ? v[0].trim() : "";
	if (!first || first.length > 4e3) return "";
	if (first.startsWith("//")) first = `https:${first}`;
	else if (/^(uploads|api)\//i.test(first)) first = `/${first}`;
	if (/^https?:\/\//i.test(first)) return first;
	if (first.startsWith("/") && !first.startsWith("//")) return first;
	return "";
}
async function listBreakingNews(activeOnly = true) {
	const sql = await getSql();
	return (activeOnly ? await sql`select b.*, a.photos as story_photos from breaking_news b left join articles a on b.href = '/story/' || a.slug where b.active = true order by b.sort_order asc, b.created_at desc limit 20` : await sql`select b.*, a.photos as story_photos from breaking_news b left join articles a on b.href = '/story/' || a.slug order by b.sort_order asc, b.created_at desc limit 50`).map((r) => ({
		id: text(r.id),
		title: text(r.title),
		href: text(r.href),
		image: storyThumb(r.story_photos),
		sortOrder: num(r.sort_order),
		active: flag(r.active)
	}));
}
async function isBreakingEnabled() {
	try {
		const rows = await (await getSql())`select breaking_news_enabled from site_settings where id = 1`;
		if (!rows[0] || rows[0].breaking_news_enabled == null) return true;
		return flag(rows[0].breaking_news_enabled);
	} catch {
		return false;
	}
}
async function saveBreakingItem(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	const title = input.title.trim().slice(0, 200);
	if (title.length < 3) throw new Error("Title too short.");
	await sql`
    insert into breaking_news (id, title, href, sort_order, active)
    values (${id}, ${title}, ${input.href.slice(0, 500)}, ${input.sortOrder}, ${Boolean(input.active)})
    on conflict (id) do update set
      title = excluded.title,
      href = excluded.href,
      sort_order = excluded.sort_order,
      active = excluded.active
  `;
	return id;
}
async function deleteBreakingItem(id) {
	await (await getSql())`delete from breaking_news where id = ${id}`;
}
async function listPolls(includeDraft = false) {
	const sql = await getSql();
	const rows = includeDraft ? await sql`select * from polls order by created_at desc limit 30` : await sql`select * from polls where status = 'active' order by created_at desc limit 10`;
	return Promise.all(rows.map(async (r) => {
		const pollId = text(r.id);
		const options = parseOptions(r.options_json);
		const counts = await sql`
        select option_id, count(*)::int as n from poll_votes where poll_id = ${pollId} group by option_id
      `;
		const countMap = {};
		for (const c of counts) countMap[text(c.option_id)] = num(c.n);
		const total = Object.values(countMap).reduce((a, b) => a + b, 0);
		return {
			id: pollId,
			question: text(r.question),
			status: text(r.status),
			endsAt: r.ends_at ? String(r.ends_at) : null,
			options: options.map((o) => ({
				...o,
				votes: countMap[o.id] || 0,
				pct: total ? Math.round((countMap[o.id] || 0) / total * 100) : 0
			})),
			totalVotes: total
		};
	}));
}
function parseOptions(raw) {
	try {
		const v = typeof raw === "string" ? JSON.parse(raw) : raw;
		if (!Array.isArray(v)) return [];
		return v.map((o) => ({
			id: String(o.id || crypto.randomUUID()),
			label: String(o.label || "").slice(0, 120)
		})).filter((o) => o.label);
	} catch {
		return [];
	}
}
async function savePoll(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	const question = input.question.trim().slice(0, 300);
	if (question.length < 5) throw new Error("Question too short.");
	const options = input.options.map((l) => l.trim()).filter(Boolean).slice(0, 8).map((label) => ({
		id: crypto.randomUUID().slice(0, 8),
		label: label.slice(0, 120)
	}));
	if (options.length < 2) throw new Error("Need at least 2 options.");
	const status = [
		"active",
		"closed",
		"draft"
	].includes(input.status) ? input.status : "active";
	const ends = input.endsAt ? input.endsAt : null;
	await sql`
    insert into polls (id, question, options_json, status, ends_at, created_by)
    values (${id}, ${question}, ${JSON.stringify(options)}::jsonb, ${status}, ${ends}, ${input.createdBy || null})
    on conflict (id) do update set
      question = excluded.question,
      options_json = excluded.options_json,
      status = excluded.status,
      ends_at = excluded.ends_at
  `;
	return id;
}
async function votePoll(pollId, optionId, voterKey) {
	const sql = await getSql();
	const polls = await sql`select status, options_json, ends_at from polls where id = ${pollId}`;
	if (!polls[0] || text(polls[0].status) !== "active") throw new Error("Poll not open.");
	if (polls[0].ends_at && new Date(String(polls[0].ends_at)) < /* @__PURE__ */ new Date()) throw new Error("Poll ended.");
	if (!parseOptions(polls[0].options_json).some((o) => o.id === optionId)) throw new Error("Invalid option.");
	const key = voterKey.slice(0, 80) || "anon";
	await sql`
    insert into poll_votes (id, poll_id, option_id, voter_key)
    values (${crypto.randomUUID()}, ${pollId}, ${optionId}, ${key})
    on conflict (poll_id, voter_key) do update set option_id = excluded.option_id
  `;
	return listPolls(false).then((all) => all.find((p) => p.id === pollId));
}
async function getReactionCounts(articleId) {
	const rows = await (await getSql())`
    select reaction, count(*)::int as n from article_reactions
    where article_id = ${articleId} group by reaction
  `;
	const out = {};
	for (const r of REACTION_TYPES) out[r] = 0;
	for (const row of rows) out[text(row.reaction)] = num(row.n);
	return out;
}
async function toggleReaction(articleId, reaction, voterKey) {
	if (!REACTION_TYPES.includes(reaction)) throw new Error("Unknown reaction.");
	const sql = await getSql();
	const key = voterKey.slice(0, 80) || "anon";
	const existing = await sql`
    select id from article_reactions
    where article_id = ${articleId} and voter_key = ${key} and reaction = ${reaction}
  `;
	if (existing[0]) await sql`delete from article_reactions where id = ${text(existing[0].id)}`;
	else await sql`
      insert into article_reactions (id, article_id, reaction, voter_key)
      values (${crypto.randomUUID()}, ${articleId}, ${reaction}, ${key})
      on conflict (article_id, voter_key, reaction) do nothing
    `;
	return getReactionCounts(articleId);
}
var publicBreakingFn_createServerFn_handler = createServerRpc({
	id: "88ca6b71168fb029418322f4cf1eff5687b4457c343b64aafb962f23c8694a94",
	name: "publicBreakingFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => publicBreakingFn.__executeServer(opts));
var publicBreakingFn = createServerFn({ method: "GET" }).handler(publicBreakingFn_createServerFn_handler, async () => {
	if (!await isBreakingEnabled()) return {
		enabled: false,
		items: []
	};
	return {
		enabled: true,
		items: await listBreakingNews(true)
	};
});
var adminBreakingListFn_createServerFn_handler = createServerRpc({
	id: "4607bf865c3454e41f5c5a8ba9c8dcb6de66511c7e5a8ecc2c4ac04e16bf330b",
	name: "adminBreakingListFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => adminBreakingListFn.__executeServer(opts));
var adminBreakingListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminBreakingListFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context.userId);
	return listBreakingNews(false);
});
var adminSaveBreakingFn_createServerFn_handler = createServerRpc({
	id: "66322beb59cd5fa3ed600f7780a7472ab013a82b3deb81bdd3e2ea0ccaa22fbb",
	name: "adminSaveBreakingFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => adminSaveBreakingFn.__executeServer(opts));
var adminSaveBreakingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(adminSaveBreakingFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	await saveBreakingItem(data);
	return "Saved.";
});
var adminDeleteBreakingFn_createServerFn_handler = createServerRpc({
	id: "207249325f4b1fc6a2c4de8291b45b78845dc8f832d5a5b7646ec910d47f965a",
	name: "adminDeleteBreakingFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => adminDeleteBreakingFn.__executeServer(opts));
var adminDeleteBreakingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(adminDeleteBreakingFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	await deleteBreakingItem(data.id);
	return "Deleted.";
});
async function publishBreakingAsStory(input) {
	const sql = await getSql();
	const title = text(input.title).trim().slice(0, 200);
	if (title.length < 3) throw new Error("Headline is too short.");
	const dek = text(input.dek).trim().slice(0, 400);
	const body = text(input.body).trim().slice(0, 2e4) || dek || title;
	const category = text(input.category).trim() || "city";
	const photos = (input.photos || []).filter(Boolean).slice(0, 6);
	const photosJson = JSON.stringify(photos);
	const monetized = input.monetized !== false;
	let storySlug = "";
	let storyId = "";
	const given = text(input.href).trim();
	if (given.startsWith("/story/")) {
		storySlug = given.replace(/^\/story\//, "").split(/[?#]/)[0];
		const existing = await sql`select id, slug, status from articles where slug = ${storySlug} limit 1`;
		if (existing[0]) {
			storyId = text(existing[0].id);
			await sql`
        update articles set
          title = ${title},
          dek = ${dek || text(existing[0].dek || "")},
          body = case when length(${body}) > 20 then ${body} else body end,
          photos = ${photosJson},
          status = 'approved',
          published_at = coalesce(published_at, now()),
          updated_at = now()
        where id = ${storyId}
      `;
		}
	}
	if (!storyId) {
		let slug = title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 72) || "story";
		if ((await sql`select 1 as ok from articles where slug = ${slug}`).length) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
		storyId = crypto.randomUUID();
		storySlug = slug;
		const mins = Math.max(1, Math.round(body.trim().split(/\s+/).filter(Boolean).length / 220));
		await sql`
      insert into articles (
        id, author_id, title, slug, dek, body, category, status, minutes,
        photos, video_url, has_video, word_count, published_at, monetized
      )
      values (
        ${storyId}, ${input.userId}, ${title}, ${slug}, ${dek}, ${body}, ${category},
        'approved', ${mins}, ${photosJson}, '', false,
        ${body.trim().split(/\s+/).filter(Boolean).length}, now(), ${monetized}
      )
    `;
	}
	const href = `/story/${storySlug}`;
	const breakingId = input.breakingId || crypto.randomUUID();
	await sql`
    insert into breaking_news (id, title, href, sort_order, active)
    values (${breakingId}, ${title}, ${href}, ${Number(input.sortOrder) || 0}, ${input.active !== false})
    on conflict (id) do update set
      title = excluded.title,
      href = excluded.href,
      sort_order = excluded.sort_order,
      active = excluded.active
  `;
	return {
		breakingId,
		storySlug,
		storyId
	};
}
var adminPublishBreakingStoryFn_createServerFn_handler = createServerRpc({
	id: "5533cce43bd06c239d553564aa03d3f126df6670701bb0a25fdb233fbe19a53f",
	name: "adminPublishBreakingStoryFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => adminPublishBreakingStoryFn.__executeServer(opts));
var adminPublishBreakingStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(adminPublishBreakingStoryFn_createServerFn_handler, async ({ context, data }) => {
	const userId = context?.user?.id || context?.userId;
	if (!userId) throw new Error("Sign in required");
	const role = text((await (await getSql())`select role from profiles where user_id = ${userId} limit 1`)[0]?.role);
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(role)) throw new Error("Only editors and admins can publish breaking stories.");
	return publishBreakingAsStory({
		...data,
		userId
	});
});
var publicPollsFn_createServerFn_handler = createServerRpc({
	id: "807a412ac32d98181d0afcbab92f172b1e12888132387db6134276b052224ca9",
	name: "publicPollsFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => publicPollsFn.__executeServer(opts));
var publicPollsFn = createServerFn({ method: "GET" }).handler(publicPollsFn_createServerFn_handler, async () => listPolls(false));
var adminSavePollFn_createServerFn_handler = createServerRpc({
	id: "8f63eec49e702d2ec0cc79dbfb1d45abc89701df6993eca0047c7380fc203e70",
	name: "adminSavePollFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => adminSavePollFn.__executeServer(opts));
var adminSavePollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(adminSavePollFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	await savePoll({
		...data,
		createdBy: context.userId
	});
	return "Poll saved.";
});
var votePollFn_createServerFn_handler = createServerRpc({
	id: "6d353db8dc25e46103628f5302b0faf4e53b66362936e517bbfdbe353c2c974e",
	name: "votePollFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => votePollFn.__executeServer(opts));
var votePollFn = createServerFn({ method: "POST" }).validator((input) => input).handler(votePollFn_createServerFn_handler, async ({ data }) => votePoll(data.pollId, data.optionId, data.voterKey));
var reactionCountsFn_createServerFn_handler = createServerRpc({
	id: "e2f485143c4f464a1ed31e391f0ac8a3d8b50df9d6968f395c1d92ed1263137a",
	name: "reactionCountsFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => reactionCountsFn.__executeServer(opts));
var reactionCountsFn = createServerFn({ method: "GET" }).validator((input) => input).handler(reactionCountsFn_createServerFn_handler, async ({ data }) => getReactionCounts(data.articleId));
var toggleReactionFn_createServerFn_handler = createServerRpc({
	id: "3be8f7d09046776db413557d6ac265df9e6b3780f1fcae3a553435a5e41990c5",
	name: "toggleReactionFn",
	filename: "src/lib/news/engagement-extra.ts"
}, (opts) => toggleReactionFn.__executeServer(opts));
var toggleReactionFn = createServerFn({ method: "POST" }).validator((input) => input).handler(toggleReactionFn_createServerFn_handler, async ({ data }) => toggleReaction(data.articleId, data.reaction, data.voterKey));
async function requireAdmin(userId) {
	const role = text((await (await getSql())`select role from profiles where user_id = ${userId}`)[0]?.role);
	if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
}
//#endregion
export { adminBreakingListFn_createServerFn_handler, adminDeleteBreakingFn_createServerFn_handler, adminPublishBreakingStoryFn_createServerFn_handler, adminSaveBreakingFn_createServerFn_handler, adminSavePollFn_createServerFn_handler, publicBreakingFn_createServerFn_handler, publicPollsFn_createServerFn_handler, reactionCountsFn_createServerFn_handler, toggleReactionFn_createServerFn_handler, votePollFn_createServerFn_handler };

//# sourceMappingURL=engagement-extra-DQvUAEu5.js.map