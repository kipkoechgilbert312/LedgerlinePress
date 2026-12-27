import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BKfgNSTP.js";
import { a as getSql } from "./db-D6pgub1F.js";
import { t as authMiddleware } from "./middleware-Bo0GXmwY.js";
//#region src/lib/news/reader-earn.ts
/**
* Reader earning: read / share / like / react once per article,
* verification deposits, invite + welcome bonuses, simple dashboard.
*/
var reader_earn_exports = /* @__PURE__ */ __exportAll({
	addRewardPoolFunding: () => addRewardPoolFunding,
	attachInvite: () => attachInvite,
	claimReaderEarn: () => claimReaderEarn,
	claimReaderEarnFn: () => claimReaderEarnFn,
	getReaderEarnSettings: () => getReaderEarnSettings,
	listRewardPoolLedger: () => listRewardPoolLedger,
	pendingEarnUsersFn: () => pendingEarnUsersFn,
	readerDashboardFn: () => readerDashboardFn,
	readerEarnSettingsAdminFn: () => readerEarnSettingsAdminFn,
	requestReaderPayoutFn: () => requestReaderPayoutFn,
	saveReaderEarnSettingsFn: () => saveReaderEarnSettingsFn,
	setEarnStatusFn: () => setEarnStatusFn,
	startEarnDepositFn: () => startEarnDepositFn,
	touchActivity: () => touchActivity
});
var ensureRuntimeSchema = async () => (await import("./runtime-schema.server-CzRLG4Gq.js").then((n) => n.n)).ensureRuntimeSchema();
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
var DEFAULT_VERIFY_INFO = "A small verification deposit confirms you are a real person and helps us prevent fake accounts. Depositing the amount set by LedgerlinePress approves your earning account automatically so you can start earning right away. If you prefer not to deposit, LedgerlinePress staff will review your account manually — this can take longer.";
var DEFAULT_AUTHOR_INFO = "Authors who pay the verification deposit are approved faster because the deposit proves seriousness and reduces spam applications. Your deposit is recorded on your account. Manual review remains available if you choose not to deposit.";
async function getReaderEarnSettings() {
	await ensureRuntimeSchema();
	const sql = await getSql();
	try {
		const r = (await sql`
      select
        reader_earn_enabled, reader_earn_read_enabled, reader_earn_share_enabled,
        reader_earn_like_enabled, reader_earn_react_enabled,
        reader_rate_read_cents, reader_rate_share_cents, reader_rate_like_cents, reader_rate_react_cents,
        reader_min_read_seconds, reader_min_payout_cents, reader_show_earn_badge,
        earn_verify_deposit_enabled, earn_verify_deposit_cents,
        author_verify_deposit_enabled, author_verify_deposit_cents,
        earn_verify_info, author_verify_info,
        invite_earn_enabled, invite_bonus_cents, welcome_bonus_cents, welcome_bonus_requires_activity,
        currency,
        reader_inviter_share_percent, reader_daily_budget_cents, reader_pool_funded_cents, reader_pool_paid_cents,
        reader_monthly_budget_cents,
        reader_rate_comment_cents, reader_pool_share_percent, reader_ad_revenue_percent, reader_max_credits_per_hour,
        author_pool_funded_cents, author_pool_paid_cents
      from site_settings where id = 1
    `)[0] || {};
		for (const who of ["reader", "author"]) {
			const l = await sql.query(`select a.balance_cents as bal, coalesce((select sum(l.amount_cents) from ledger_lines l join ledger_journal j on j.id = l.journal_id
           where l.account_code = a.code and l.side = 'credit' and j.entry_type in ('deposit','opening','allocation')), 0) as funded
         from ledger_accounts a where a.code = $1`, [`${who}_pool`]);
			r[`${who}_pool_funded_cents`] = Number(l[0]?.funded) || 0;
			r[`${who}_pool_paid_cents`] = Math.max(0, (Number(l[0]?.funded) || 0) - (Number(l[0]?.bal) || 0));
		}
		return {
			enabled: flag(r.reader_earn_enabled),
			inviterSharePercent: r.reader_inviter_share_percent == null ? 10 : Math.min(100, Math.max(0, Math.round(Number(r.reader_inviter_share_percent) || 0))),
			dailyBudgetCents: Math.max(0, Math.round(Number(r.reader_daily_budget_cents) || 0)),
			poolFundedCents: Math.max(0, Number(r.reader_pool_funded_cents) || 0),
			poolPaidCents: Math.max(0, Number(r.reader_pool_paid_cents) || 0),
			monthlyBudgetCents: Math.max(0, Math.round(Number(r.reader_monthly_budget_cents) || 0)),
			rateCommentCents: Math.max(0, Math.round(Number(r.reader_rate_comment_cents) || 0)),
			readerPoolSharePercent: Math.min(100, Math.max(0, Math.round(Number(r.reader_pool_share_percent ?? 80) || 0))),
			adRevenuePercent: Math.min(100, Math.max(0, Math.round(Number(r.reader_ad_revenue_percent ?? 20) || 0))),
			maxCreditsPerHour: Math.max(0, Math.round(Number(r.reader_max_credits_per_hour ?? 30) || 0)),
			authorPoolFundedCents: Math.max(0, Number(r.author_pool_funded_cents) || 0),
			authorPoolPaidCents: Math.max(0, Number(r.author_pool_paid_cents) || 0),
			readEnabled: r.reader_earn_read_enabled == null ? true : flag(r.reader_earn_read_enabled),
			shareEnabled: r.reader_earn_share_enabled == null ? true : flag(r.reader_earn_share_enabled),
			likeEnabled: r.reader_earn_like_enabled == null ? true : flag(r.reader_earn_like_enabled),
			reactEnabled: r.reader_earn_react_enabled == null ? true : flag(r.reader_earn_react_enabled),
			rateReadCents: num(r.reader_rate_read_cents) || 50,
			rateShareCents: num(r.reader_rate_share_cents) || 100,
			rateLikeCents: num(r.reader_rate_like_cents) || 30,
			rateReactCents: num(r.reader_rate_react_cents) || 20,
			minReadSeconds: Math.max(5, num(r.reader_min_read_seconds) || 20),
			minPayoutCents: Math.max(0, num(r.reader_min_payout_cents) || 5e4),
			showEarnBadge: r.reader_show_earn_badge == null ? true : flag(r.reader_show_earn_badge),
			verifyDepositEnabled: r.earn_verify_deposit_enabled == null ? true : flag(r.earn_verify_deposit_enabled),
			verifyDepositCents: Math.max(0, num(r.earn_verify_deposit_cents) || 1e4),
			authorVerifyDepositEnabled: r.author_verify_deposit_enabled == null ? true : flag(r.author_verify_deposit_enabled),
			authorVerifyDepositCents: Math.max(0, num(r.author_verify_deposit_cents) || 2e4),
			verifyInfo: text(r.earn_verify_info) || DEFAULT_VERIFY_INFO,
			authorVerifyInfo: text(r.author_verify_info) || DEFAULT_AUTHOR_INFO,
			inviteEnabled: r.invite_earn_enabled == null ? true : flag(r.invite_earn_enabled),
			inviteBonusCents: Math.max(0, num(r.invite_bonus_cents) || 5e3),
			welcomeBonusCents: Math.max(0, num(r.welcome_bonus_cents) || 3e3),
			welcomeRequiresActivity: r.welcome_bonus_requires_activity == null ? true : flag(r.welcome_bonus_requires_activity),
			currency: text(r.currency) || "KES"
		};
	} catch {
		return {
			enabled: false,
			readEnabled: true,
			shareEnabled: true,
			likeEnabled: true,
			reactEnabled: true,
			rateReadCents: 50,
			rateShareCents: 100,
			rateLikeCents: 30,
			rateReactCents: 20,
			minReadSeconds: 20,
			minPayoutCents: 5e4,
			showEarnBadge: true,
			verifyDepositEnabled: true,
			verifyDepositCents: 1e4,
			authorVerifyDepositEnabled: true,
			authorVerifyDepositCents: 2e4,
			verifyInfo: DEFAULT_VERIFY_INFO,
			authorVerifyInfo: DEFAULT_AUTHOR_INFO,
			inviteEnabled: true,
			inviteBonusCents: 5e3,
			inviterSharePercent: 10,
			dailyBudgetCents: 0,
			poolFundedCents: 0,
			poolPaidCents: 0,
			monthlyBudgetCents: 0,
			rateCommentCents: 20,
			readerPoolSharePercent: 80,
			adRevenuePercent: 20,
			maxCreditsPerHour: 30,
			authorPoolFundedCents: 0,
			authorPoolPaidCents: 0,
			welcomeBonusCents: 3e3,
			welcomeRequiresActivity: true,
			currency: "KES"
		};
	}
}
async function getProfileEarn(sql, userId) {
	return (await sql`
    select user_id, role, status, earn_status, earn_deposit_paid, welcome_bonus_paid,
      first_activity_at, referral_code, referred_by, earnings_disabled, display_name
    from profiles where user_id = ${userId}
  `)[0] || null;
}
function canEarn(profile) {
	if (!profile) return {
		ok: false,
		reason: "Sign in to earn."
	};
	if (text(profile.status) === "blocked") return {
		ok: false,
		reason: "Account blocked."
	};
	if (flag(profile.earnings_disabled)) return {
		ok: false,
		reason: "Earnings disabled."
	};
	const es = text(profile.earn_status) || "pending";
	if (es === "suspended" || es === "rejected") return {
		ok: false,
		reason: "Earning not allowed on this account."
	};
	if (es !== "approved") return {
		ok: false,
		reason: "Verify your account to start earning. Pay the deposit for instant approval, or wait for admin review."
	};
	return {
		ok: true,
		reason: ""
	};
}
async function awardReader(sql, userId, articleId, kind, amount, refKey, note) {
	if (amount <= 0) return "Rate is zero.";
	const res = await sql.query(`select fin_reward_accrue($1,$2,$3,$4,$5,$6) as msg`, [
		userId,
		articleId,
		kind,
		amount,
		refKey,
		note
	]);
	await sql`update earnings set status = 'available' where status = 'pending' and available_at is not null and available_at <= now()`;
	return text(res[0]?.msg);
}
/** Mark first activity and grant welcome + invite bonuses when eligible. */
async function touchActivity(userId) {
	const sql = await getSql();
	const settings = await getReaderEarnSettings();
	const profile = await getProfileEarn(sql, userId);
	if (!profile) return;
	if (!profile.first_activity_at) await sql`update profiles set first_activity_at = now() where user_id = ${userId} and first_activity_at is null`;
	if (settings.inviteEnabled && settings.welcomeBonusCents > 0 && !flag(profile.welcome_bonus_paid)) {
		const needsActivity = settings.welcomeRequiresActivity;
		const hasActivity = Boolean(profile.first_activity_at) || true;
		if (!needsActivity || hasActivity) {
			if (await awardReader(sql, userId, null, "welcome_bonus", settings.welcomeBonusCents, `welcome:${userId}`, "Welcome bonus")) return;
			await sql`update profiles set welcome_bonus_paid = true where user_id = ${userId}`;
			const referredBy = text(profile.referred_by);
			if (referredBy && settings.inviteBonusCents > 0) {
				await awardReader(sql, referredBy, null, "invite_bonus", settings.inviteBonusCents, `invite-bonus:${userId}`, "Invite friend bonus");
				await sql`
          update user_invites set status = 'rewarded', rewarded_at = now(),
            inviter_bonus_cents = ${settings.inviteBonusCents},
            invitee_bonus_cents = ${settings.welcomeBonusCents}
          where invitee_user_id = ${userId} and status in ('joined', 'open')
        `;
			}
		}
	}
}
async function claimReaderEarn(input) {
	const sql = await getSql();
	const settings = await getReaderEarnSettings();
	if (!settings.enabled) return {
		ok: false,
		message: "Reader earning is turned off."
	};
	if (!(input.kind === "read" && settings.readEnabled || input.kind === "share" && settings.shareEnabled || input.kind === "like" && settings.likeEnabled || input.kind === "react" && settings.reactEnabled || input.kind === "comment" && settings.rateCommentCents > 0)) return {
		ok: false,
		message: `Earning by ${input.kind} is disabled.`
	};
	if (input.kind === "share") return {
		ok: false,
		message: "Share rewards are paid when a new, verified reader arrives through your link."
	};
	if (input.kind === "read" && num(input.dwellSeconds) >= settings.minReadSeconds) await sql.query(`select fin_share_qualify($1,$2)`, [input.userId, input.articleId]);
	const gate = canEarn(await getProfileEarn(sql, input.userId));
	if (!gate.ok) return {
		ok: false,
		message: gate.reason
	};
	const art = await sql`select id, author_id, status from articles where id = ${input.articleId}`;
	if (!art[0] || text(art[0].status) !== "approved") return {
		ok: false,
		message: "Article is not available for earning."
	};
	if (text(art[0].author_id) === input.userId) return {
		ok: false,
		message: "You cannot earn on your own article."
	};
	if (input.kind === "read") {
		if (num(input.dwellSeconds) < settings.minReadSeconds) return {
			ok: false,
			message: `Read at least ${settings.minReadSeconds} seconds to earn.`
		};
	}
	if ((await sql`
    select 1 as ok from reader_earn_events
    where user_id = ${input.userId} and article_id = ${input.articleId} and kind = ${input.kind}
    limit 1
  `)[0]) return {
		ok: false,
		message: "You already earned on this article for this action."
	};
	const amount = {
		read: settings.rateReadCents,
		share: settings.rateShareCents,
		like: settings.rateLikeCents,
		react: settings.rateReactCents,
		comment: settings.rateCommentCents
	}[input.kind] || 0;
	if (amount <= 0) return {
		ok: false,
		message: "Rate is zero."
	};
	const { fraudHold } = await import("./reward-policy.server-DEG0kJxW.js");
	const held = await fraudHold(sql, input.userId, settings);
	if (held) return {
		ok: false,
		message: held
	};
	const eventId = crypto.randomUUID();
	try {
		await sql`
      insert into reader_earn_events (id, user_id, article_id, kind, amount_cents, dwell_seconds)
      values (${eventId}, ${input.userId}, ${input.articleId}, ${input.kind}, ${amount}, ${num(input.dwellSeconds)})
    `;
	} catch {
		return {
			ok: false,
			message: "You already earned on this article for this action."
		};
	}
	const earnKind = input.kind === "read" ? "reader_read" : input.kind === "share" ? "reader_share" : input.kind === "like" ? "reader_like" : input.kind === "comment" ? "comment" : "reader_react";
	const refused = await awardReader(sql, input.userId, input.articleId, earnKind, amount, `re:${input.kind}:${input.articleId}:${input.userId}`, `Earn by ${input.kind}`);
	if (refused) {
		await sql`delete from reader_earn_events where id = ${eventId}`;
		return {
			ok: false,
			message: refused
		};
	}
	await awardReaderShare(sql, settings, input.userId, input.articleId, amount, eventId);
	await touchActivity(input.userId);
	return {
		ok: true,
		message: `You earned ${amount} cents.`,
		amountCents: amount
	};
}
/** Attach invite when someone joins with a ref code (call from ensureProfile path). */
async function attachInvite(inviteeUserId, referralCode) {
	if (!referralCode) return;
	const sql = await getSql();
	const code = referralCode.trim().slice(0, 32);
	const inviter = await sql`
    select user_id from profiles where referral_code = ${code} and user_id <> ${inviteeUserId} limit 1
  `;
	if (!inviter[0]) return;
	const inviterId = text(inviter[0].user_id);
	await sql`
    update profiles set referred_by = coalesce(nullif(referred_by, ''), ${inviterId}),
      invite_code_used = ${code}
    where user_id = ${inviteeUserId}
  `;
	await sql`
    insert into user_invites (id, inviter_user_id, invite_code, invitee_user_id, status, joined_at)
    values (${crypto.randomUUID()}, ${inviterId}, ${code}, ${inviteeUserId}, 'joined', now())
    on conflict (invite_code) do update set
      invitee_user_id = coalesce(user_invites.invitee_user_id, excluded.invitee_user_id),
      status = case when user_invites.status = 'rewarded' then 'rewarded' else 'joined' end,
      joined_at = coalesce(user_invites.joined_at, now())
  `;
}
createServerFn({ method: "GET" }).handler(createSsrRpc("7876999b0b71e4d705d52f51f380c43b97ab2b3bfe01c90c53a5d63e817ff787"));
var readerEarnSettingsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("3c4aa50eb07daddd2b0bb515591ec3616836ce3561bf234551d0767c78f35e14"));
var saveReaderEarnSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("7ba3833b7d6544efcbdc041252cb495605d661b7ce06fb8fd59922464b133616"));
var claimReaderEarnFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("b49be1aee4900aba4b358860d85f24fb55a6832049968de38c4b5c95f24ba3d0"));
var readerDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f4aa244294d26c935d4ead4081e42b8bc287eb58fec695c095969491cb14b617"));
var requestReaderPayoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("3510c7bee2f2b7f6a283d158dca70daa33caa7bd406b418c0da6c09ac476bba6"));
var startEarnDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("bb479ea3fceb8a9bce1727915c12bf0146ea87640a29332785b33ffb8bc48922"));
var pendingEarnUsersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4dad3f5b78dd572176dfa816bb6e2cdf90a39d0315204c3d56fec050064ca85d"));
var setEarnStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("b426d983b74f0961e4fe48e5f490150efead5b9c5ff556e0123280d530888410"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("39b8a766e5308f1433516d416cc06c10437cfb2bd277c64dab3900255f161c3b"));
/** Pays the inviter their share of this earning. */
async function awardReaderShare(sql, s, userId, articleId, amount, eventId) {
	const inviter = text((await sql`select referred_by from profiles where user_id = ${userId} limit 1`)[0]?.referred_by);
	const share = Math.floor(amount * (s.inviterSharePercent || 0) / 100);
	if (!inviter || inviter === userId || share <= 0) return;
	await awardReader(sql, inviter, articleId, "referral", share, `invshare:${eventId}`, "Share of an invited reader's earnings");
}
/** Admin: add money to the reward pool. Rewards are only paid from funded money. */
async function addRewardPoolFunding(adminId, cents, note) {
	return (await import("./reward-policy.server-DEG0kJxW.js")).fundPools(adminId, cents, note, "funding");
}
/** Admin: the reward pool ledger (funding entries) and current balances. */
async function listRewardPoolLedger() {
	await ensureRuntimeSchema();
	const rows = await (await getSql())`select id, kind, amount_cents, note, created_at from reward_pool_ledger order by created_at desc limit 50`;
	const s = await getReaderEarnSettings();
	return {
		fundedCents: s.poolFundedCents,
		paidCents: s.poolPaidCents,
		availableCents: s.poolFundedCents - s.poolPaidCents,
		entries: rows.map((r) => ({
			id: text(r.id),
			kind: text(r.kind),
			amountCents: num(r.amount_cents),
			note: text(r.note),
			createdAt: r.created_at ? new Date(r.created_at).toISOString() : ""
		}))
	};
}
//#endregion
export { reader_earn_exports as a, setEarnStatusFn as c, readerEarnSettingsAdminFn as i, startEarnDepositFn as l, pendingEarnUsersFn as n, requestReaderPayoutFn as o, readerDashboardFn as r, saveReaderEarnSettingsFn as s, claimReaderEarnFn as t };

//# sourceMappingURL=reader-earn-BCU3Xotg.js.map