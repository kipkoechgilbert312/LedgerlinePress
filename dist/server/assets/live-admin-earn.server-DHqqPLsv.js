import { a as getSql } from "./db-xlfG-JoR.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/live-admin-earn.server.ts
/**
* Admin: ban hosts from LIVE, min followers to go live.
* Viewers: earn live points; redeem as cash into wallet.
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
function id() {
	return randomBytes(12).toString("hex");
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function requireUser(context) {
	const userId = text(context?.userId);
	if (!userId) throw new Error("Sign in required");
	return userId;
}
var STAFF = /* @__PURE__ */ new Set([
	"admin",
	"super_admin",
	"editor",
	"support",
	"moderator"
]);
async function requireStaff(userId) {
	const role = text((await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]))[0]?.role);
	if (!STAFF.has(role)) throw new Error("Staff only");
	return role;
}
async function getLiveHostRules() {
	try {
		const r = (await q(`select
         coalesce(live_hosting_enabled, true) as live_hosting_enabled,
         coalesce(live_min_followers, 0) as live_min_followers,
         coalesce(live_require_verified, false) as live_require_verified,
         coalesce(live_viewer_earn_enabled, true) as live_viewer_earn_enabled,
         coalesce(live_viewer_points_like, 1) as live_viewer_points_like,
         coalesce(live_viewer_points_comment, 2) as live_viewer_points_comment,
         coalesce(live_viewer_points_share, 3) as live_viewer_points_share,
         coalesce(live_viewer_points_watch, 1) as live_viewer_points_watch,
         coalesce(live_viewer_points_gift_bonus, 1) as live_viewer_points_gift_bonus,
         coalesce(live_points_to_cents, 1) as live_points_to_cents,
         coalesce(live_redeem_min_points, 100) as live_redeem_min_points,
         coalesce(live_redeem_enabled, true) as live_redeem_enabled
       from site_settings where id = 1`))[0] || {};
		return {
			hostingEnabled: r.live_hosting_enabled == null ? true : flag(r.live_hosting_enabled),
			minFollowers: Math.max(0, num(r.live_min_followers)),
			requireVerified: flag(r.live_require_verified),
			viewerEarnEnabled: r.live_viewer_earn_enabled == null ? true : flag(r.live_viewer_earn_enabled),
			pointsLike: Math.max(0, num(r.live_viewer_points_like) || 1),
			pointsComment: Math.max(0, num(r.live_viewer_points_comment) || 2),
			pointsShare: Math.max(0, num(r.live_viewer_points_share) || 3),
			pointsWatch: Math.max(0, num(r.live_viewer_points_watch) || 1),
			pointsGiftBonus: Math.max(0, num(r.live_viewer_points_gift_bonus) || 1),
			pointsToCents: Math.max(0, num(r.live_points_to_cents) || 1),
			redeemMinPoints: Math.max(1, num(r.live_redeem_min_points) || 100),
			redeemEnabled: r.live_redeem_enabled == null ? true : flag(r.live_redeem_enabled)
		};
	} catch {
		return {
			hostingEnabled: true,
			minFollowers: 0,
			requireVerified: false,
			viewerEarnEnabled: true,
			pointsLike: 1,
			pointsComment: 2,
			pointsShare: 3,
			pointsWatch: 1,
			pointsGiftBonus: 1,
			pointsToCents: 1,
			redeemMinPoints: 100,
			redeemEnabled: true
		};
	}
}
/** Throws if user cannot host a live right now */
async function assertCanGoLive(userId) {
	const rules = await getLiveHostRules();
	if (!rules.hostingEnabled) throw new Error("Going live is temporarily disabled by LedgerlinePress.");
	const p = (await q(`select coalesce(banned, false) as banned,
            coalesce(social_banned, false) as social_banned,
            coalesce(live_banned, false) as live_banned,
            coalesce(live_ban_reason, '') as live_ban_reason,
            coalesce(social_followers, 0) as social_followers,
            coalesce(email_verified, false) as email_verified,
            coalesce(verified, false) as verified
     from profiles where user_id = $1 or id = $1 limit 1`, [userId]))[0];
	if (!p) throw new Error("Profile not found.");
	if (flag(p.banned) || flag(p.social_banned)) throw new Error("Your account is restricted and cannot go live.");
	if (flag(p.live_banned)) {
		const reason = text(p.live_ban_reason);
		throw new Error(reason ? `You are banned from hosting lives: ${reason}` : "You are banned from hosting lives.");
	}
	const followers = num(p.social_followers);
	if (followers < rules.minFollowers) throw new Error(`You need at least ${rules.minFollowers} followers to go live (you have ${followers}).`);
	if (rules.requireVerified && !flag(p.email_verified) && !flag(p.verified)) throw new Error("Verified accounts only can go live.");
	return {
		ok: true,
		followers,
		minFollowers: rules.minFollowers
	};
}
async function adminGetLiveRulesFn(opts) {
	const context = opts?.context;
	await requireStaff(requireUser(context));
	return getLiveHostRules();
}
async function adminSetLiveRulesFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	await requireStaff(requireUser(context));
	await q(`update site_settings set
         live_hosting_enabled = coalesce($1, live_hosting_enabled),
         live_min_followers = coalesce($2, live_min_followers),
         live_require_verified = coalesce($3, live_require_verified),
         live_viewer_earn_enabled = coalesce($4, live_viewer_earn_enabled),
         live_viewer_points_like = coalesce($5, live_viewer_points_like),
         live_viewer_points_comment = coalesce($6, live_viewer_points_comment),
         live_viewer_points_share = coalesce($7, live_viewer_points_share),
         live_viewer_points_watch = coalesce($8, live_viewer_points_watch),
         live_viewer_points_gift_bonus = coalesce($9, live_viewer_points_gift_bonus),
         live_points_to_cents = coalesce($10, live_points_to_cents),
         live_redeem_min_points = coalesce($11, live_redeem_min_points),
         live_redeem_enabled = coalesce($12, live_redeem_enabled)
       where id = 1`, [
		data.hostingEnabled ?? null,
		data.minFollowers != null ? Math.max(0, num(data.minFollowers)) : null,
		data.requireVerified ?? null,
		data.viewerEarnEnabled ?? null,
		data.pointsLike != null ? Math.max(0, num(data.pointsLike)) : null,
		data.pointsComment != null ? Math.max(0, num(data.pointsComment)) : null,
		data.pointsShare != null ? Math.max(0, num(data.pointsShare)) : null,
		data.pointsWatch != null ? Math.max(0, num(data.pointsWatch)) : null,
		data.pointsGiftBonus != null ? Math.max(0, num(data.pointsGiftBonus)) : null,
		data.pointsToCents != null ? Math.max(0, num(data.pointsToCents)) : null,
		data.redeemMinPoints != null ? Math.max(1, num(data.redeemMinPoints)) : null,
		data.redeemEnabled ?? null
	]);
	return getLiveHostRules();
}
/** Ban / unban a user from hosting lives (TikTok-style creator LIVE ban) */
async function adminBanLiveHostFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const staffId = requireUser(context);
	await requireStaff(staffId);
	const target = text(data.userId);
	if (!target) throw new Error("userId required");
	await q(`update profiles set
         live_banned = $2,
         live_ban_reason = case when $2 then coalesce(nullif($3,''), live_ban_reason) else '' end,
         live_banned_at = case when $2 then now() else null end,
         live_banned_by = case when $2 then $4 else '' end
       where user_id = $1 or id = $1`, [
		target,
		!!data.banned,
		text(data.reason).slice(0, 500),
		staffId
	]);
	if (data.banned) {
		await q(`update social_live_sessions set status = 'ended', ended_at = now()
         where host_id = $1 and status = 'live'`, [target]).catch(() => null);
		await q(`update social_posts set live_status = 'ended', live_ended_at = now()
         where user_id = $1 and live_status = 'live'`, [target]).catch(() => null);
	}
	return {
		ok: true,
		banned: !!data.banned
	};
}
async function adminListLiveBannedFn(opts) {
	const context = opts?.context;
	await requireStaff(requireUser(context));
	return { users: (await q(`select user_id, handle, display_name, live_ban_reason, live_banned_at, live_banned_by,
              coalesce(social_followers, 0) as social_followers
       from profiles where live_banned = true
       order by live_banned_at desc nulls last limit 100`)).map((r) => ({
		userId: text(r.user_id),
		handle: text(r.handle),
		name: text(r.display_name),
		reason: text(r.live_ban_reason),
		bannedAt: text(r.live_banned_at),
		followers: num(r.social_followers)
	})) };
}
async function ensurePointsRow(userId) {
	await q(`insert into user_live_points (user_id, points) values ($1, 0)
     on conflict (user_id) do nothing`, [userId]).catch(() => null);
}
/** Award viewer points once per ref_key (idempotent) */
async function awardViewerLivePoints(userId, postId, kind, points, refKey) {
	if (points <= 0 || !userId) return { awarded: 0 };
	if (!(await getLiveHostRules()).viewerEarnEnabled) return { awarded: 0 };
	try {
		await q(`insert into live_viewer_point_events (id, user_id, post_id, kind, points, ref_key)
       values ($1,$2,$3,$4,$5,$6)`, [
			id(),
			userId,
			postId,
			kind,
			points,
			refKey
		]);
	} catch {
		return { awarded: 0 };
	}
	await ensurePointsRow(userId);
	await q(`update user_live_points set points = points + $2, updated_at = now() where user_id = $1`, [userId, points]);
	return { awarded: points };
}
async function earnViewerLivePointsFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = requireUser(context);
	const postId = text(data.postId);
	const kind = data.kind;
	const rules = await getLiveHostRules();
	if (!rules.viewerEarnEnabled) return {
		awarded: 0,
		points: 0
	};
	let pts = 0;
	let ref = "";
	const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	if (kind === "like") {
		pts = rules.pointsLike;
		ref = `vl:like:${postId}:${userId}`;
	} else if (kind === "comment") {
		pts = rules.pointsComment;
		ref = `vl:comment:${postId}:${userId}:${Date.now()}`;
	} else if (kind === "share") {
		pts = rules.pointsShare;
		ref = `vl:share:${postId}:${userId}`;
	} else if (kind === "gift_bonus") {
		pts = rules.pointsGiftBonus;
		ref = `vl:gift:${postId}:${userId}:${day}`;
	} else {
		pts = rules.pointsWatch;
		ref = `vl:watch:${postId}:${userId}:${day}`;
	}
	const r = await awardViewerLivePoints(userId, postId, kind, pts, ref);
	const bal = await q(`select points from user_live_points where user_id = $1`, [userId]);
	return {
		awarded: r.awarded,
		points: num(bal[0]?.points)
	};
}
async function redeemLivePointsFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = requireUser(context);
	const rules = await getLiveHostRules();
	if (!rules.redeemEnabled) throw new Error("Point redemption is disabled.");
	if (rules.pointsToCents <= 0) throw new Error("Redemption rate is not configured.");
	await ensurePointsRow(userId);
	const have = num((await q(`select points from user_live_points where user_id = $1 for update`, [userId]).catch(async () => q(`select points from user_live_points where user_id = $1`, [userId])))[0]?.points);
	const want = data.points != null ? Math.max(0, num(data.points)) : have;
	if (want < rules.redeemMinPoints) throw new Error(`Minimum redeem is ${rules.redeemMinPoints} points (you have ${have}).`);
	if (want > have) throw new Error(`Not enough points (have ${have}).`);
	const cents = want * rules.pointsToCents;
	await q(`update user_live_points set points = points - $2, updated_at = now() where user_id = $1`, [userId, want]);
	const redeemId = id();
	await q(`insert into live_point_redeems (id, user_id, points, cents, status, note)
       values ($1,$2,$3,$4,'completed','Live points redeemed to wallet')`, [
		redeemId,
		userId,
		want,
		cents
	]);
	try {
		const { creditWalletWithFee } = await import("./platform-fee-tax.server-BBdVDZL3.js").then((n) => n.f);
		await creditWalletWithFee({
			userId,
			grossCents: cents,
			sourceType: "points_redeem",
			sourceId: redeemId,
			note: "Live points redeemed to wallet",
			mode: "earnings"
		});
	} catch {
		await q(`insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
         values ($1,$2,null,'live_gift',$3,$4,'Live points redeemed', 'available', now())
         on conflict (ref_key) do nothing`, [
			id(),
			userId,
			cents,
			`lpr:${redeemId}`
		]).catch(() => null);
	}
	return {
		ok: true,
		pointsRedeemed: want,
		centsCredited: cents,
		pointsLeft: num((await q(`select points from user_live_points where user_id = $1`, [userId]))[0]?.points)
	};
}
async function getLivePointsWalletFn(opts) {
	const context = opts?.context;
	const userId = requireUser(context);
	const rules = await getLiveHostRules();
	await ensurePointsRow(userId);
	const bal = await q(`select points from user_live_points where user_id = $1`, [userId]);
	const redeems = await q(`select id, points, cents, status, created_at from live_point_redeems
       where user_id = $1 order by created_at desc limit 20`, [userId]).catch(() => []);
	return {
		points: num(bal[0]?.points),
		pointsToCents: rules.pointsToCents,
		redeemMinPoints: rules.redeemMinPoints,
		redeemEnabled: rules.redeemEnabled,
		viewerEarnEnabled: rules.viewerEarnEnabled,
		redeems: redeems.map((r) => ({
			id: text(r.id),
			points: num(r.points),
			cents: num(r.cents),
			status: text(r.status),
			createdAt: text(r.created_at)
		}))
	};
}
//#endregion
export { adminBanLiveHostFn, adminGetLiveRulesFn, adminListLiveBannedFn, adminSetLiveRulesFn, assertCanGoLive, awardViewerLivePoints, earnViewerLivePointsFn, getLiveHostRules, getLivePointsWalletFn, redeemLivePointsFn };

//# sourceMappingURL=live-admin-earn.server-DHqqPLsv.js.map