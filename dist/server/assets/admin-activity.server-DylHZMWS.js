import { a as getSql } from "./db-BSqunP1P.js";
//#region src/lib/news/admin-activity.server.ts
/**
* Live activity for staff: what people are doing across the site (reads, likes, comments,
* saves, follows, shares, reactions, rewards, sign-ups). Each source is read separately,
* so a missing table only removes that source from the feed.
*/
var LIMIT = 120;
var iso = (v) => v ? new Date(v).toISOString() : "";
async function safe(p) {
	try {
		return await p;
	} catch (err) {
		console.error("[activity] source skipped", err);
		return [];
	}
}
async function listActivity() {
	const sql = await getSql();
	const [likes, comments, saves, follows, authorFollows, shares, reactions, rewards, visits, signups] = await Promise.all([
		safe(sql`select user_id as actor, article_id as target, created_at as at from likes order by created_at desc limit ${LIMIT}`),
		safe(sql`select user_id as actor, article_id as target, left(body, 160) as detail, created_at as at from comments where status = 'visible' order by created_at desc limit ${LIMIT}`),
		safe(sql`select user_id as actor, article_id as target, created_at as at from bookmarks order by created_at desc limit ${LIMIT}`),
		safe(sql`select user_id as actor, follow_key as target, follow_type as detail, created_at as at from follows order by created_at desc limit ${LIMIT}`),
		safe(sql`select follower_id as actor, author_id as target, created_at as at from author_follows order by created_at desc limit ${LIMIT}`),
		safe(sql`select coalesce(user_id, '') as actor, article_id as target, channel as detail, created_at as at from share_events order by created_at desc limit ${LIMIT}`),
		safe(sql`select voter_key as actor, article_id as target, reaction as detail, created_at as at from article_reactions order by created_at desc limit ${LIMIT}`),
		safe(sql`select user_id as actor, activity_key as target, amount_cents::text as detail, created_at as at from activity_reward_log order by created_at desc limit ${LIMIT}`),
		safe(sql`select visitor_key as actor, path as target, trim(concat_ws(' ', nullif(city, ''), nullif(country, ''))) as detail, created_at as at from site_visits order by created_at desc limit ${LIMIT}`),
		safe(sql`select id as actor, '' as target, "createdAt" as at from "user" order by "createdAt" desc limit 60`)
	]);
	const raw = [];
	const push = (kind, rows, pick) => {
		for (const r of rows) {
			const extra = pick ? pick(r) : {};
			raw.push({
				idHint: `${kind}-${String(r.actor)}-${String(r.target ?? "")}-${iso(r.at)}`,
				kind,
				at: iso(r.at),
				actorId: String(r.actor ?? ""),
				target: String(extra.target ?? r.target ?? ""),
				detail: String(extra.detail ?? r.detail ?? "")
			});
		}
	};
	push("like", likes);
	push("comment", comments);
	push("save", saves);
	push("follow", follows, (r) => ({ detail: String(r.detail) }));
	push("follow", authorFollows, () => ({ detail: "author" }));
	push("share", shares);
	push("reaction", reactions);
	push("reward", rewards);
	push("visit", visits, (r) => ({ detail: r.detail ? String(r.detail) : "" }));
	push("signup", signups);
	const articleIds = [...new Set(raw.filter((e) => [
		"like",
		"comment",
		"save",
		"share",
		"reaction"
	].includes(e.kind)).map((e) => e.target))].filter(Boolean);
	const actorIds = [...new Set(raw.map((e) => e.actorId))].filter(Boolean);
	const [articles, people] = await Promise.all([articleIds.length ? safe(sql`select id, title from articles where id = any(${articleIds}::text[])`) : Promise.resolve([]), actorIds.length ? safe(sql`select user_id, display_name, handle from profiles where user_id = any(${actorIds}::text[])`) : Promise.resolve([])]);
	const titleOf = new Map(articles.map((a) => [String(a.id), String(a.title || "")]));
	const nameOf = new Map(people.map((p) => [String(p.user_id), String(p.display_name || p.handle || "Member")]));
	return raw.map((e) => ({
		id: e.idHint,
		at: e.at,
		kind: e.kind,
		actorId: e.actorId,
		target: e.kind === "visit" || e.kind === "reward" || e.kind === "follow" ? e.target : titleOf.get(e.target) || e.target,
		targetId: e.target,
		detail: e.kind === "reward" ? `${(Number(e.detail) || 0) / 100}` : e.detail,
		actorName: nameOf.get(e.actorId) || (e.kind === "visit" ? "Visitor" : e.actorId ? "Member" : "Anonymous")
	})).filter((e) => e.at).sort((a, b) => a.at < b.at ? 1 : -1).slice(0, 300);
}
//#endregion
export { listActivity };

//# sourceMappingURL=admin-activity.server-DylHZMWS.js.map