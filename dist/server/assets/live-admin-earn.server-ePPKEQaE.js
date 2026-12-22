import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-_h8THGMW.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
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
var adminGetLiveRulesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("db03ed10b96a640b2ff992bd89b9cd7eee00373da6b021d097e7daa3a5702268"));
var adminSetLiveRulesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2e8d1f45b146c15160c22a4a794b5e3bb84e978cab3b85ca78539ad462524dbe"));
/** Ban / unban a user from hosting lives (TikTok-style creator LIVE ban) */
var adminBanLiveHostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e6f5d96868f3c286109503d2f57620c24b7c9d554980241c5f1f9c3cd5b3c509"));
var adminListLiveBannedFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("5575be0d09881dfc93b1498daf6a6071d7a5b0966b979c0d083f0d4b583d4df7"));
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
var earnViewerLivePointsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("092fa032b6616af82ec3bba8779efba22f52a43898b82a32a8f59c5967caa8b0"));
var redeemLivePointsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("feae1ec9b6def1301a192ffd3ba058640245a34da14e8bb519c2f973254622a0"));
var getLivePointsWalletFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("2777ebc451fdcef47d90a1d20e13bc24084ae13cf7eef1f2c2afcfccd7ea6c0a"));
//#endregion
export { adminBanLiveHostFn, adminGetLiveRulesFn, adminListLiveBannedFn, adminSetLiveRulesFn, assertCanGoLive, awardViewerLivePoints, earnViewerLivePointsFn, getLiveHostRules, getLivePointsWalletFn, redeemLivePointsFn };

//# sourceMappingURL=live-admin-earn.server-ePPKEQaE.js.map