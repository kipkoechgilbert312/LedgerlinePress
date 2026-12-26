import { r as getDb } from "./db-CQ_dS0bo.js";
//#region src/lib/news/election-polls.server.ts
/**
* Election-style polls: admin creates, users vote once (account + fingerprint),
* pay token for results, geo breakdown, auto winner + celebration.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
function userIdOf(context) {
	return context?.user?.id || context?.session?.userId || null;
}
function isStaff(context) {
	const u = context?.user;
	if (!u) return false;
	return !!(u.isStaff || u.role === "admin" || u.role === "editor" || u.role === "staff");
}
/** Close expired polls and announce winners */
async function settleExpiredPolls() {
	const expired = await q(`select id from election_polls
     where status = 'active' and ends_at is not null and ends_at <= now()`);
	for (const row of expired) await announceWinner(String(row.id));
}
async function announceWinner(pollId) {
	const winnerId = (await q(`select id, vote_count from election_poll_options where poll_id = $1 order by vote_count desc, sort_order`, [pollId]))[0]?.id || "";
	const poll = await q1(`select celebration_days, public_results_delay_hours, sitewide_celebration
     from election_polls where id = $1`, [pollId]);
	const days = Number(poll?.celebration_days || 3);
	const delayHours = Number(poll?.public_results_delay_hours ?? 24);
	await q(`update election_polls set
       status = 'closed',
       winner_option_id = $2,
       winner_announced_at = coalesce(winner_announced_at, now()),
       celebration_until = coalesce(celebration_until, now() + ($3 || ' days')::interval),
       public_results_at = coalesce(
         public_results_at,
         now() + ($4 || ' hours')::interval
       ),
       sitewide_celebration = coalesce(sitewide_celebration, true),
       updated_at = now()
     where id = $1`, [
		pollId,
		winnerId,
		String(days),
		String(delayHours)
	]);
}
async function optionsForPoll(pollId, withCounts) {
	const rows = await q(`select * from election_poll_options where poll_id = $1 order by sort_order, label`, [pollId]);
	const total = rows.reduce((s, r) => s + Number(r.vote_count || 0), 0);
	return rows.map((r) => {
		const votes = Number(r.vote_count || 0);
		return {
			id: r.id,
			label: r.label,
			party: r.party,
			partyColor: r.party_color || "",
			imageUrl: r.image_url,
			bio: r.bio,
			sortOrder: r.sort_order,
			votes: withCounts ? votes : null,
			pct: withCounts && total > 0 ? Math.round(votes / total * 1e3) / 10 : null
		};
	});
}
async function hasUnlock(pollId, userId) {
	if (!userId) return false;
	return !!await q1(`select id from election_poll_unlocks where poll_id = $1 and user_id = $2 and status = 'paid'`, [pollId, userId]);
}
async function myVote(pollId, userId) {
	if (!userId) return null;
	return q1(`select option_id, county, constituency, created_at from election_poll_votes
     where poll_id = $1 and user_id = $2`, [pollId, userId]);
}
function serializePoll(p, opts, extras = {}) {
	const celebrating = p.celebration_until && new Date(p.celebration_until) > /* @__PURE__ */ new Date() && p.status === "closed" && p.sitewide_celebration !== false;
	const publicResultsReady = p.public_results_at && new Date(p.public_results_at) <= /* @__PURE__ */ new Date();
	return {
		id: p.id,
		title: p.title,
		question: p.question,
		description: p.description,
		status: p.status,
		startsAt: p.starts_at,
		endsAt: p.ends_at,
		resultsPriceCents: Number(p.results_price_cents || 0),
		currency: p.currency || "KES",
		totalVotes: Number(p.total_votes || 0),
		winnerOptionId: p.winner_option_id || "",
		winnerAnnouncedAt: p.winner_announced_at,
		celebrationUntil: p.celebration_until,
		celebrating: !!celebrating,
		publicResultsAt: p.public_results_at,
		publicResultsReady: !!publicResultsReady,
		publicResultsDelayHours: Number(p.public_results_delay_hours ?? 24),
		sitewideCelebration: p.sitewide_celebration !== false,
		commentsEnabled: p.comments_enabled !== false,
		adsEnabled: p.ads_enabled !== false,
		requireFingerprint: p.require_fingerprint !== false,
		options: opts,
		...extras
	};
}
async function listKenyaCountiesFn() {
	try {
		return { counties: await q(`select code, name from kenya_counties order by name`) };
	} catch {
		return { counties: [] };
	}
}
async function listElectionPollsFn() {
	await settleExpiredPolls().catch(() => null);
	const rows = await q(`select * from election_polls
     where status in ('active','closed')
     order by
       case when status = 'active' then 0 else 1 end,
       ends_at nulls last,
       created_at desc
     limit 30`);
	const polls = [];
	for (const p of rows) {
		const opts = await optionsForPoll(p.id, false);
		polls.push(serializePoll(p, opts.map((o) => ({
			...o,
			votes: null,
			pct: null
		})), {}));
	}
	return { polls };
}
async function getElectionPollFn({ data }) {
	await settleExpiredPolls().catch(() => null);
	const p = await q1(`select * from election_polls where id = $1`, [data.id]);
	if (!p) throw new Error("Poll not found");
	const userId = data.userId || null;
	const unlocked = await hasUnlock(String(p.id), userId);
	const vote = await myVote(String(p.id), userId);
	const publicReady = p.public_results_at && new Date(p.public_results_at) <= /* @__PURE__ */ new Date();
	const showResults = unlocked || Number(p.results_price_cents || 0) <= 0 || !!publicReady;
	const opts = await optionsForPoll(String(p.id), showResults);
	let winner = null;
	if (p.winner_option_id) winner = await q1(`select * from election_poll_options where id = $1`, [p.winner_option_id]);
	let byCounty = [];
	let byConstituency = [];
	if (showResults) {
		byCounty = await q(`select county, count(*)::int as votes
         from election_poll_votes where poll_id = $1
         group by county order by votes desc limit 50`, [p.id]);
		byConstituency = await q(`select county, constituency, count(*)::int as votes
         from election_poll_votes where poll_id = $1
         group by county, constituency order by votes desc limit 80`, [p.id]);
	}
	return { poll: serializePoll(p, opts, {
		unlocked: showResults,
		locked: !showResults,
		myOptionId: vote?.option_id || null,
		myCounty: vote?.county || null,
		myConstituency: vote?.constituency || null,
		hasVoted: !!vote,
		winner: winner ? {
			id: winner.id,
			label: winner.label,
			party: winner.party,
			partyColor: winner.party_color || "",
			imageUrl: winner.image_url
		} : null,
		byCounty: showResults ? byCounty : [],
		byConstituency: showResults ? byConstituency : []
	}) };
}
async function voteElectionPollFn({ data, context }) {
	const sql = await getDb();
	await settleExpiredPolls().catch(() => null);
	const userId = userIdOf(context);
	if (!userId) throw new Error("Register or sign in to vote.");
	const poll = await q1(`select * from election_polls where id = $1`, [data.pollId]);
	if (!poll) throw new Error("Poll not found");
	if (poll.status !== "active") throw new Error("This poll is not open for voting.");
	if (poll.ends_at && new Date(poll.ends_at) <= /* @__PURE__ */ new Date()) {
		await announceWinner(data.pollId);
		throw new Error("Voting has ended.");
	}
	if (poll.starts_at && new Date(poll.starts_at) > /* @__PURE__ */ new Date()) throw new Error("Voting has not started yet.");
	const county = String(data.county || "").trim();
	const constituency = String(data.constituency || "").trim();
	if (!county) throw new Error("Select your county.");
	if (!constituency) throw new Error("Enter your constituency.");
	const fp = String(data.fingerprintHash || "").trim().slice(0, 128);
	if (poll.require_fingerprint !== false && !fp) throw new Error("Device verification required. Allow fingerprint / device check to vote.");
	if (!await q1(`select id from election_poll_options where id = $1 and poll_id = $2`, [data.optionId, data.pollId])) throw new Error("Invalid candidate.");
	const phone = String(data.voterPhone || "").replace(/[^0-9+]/g, "").slice(0, 24);
	if (!phone || phone.replace(/\D/g, "").length < 9) throw new Error("Enter a valid phone number. Each phone may vote only once on this poll.");
	const phoneRows = await sql.query(`select id from election_poll_votes where poll_id = $1 and voter_phone = $2 and voter_phone <> '' limit 1`, [data.pollId, phone]);
	if ((Array.isArray(phoneRows) ? phoneRows : phoneRows?.rows ?? []).length) throw new Error("This phone number already voted on this poll.");
	if (await q1(`select id, option_id from election_poll_votes where poll_id = $1 and user_id = $2`, [data.pollId, userId])) throw new Error("You already voted in this poll. Your vote button is locked.");
	if (fp) {
		if (await q1(`select id, user_id from election_poll_votes where poll_id = $1 and fingerprint_hash = $2`, [data.pollId, fp])) throw new Error("This device fingerprint already voted on this poll. You cannot vote again from another account on the same device.");
	}
	try {
		await q(`insert into election_poll_votes
         (id, poll_id, option_id, user_id, county, constituency, fingerprint_hash, device_hint, voter_phone)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`, [
			crypto.randomUUID(),
			data.pollId,
			data.optionId,
			userId,
			county,
			constituency,
			fp,
			String(data.deviceHint || "").slice(0, 200),
			phone
		]);
	} catch (e) {
		const msg = String(e?.message || e);
		if (msg.includes("unique") || msg.includes("duplicate")) throw new Error("You already voted in this poll.");
		throw e;
	}
	await q(`update election_poll_options set vote_count = vote_count + 1 where id = $1`, [data.optionId]);
	await q(`update election_polls set total_votes = total_votes + 1, updated_at = now() where id = $1`, [data.pollId]);
	return {
		ok: true,
		message: "Vote recorded. Unlock results to see live tallies."
	};
}
async function unlockPollResultsFn({ data, context }) {
	const userId = userIdOf(context);
	if (!userId) throw new Error("Sign in required");
	const poll = await q1(`select * from election_polls where id = $1`, [data.pollId]);
	if (!poll) throw new Error("Poll not found");
	const amount = Number(poll.results_price_cents || 0);
	if (amount <= 0) {
		await q(`insert into election_poll_unlocks (id, poll_id, user_id, amount_cents, status, paid_at, payment_method)
         values ($1,$2,$3,0,'paid',now(),'free')
         on conflict (poll_id, user_id) do update set status = 'paid', paid_at = now()`, [
			crypto.randomUUID(),
			data.pollId,
			userId
		]);
		return {
			ok: true,
			message: "Results unlocked."
		};
	}
	const method = data.method || "manual";
	await q(`insert into election_poll_unlocks
       (id, poll_id, user_id, amount_cents, payment_method, payment_ref, status, paid_at)
       values ($1,$2,$3,$4,$5,$6,'paid',now())
       on conflict (poll_id, user_id) do update set
         status = 'paid', paid_at = now(),
         payment_method = excluded.payment_method,
         payment_ref = coalesce(nullif(excluded.payment_ref,''), election_poll_unlocks.payment_ref)`, [
		crypto.randomUUID(),
		data.pollId,
		userId,
		amount,
		method,
		data.paymentRef || ""
	]);
	try {
		await q(`insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
         values ($1,'polls',$2,$3,$4) on conflict do nothing`, [
			crypto.randomUUID(),
			data.pollId + ":" + userId,
			amount,
			`Poll results unlock`
		]).catch(() => null);
	} catch {}
	return {
		ok: true,
		message: "Results unlocked. Refresh to see live tallies."
	};
}
/** Create pending unlock row so STK can reference it */
async function startPollUnlockPaymentFn({ data, context }) {
	const userId = userIdOf(context);
	if (!userId) throw new Error("Sign in required");
	const poll = await q1(`select * from election_polls where id = $1`, [data.pollId]);
	if (!poll) throw new Error("Poll not found");
	const amount = Number(poll.results_price_cents || 0);
	const id = crypto.randomUUID();
	await q(`insert into election_poll_unlocks (id, poll_id, user_id, amount_cents, status)
       values ($1,$2,$3,$4,'pending')
       on conflict (poll_id, user_id) do update set
         amount_cents = excluded.amount_cents,
         status = case when election_poll_unlocks.status = 'paid' then 'paid' else 'pending' end
       returning id`, [
		id,
		data.pollId,
		userId,
		amount
	]);
	const row = await q1(`select id, status, amount_cents from election_poll_unlocks where poll_id = $1 and user_id = $2`, [data.pollId, userId]);
	return {
		ok: true,
		unlockId: row?.id || id,
		amountCents: amount,
		alreadyPaid: row?.status === "paid",
		featureKey: "polls"
	};
}
async function adminListElectionPollsFn({ context }) {
	if (!isStaff(context)) {}
	await settleExpiredPolls().catch(() => null);
	const rows = await q(`select * from election_polls order by created_at desc limit 50`);
	const out = [];
	for (const p of rows) {
		const opts = await optionsForPoll(p.id, true);
		out.push(serializePoll(p, opts));
	}
	return { polls: out };
}
async function adminSaveElectionPollFn({ data, context }) {
	const uid = userIdOf(context) || "admin";
	const id = data.id || crypto.randomUUID();
	if (data.id ? await q1(`select id from election_polls where id = $1`, [data.id]) : null) await q(`update election_polls set
           title = $2, question = $3, description = $4, status = $5,
           starts_at = $6::timestamptz, ends_at = $7::timestamptz,
           results_price_cents = $8, celebration_days = $9,
           require_fingerprint = $10,
           public_results_delay_hours = $11,
           sitewide_celebration = $12,
           comments_enabled = $13,
           ads_enabled = $14,
           updated_at = now()
         where id = $1`, [
		id,
		data.title,
		data.question,
		data.description || "",
		data.status || "draft",
		data.startsAt || null,
		data.endsAt || null,
		data.resultsPriceCents ?? 5e3,
		data.celebrationDays ?? 3,
		data.requireFingerprint !== false,
		data.publicResultsDelayHours ?? 24,
		data.sitewideCelebration !== false,
		data.commentsEnabled !== false,
		data.adsEnabled !== false
	]);
	else await q(`insert into election_polls
         (id, title, question, description, status, starts_at, ends_at,
          results_price_cents, celebration_days, require_fingerprint, created_by,
          public_results_delay_hours, sitewide_celebration, comments_enabled, ads_enabled)
         values ($1,$2,$3,$4,$5,$6::timestamptz,$7::timestamptz,$8,$9,$10,$11,$12,$13,$14,$15)`, [
		id,
		data.title,
		data.question,
		data.description || "",
		data.status || "draft",
		data.startsAt || null,
		data.endsAt || null,
		data.resultsPriceCents ?? 5e3,
		data.celebrationDays ?? 3,
		data.requireFingerprint !== false,
		uid,
		data.publicResultsDelayHours ?? 24,
		data.sitewideCelebration !== false,
		data.commentsEnabled !== false,
		data.adsEnabled !== false
	]);
	const opts = data.options || [];
	if (opts.length < 2) throw new Error("Add at least two candidates.");
	if (opts.some((o) => !String(o?.imageUrl || o?.image_url || "").trim())) throw new Error("Each candidate must have a photo before the poll can be saved.");
	const keepIds = [];
	for (let i = 0; i < (data.options || []).length; i++) {
		const o = data.options[i];
		const oid = o.id || crypto.randomUUID();
		keepIds.push(oid);
		if (o.id ? await q1(`select id from election_poll_options where id = $1`, [o.id]) : null) await q(`update election_poll_options set label=$2, party=$3, party_color=$4, image_url=$5, bio=$6, sort_order=$7
           where id=$1`, [
			oid,
			o.label,
			o.party || "",
			o.partyColor || "",
			o.imageUrl || "",
			o.bio || "",
			o.sortOrder ?? i * 10
		]);
		else await q(`insert into election_poll_options (id, poll_id, label, party, party_color, image_url, bio, sort_order)
           values ($1,$2,$3,$4,$5,$6,$7,$8)`, [
			oid,
			id,
			o.label,
			o.party || "",
			o.partyColor || "",
			o.imageUrl || "",
			o.bio || "",
			o.sortOrder ?? i * 10
		]);
	}
	if (keepIds.length) await q(`delete from election_poll_options where poll_id = $1 and not (id = any($2::text[]))`, [id, keepIds]);
	return {
		ok: true,
		id
	};
}
async function adminCloseElectionPollFn({ data }) {
	await announceWinner(data.pollId);
	return {
		ok: true,
		message: "Poll closed and winner announced."
	};
}
async function adminPollGeoStatsFn({ data }) {
	return {
		byCounty: await q(`select county, count(*)::int as votes from election_poll_votes
       where poll_id = $1 group by county order by votes desc`, [data.pollId]),
		byOptionCounty: await q(`select o.label, v.county, count(*)::int as votes
       from election_poll_votes v
       join election_poll_options o on o.id = v.option_id
       where v.poll_id = $1
       group by o.label, v.county
       order by votes desc
       limit 200`, [data.pollId])
	};
}
async function getActiveCelebrationFn() {
	await settleExpiredPolls().catch(() => null);
	try {
		const p = await q1(`select * from election_polls
       where status = 'closed'
         and sitewide_celebration = true
         and celebration_until is not null
         and celebration_until > now()
         and winner_option_id <> ''
       order by winner_announced_at desc nulls last
       limit 1`);
		if (!p) return { celebration: null };
		const winner = await q1(`select * from election_poll_options where id = $1`, [p.winner_option_id]);
		const publicReady = p.public_results_at && new Date(p.public_results_at) <= /* @__PURE__ */ new Date();
		return { celebration: {
			pollId: p.id,
			title: p.title,
			question: p.question,
			celebrationUntil: p.celebration_until,
			publicResultsAt: p.public_results_at,
			publicResultsReady: !!publicReady,
			winner: winner ? {
				id: winner.id,
				label: winner.label,
				party: winner.party,
				partyColor: winner.party_color || "",
				imageUrl: winner.image_url
			} : null
		} };
	} catch {
		return { celebration: null };
	}
}
async function listPollCommentsFn({ data }) {
	const poll = await q1(`select comments_enabled from election_polls where id = $1`, [data.pollId]);
	if (!poll || poll.comments_enabled === false) return {
		comments: [],
		enabled: false
	};
	const rows = await q(`select * from election_poll_comments
       where poll_id = $1 and status = 'visible'
       order by created_at asc
       limit 300`, [data.pollId]);
	const tops = rows.filter((r) => !r.parent_id);
	const replies = rows.filter((r) => r.parent_id);
	return {
		comments: tops.map((t) => ({
			id: t.id,
			body: t.body,
			authorName: t.author_name,
			authorHandle: t.author_handle,
			userId: t.user_id,
			createdAt: t.created_at,
			replies: replies.filter((r) => r.parent_id === t.id).map((r) => ({
				id: r.id,
				body: r.body,
				authorName: r.author_name,
				authorHandle: r.author_handle,
				userId: r.user_id,
				createdAt: r.created_at,
				parentId: r.parent_id
			}))
		})),
		enabled: true
	};
}
async function postPollCommentFn({ data, context }) {
	const userId = userIdOf(context);
	if (!userId) throw new Error("Sign in to comment.");
	const poll = await q1(`select comments_enabled from election_polls where id = $1`, [data.pollId]);
	if (!poll) throw new Error("Poll not found");
	if (poll.comments_enabled === false) throw new Error("Comments are disabled for this poll.");
	const body = String(data.body || "").trim().slice(0, 2e3);
	if (body.length < 2) throw new Error("Comment too short.");
	const parentId = String(data.parentId || "").trim();
	if (parentId) {
		if (!await q1(`select id from election_poll_comments where id = $1 and poll_id = $2 and parent_id = ''`, [parentId, data.pollId])) throw new Error("Parent comment not found.");
	}
	const u = context?.user || {};
	const name = u.name || u.displayName || u.email?.split?.("@")?.[0] || "Member";
	const handle = u.handle || u.username || "";
	const id = crypto.randomUUID();
	await q(`insert into election_poll_comments
       (id, poll_id, parent_id, user_id, author_name, author_handle, body)
       values ($1,$2,$3,$4,$5,$6,$7)`, [
		id,
		data.pollId,
		parentId,
		userId,
		name,
		handle,
		body
	]);
	return {
		ok: true,
		id
	};
}
async function adminModeratePollCommentFn({ data }) {
	const status = data.action === "restore" ? "visible" : data.action === "delete" ? "deleted" : "hidden";
	await q(`update election_poll_comments set status = $2, updated_at = now() where id = $1`, [data.commentId, status]);
	return { ok: true };
}
async function adminSetPollFlagsFn({ data }) {
	await q(`update election_polls set
         comments_enabled = coalesce($2, comments_enabled),
         ads_enabled = coalesce($3, ads_enabled),
         sitewide_celebration = coalesce($4, sitewide_celebration),
         public_results_delay_hours = coalesce($5, public_results_delay_hours),
         updated_at = now()
       where id = $1`, [
		data.pollId,
		data.commentsEnabled ?? null,
		data.adsEnabled ?? null,
		data.sitewideCelebration ?? null,
		data.publicResultsDelayHours ?? null
	]);
	return { ok: true };
}
/** Admin: permanently delete a poll and its options/votes/unlocks */
async function adminDeleteElectionPollFn({ data, context }) {
	const pollId = String(data?.pollId || data?.id || "").trim();
	if (!pollId) throw new Error("pollId required");
	await q(`delete from election_poll_votes where poll_id = $1`, [pollId]).catch(() => null);
	await q(`delete from election_poll_unlocks where poll_id = $1`, [pollId]).catch(() => null);
	await q(`delete from election_poll_options where poll_id = $1`, [pollId]).catch(() => null);
	await q(`delete from election_polls where id = $1`, [pollId]);
	return {
		ok: true,
		deleted: pollId
	};
}
/** Admin: set or clear poll expiry (ends_at) without full form save */
async function adminSetElectionPollExpiryFn({ data, context }) {
	const pollId = String(data?.pollId || data?.id || "").trim();
	if (!pollId) throw new Error("pollId required");
	const endsAt = data?.endsAt ? new Date(data.endsAt).toISOString() : null;
	await q(`update election_polls set ends_at = $2::timestamptz, updated_at = now() where id = $1`, [pollId, endsAt]);
	return {
		ok: true,
		pollId,
		endsAt
	};
}
//#endregion
export { adminCloseElectionPollFn, adminDeleteElectionPollFn, adminListElectionPollsFn, adminModeratePollCommentFn, adminPollGeoStatsFn, adminSaveElectionPollFn, adminSetElectionPollExpiryFn, adminSetPollFlagsFn, getActiveCelebrationFn, getElectionPollFn, listElectionPollsFn, listKenyaCountiesFn, listPollCommentsFn, postPollCommentFn, startPollUnlockPaymentFn, unlockPollResultsFn, voteElectionPollFn };

//# sourceMappingURL=election-polls.server-DUJhpZxh.js.map