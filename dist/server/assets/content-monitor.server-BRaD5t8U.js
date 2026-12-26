import { a as getSql } from "./db-CQ_dS0bo.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/content-monitor.server.ts
/**
* Content engagement monitor for every user who owns dashboard content.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function id() {
	return randomBytes(12).toString("hex");
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
/** Record an engagement event (public or authed). Owner is resolved when possible. */
async function recordContentEngagement(input) {
	const owner = text(input.ownerUserId);
	if (!owner) return;
	const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const eid = id();
	try {
		await q(`insert into content_engagement_events (id, owner_user_id, content_type, content_id, content_title, event_type, actor_user_id, meta)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`, [
			eid,
			owner,
			text(input.contentType).slice(0, 40),
			text(input.contentId).slice(0, 80),
			text(input.contentTitle).slice(0, 200),
			text(input.eventType).slice(0, 40),
			text(input.actorUserId) || null,
			text(input.meta).slice(0, 500)
		]);
		const col = input.eventType === "like" ? "likes" : input.eventType === "comment" ? "comments" : input.eventType === "share" ? "shares" : input.eventType === "click" || input.eventType === "unlock" || input.eventType === "apply" ? "clicks" : input.eventType === "reaction" ? "reactions" : "views";
		const rid = id();
		await q(`insert into content_engagement_daily (id, owner_user_id, content_type, content_id, day, ${col})
       values ($1,$2,$3,$4,$5::date, 1)
       on conflict (owner_user_id, content_type, content_id, day)
       do update set ${col} = content_engagement_daily.${col} + 1`, [
			rid,
			owner,
			text(input.contentType).slice(0, 40),
			text(input.contentId).slice(0, 80),
			day
		]);
	} catch {}
}
async function recordContentEngagementFn(data) {
	let owner = text(data.ownerUserId);
	if (!owner && data.contentType === "article") try {
		owner = text((await q(`select user_id from articles a join profiles p on p.id = a.author_id or p.user_id = a.author_id
           where a.id = $1 or a.slug = $1 limit 1`, [data.contentId]))[0]?.user_id);
	} catch {
		try {
			owner = text((await q(`select author_id as user_id from articles where id = $1 or slug = $1 limit 1`, [data.contentId]))[0]?.user_id);
		} catch {}
	}
	await recordContentEngagement({
		...data,
		ownerUserId: owner,
		actorUserId: void 0
	});
	return { ok: true };
}
async function myContentMonitorFn(userId, data = {}) {
	if (!userId) throw new Error("Sign in required");
	const days = Math.min(90, Math.max(1, num(data.days) || 30));
	let totals = {
		views: 0,
		likes: 0,
		comments: 0,
		shares: 0,
		clicks: 0,
		reactions: 0
	};
	let items = [];
	let series = [];
	let recent = [];
	try {
		const agg = await q(`select content_type, content_id,
                sum(views)::int as views, sum(likes)::int as likes, sum(comments)::int as comments,
                sum(shares)::int as shares, sum(clicks)::int as clicks, sum(reactions)::int as reactions
         from content_engagement_daily
         where owner_user_id = $1 and day >= (current_date - $2::int)
           and ($3 = '' or content_type = $3)
         group by content_type, content_id
         order by (sum(views)+sum(likes)+sum(comments)+sum(shares)+sum(clicks)+sum(reactions)) desc
         limit 50`, [
			userId,
			days,
			data.contentType ? text(data.contentType) : ""
		]);
		for (const r of agg) {
			const views = num(r.views);
			const likes = num(r.likes);
			const comments = num(r.comments);
			const shares = num(r.shares);
			const clicks = num(r.clicks);
			const reactions = num(r.reactions);
			totals.views += views;
			totals.likes += likes;
			totals.comments += comments;
			totals.shares += shares;
			totals.clicks += clicks;
			totals.reactions += reactions;
			items.push({
				contentType: text(r.content_type),
				contentId: text(r.content_id),
				title: "",
				views,
				likes,
				comments,
				shares,
				clicks,
				reactions,
				total: views + likes + comments + shares + clicks + reactions
			});
		}
		for (const it of items) it.title = text((await q(`select content_title from content_engagement_events
           where owner_user_id = $1 and content_type = $2 and content_id = $3 and coalesce(content_title,'') <> ''
           order by created_at desc limit 1`, [
			userId,
			it.contentType,
			it.contentId
		]).catch(() => []))[0]?.content_title) || `${it.contentType} · ${it.contentId.slice(0, 12)}`;
		series = await q(`select day::text as day,
                sum(views)::int as views,
                (sum(likes)+sum(comments)+sum(shares)+sum(clicks)+sum(reactions))::int as engagement
         from content_engagement_daily
         where owner_user_id = $1 and day >= (current_date - $2::int)
         group by day order by day asc`, [userId, days]);
		recent = await q(`select content_type, content_id, content_title, event_type, created_at
         from content_engagement_events
         where owner_user_id = $1
         order by created_at desc limit 40`, [userId]);
	} catch {}
	if (!items.length) {
		try {
			const arts = await q(`select a.id, a.slug, a.title,
                  coalesce(a.view_count,0)::int as views,
                  coalesce(a.like_count,0)::int as likes,
                  coalesce(a.comment_count,0)::int as comments
           from articles a
           left join profiles p on p.id = a.author_id or p.user_id = a.author_id
           where p.user_id = $1 or a.author_id = $1
           order by a.published_on desc nulls last limit 30`, [userId]).catch(() => []);
			for (const a of arts) {
				items.push({
					contentType: "article",
					contentId: text(a.slug || a.id),
					title: text(a.title),
					views: num(a.views),
					likes: num(a.likes),
					comments: num(a.comments),
					shares: 0,
					clicks: 0,
					reactions: 0,
					total: num(a.views) + num(a.likes) + num(a.comments)
				});
				totals.views += num(a.views);
				totals.likes += num(a.likes);
				totals.comments += num(a.comments);
			}
		} catch {}
		try {
			const hb = await q(`select id, title, coalesce(likes,0)::int as likes, coalesce(comments_count,0)::int as comments
           from heartbridge_requests where user_id = $1 order by created_at desc limit 20`, [userId]).catch(() => q(`select id, title, coalesce(likes,0)::int as likes, coalesce(comments_count,0)::int as comments
             from heartbridge_stories where author_id = $1 order by created_at desc limit 20`, [userId]).catch(() => []));
			for (const h of hb) {
				items.push({
					contentType: "heartbridge",
					contentId: text(h.id),
					title: text(h.title),
					views: 0,
					likes: num(h.likes),
					comments: num(h.comments),
					shares: 0,
					clicks: 0,
					reactions: 0,
					total: num(h.likes) + num(h.comments)
				});
				totals.likes += num(h.likes);
				totals.comments += num(h.comments);
			}
		} catch {}
	}
	return {
		days,
		totals,
		items,
		series,
		recent,
		generatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
/** Earnings series + calendar events for dashboards */
async function myDashboardAnalyticsFn(userId, data = {}) {
	if (!userId) throw new Error("Sign in required");
	const days = Math.min(90, Math.max(7, num(data.days) || 30));
	const monitor = await myContentMonitorFn(userId, { days });
	let earningsSeries = [];
	let totalEarnedCents = 0;
	let balanceCents = 0;
	let calendarEvents = [];
	try {
		const ledger = await q(`select created_at::date::text as day, coalesce(amount_cents, amount, 0)::int as cents, coalesce(label, type, 'earn') as label
         from earnings_ledger where user_id = $1 and created_at >= (current_date - $2::int)
         order by created_at`, [userId, days]).catch(() => q(`select created_on::text as day, coalesce(amount, 0)::int as cents, coalesce(note, 'earn') as label
           from writer_earnings where user_id = $1
           order by created_on desc limit 90`, [userId]).catch(() => []));
		const byDay = /* @__PURE__ */ new Map();
		for (const r of ledger) {
			const day = String(r.day).slice(0, 10);
			const c = num(r.cents);
			byDay.set(day, (byDay.get(day) || 0) + c);
			totalEarnedCents += c;
			calendarEvents.push({
				date: day,
				label: `${text(r.label)} +${(c / 100).toFixed(2)}`,
				kind: "earning"
			});
		}
		earningsSeries = [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([day, cents]) => ({
			day,
			cents
		}));
	} catch {}
	try {
		balanceCents = num((await q(`select coalesce(balance_cents, balance, 0)::int as b from profiles where user_id = $1 or id = $1 limit 1`, [userId]))[0]?.b);
	} catch {}
	try {
		const pays = await q(`select created_at::date::text as day, coalesce(amount_cents, amount, 0)::int as cents, status
         from payouts where user_id = $1 order by created_at desc limit 40`, [userId]).catch(() => []);
		for (const p of pays) calendarEvents.push({
			date: String(p.day).slice(0, 10),
			label: `Payout ${(num(p.cents) / 100).toFixed(2)} (${text(p.status)})`,
			kind: "payout"
		});
	} catch {}
	for (const s of monitor.series || []) {
		const day = String(s.day).slice(0, 10);
		const eng = num(s.engagement) + num(s.views);
		if (eng > 0) calendarEvents.push({
			date: day,
			label: `Engagement activity: ${eng}`,
			kind: "engagement"
		});
	}
	return {
		monitor,
		earningsSeries,
		totalEarnedCents,
		balanceCents,
		calendarEvents,
		isEarner: totalEarnedCents > 0 || balanceCents > 0 || earningsSeries.length > 0
	};
}
//#endregion
export { myContentMonitorFn, myDashboardAnalyticsFn, recordContentEngagement, recordContentEngagementFn };

//# sourceMappingURL=content-monitor.server-BRaD5t8U.js.map