import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { a as getSql } from "./db-dGiGG_k4.js";
import { t as authMiddleware } from "./middleware-BSHgyHUh.js";
//#region src/lib/news/reader-earn.ts?tss-serverfn-split
/**
* Reader earning: read / share / like / react once per article,
* verification deposits, invite + welcome bonuses, simple dashboard.
*/
var ensureRuntimeSchema = async () => (await import("./runtime-schema.server-U-bLm3GH.js").then((n) => n.n)).ensureRuntimeSchema();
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
async function saveReaderEarnSettings(adminId, input) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	await sql`
    update site_settings set
      reader_earn_enabled = ${Boolean(input.enabled)},
      reader_earn_read_enabled = ${Boolean(input.readEnabled)},
      reader_earn_share_enabled = ${Boolean(input.shareEnabled)},
      reader_earn_like_enabled = ${Boolean(input.likeEnabled)},
      reader_earn_react_enabled = ${Boolean(input.reactEnabled)},
      reader_rate_read_cents = ${Math.max(0, num(input.rateReadCents))},
      reader_rate_share_cents = ${Math.max(0, num(input.rateShareCents))},
      reader_rate_like_cents = ${Math.max(0, num(input.rateLikeCents))},
      reader_rate_react_cents = ${Math.max(0, num(input.rateReactCents))},
      reader_min_read_seconds = ${Math.max(5, num(input.minReadSeconds) || 20)},
      reader_min_payout_cents = ${Math.max(0, num(input.minPayoutCents))},
      reader_show_earn_badge = ${Boolean(input.showEarnBadge)},
      earn_verify_deposit_enabled = ${Boolean(input.verifyDepositEnabled)},
      earn_verify_deposit_cents = ${Math.max(0, num(input.verifyDepositCents))},
      author_verify_deposit_enabled = ${Boolean(input.authorVerifyDepositEnabled)},
      author_verify_deposit_cents = ${Math.max(0, num(input.authorVerifyDepositCents))},
      earn_verify_info = ${(input.verifyInfo || DEFAULT_VERIFY_INFO).slice(0, 2e3)},
      author_verify_info = ${(input.authorVerifyInfo || DEFAULT_AUTHOR_INFO).slice(0, 2e3)},
      invite_earn_enabled = ${Boolean(input.inviteEnabled)},
      invite_bonus_cents = ${Math.max(0, num(input.inviteBonusCents))},
      welcome_bonus_cents = ${Math.max(0, num(input.welcomeBonusCents))},
      welcome_bonus_requires_activity = ${Boolean(input.welcomeRequiresActivity)},
      reader_inviter_share_percent = ${Math.min(100, Math.max(0, Math.round(Number(input.inviterSharePercent) || 0)))},
      reader_daily_budget_cents = ${Math.max(0, Math.round(Number(input.dailyBudgetCents) || 0))},
      reader_monthly_budget_cents = ${Math.max(0, Math.round(Number(input.monthlyBudgetCents) || 0))},
      reader_rate_comment_cents = ${Math.max(0, Math.round(Number(input.rateCommentCents) || 0))},
      reader_pool_share_percent = ${Math.min(100, Math.max(0, Math.round(Number(input.readerPoolSharePercent) || 0)))},
      reader_ad_revenue_percent = ${Math.min(100, Math.max(0, Math.round(Number(input.adRevenuePercent) || 0)))},
      reader_max_credits_per_hour = ${Math.max(0, Math.round(Number(input.maxCreditsPerHour) || 0))},
      updated_at = now()
    where id = 1
  `;
	return "Reader earning settings saved.";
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
	const { fraudHold } = await import("./reward-policy.server-bD2AnXDE.js");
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
async function getReaderDashboard(userId) {
	const sql = await getSql();
	const settings = await getReaderEarnSettings();
	const profile = await getProfileEarn(sql, userId);
	if (!profile) throw new Error("Profile not found. Open the desk once after signing in.");
	const { myWallet } = await import("./finance-ops.server-CCI9-mBW.js");
	const wallet = (await myWallet(userId)).totals;
	const counts = await sql`
    select
      coalesce(sum(case when kind = 'read' then 1 else 0 end), 0)::int as reads,
      coalesce(sum(case when kind = 'share' then 1 else 0 end), 0)::int as shares,
      coalesce(sum(case when kind = 'like' then 1 else 0 end), 0)::int as likes,
      coalesce(sum(case when kind = 'react' then 1 else 0 end), 0)::int as reacts
    from reader_earn_events where user_id = ${userId}
  `;
	const recent = await sql`
    select e.kind, e.amount_cents, e.created_at, a.title, a.slug
    from reader_earn_events e
    left join articles a on a.id = e.article_id
    where e.user_id = ${userId}
    order by e.created_at desc limit 20
  `;
	let inviteCode = text(profile.referral_code);
	if (settings.inviteEnabled && inviteCode) {
		if (!(await sql`select id from user_invites where invite_code = ${inviteCode}`)[0]) await sql`
        insert into user_invites (id, inviter_user_id, invite_code, status)
        values (${crypto.randomUUID()}, ${userId}, ${inviteCode}, 'open')
        on conflict (invite_code) do nothing
      `;
	}
	const available = num(wallet?.available);
	const pending = num(wallet?.pending);
	const paidOut = num(wallet?.paid);
	const balance = available;
	return {
		settings: {
			enabled: settings.enabled,
			minPayoutCents: settings.minPayoutCents,
			currency: settings.currency,
			showEarnBadge: settings.showEarnBadge,
			verifyDepositEnabled: settings.verifyDepositEnabled,
			verifyDepositCents: settings.verifyDepositCents,
			verifyInfo: settings.verifyInfo,
			authorVerifyDepositEnabled: settings.authorVerifyDepositEnabled,
			authorVerifyDepositCents: settings.authorVerifyDepositCents,
			authorVerifyInfo: settings.authorVerifyInfo,
			inviteEnabled: settings.inviteEnabled,
			inviteBonusCents: settings.inviteBonusCents,
			welcomeBonusCents: settings.welcomeBonusCents,
			rateReadCents: settings.rateReadCents,
			rateShareCents: settings.rateShareCents,
			rateLikeCents: settings.rateLikeCents,
			rateReactCents: settings.rateReactCents,
			minReadSeconds: settings.minReadSeconds,
			readEnabled: settings.readEnabled,
			shareEnabled: settings.shareEnabled,
			likeEnabled: settings.likeEnabled,
			reactEnabled: settings.reactEnabled
		},
		profile: {
			displayName: text(profile.display_name),
			role: text(profile.role),
			earnStatus: text(profile.earn_status) || "pending",
			earnDepositPaid: flag(profile.earn_deposit_paid),
			welcomeBonusPaid: flag(profile.welcome_bonus_paid),
			referralCode: inviteCode
		},
		balanceCents: balance,
		availableCents: available,
		pendingCents: pending,
		paidOutCents: paidOut,
		articlesRead: num(counts[0]?.reads),
		articlesShared: num(counts[0]?.shares),
		articlesLiked: num(counts[0]?.likes),
		articlesReacted: num(counts[0]?.reacts),
		recent: recent.map((r) => ({
			kind: text(r.kind),
			amountCents: num(r.amount_cents),
			title: text(r.title),
			slug: text(r.slug),
			createdAt: String(r.created_at)
		})),
		canWithdraw: balance >= settings.minPayoutCents && text(profile.earn_status) === "approved"
	};
}
async function requestReaderPayout(userId, mpesaPhone) {
	const sql = await getSql();
	const dash = await getReaderDashboard(userId);
	if (!dash.canWithdraw) return {
		ok: false,
		message: `Minimum withdrawal is ${dash.settings.minPayoutCents} cents and your account must be approved. Balance: ${dash.balanceCents}.`
	};
	const phone = mpesaPhone.replace(/\s+/g, "").slice(0, 20);
	if (phone.length < 9) return {
		ok: false,
		message: "Enter a valid M-Pesa phone number."
	};
	try {
		await sql.query(`select fin_request_reward_payout($1,$2,$3)`, [
			userId,
			phone,
			dash.settings.minPayoutCents
		]);
	} catch (err) {
		return {
			ok: false,
			message: err instanceof Error ? err.message : "Withdrawal failed."
		};
	}
	return {
		ok: true,
		message: `Withdrawal requested to ${phone}. An admin will review and send it.`
	};
}
async function listPendingEarnUsers(adminId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || ![
		"admin",
		"super_admin",
		"editor"
	].includes(text(me[0].role))) throw new Error("Staff only.");
	return (await sql`
    select user_id, display_name, handle, role, earn_status, earn_deposit_paid, created_at, referred_by
    from profiles
    where earn_status in ('pending', 'deposit_pending')
    order by created_at asc
    limit 100
  `).map((r) => ({
		userId: text(r.user_id),
		displayName: text(r.display_name),
		handle: text(r.handle),
		role: text(r.role),
		earnStatus: text(r.earn_status),
		depositPaid: flag(r.earn_deposit_paid),
		createdAt: String(r.created_at),
		referredBy: text(r.referred_by)
	}));
}
async function setEarnStatus(adminId, userId, status) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	await sql`
    update profiles set
      earn_status = ${status},
      earn_approved_at = case when ${status} = 'approved' then now() else earn_approved_at end,
      earn_approved_by = case when ${status} = 'approved' then ${adminId} else earn_approved_by end
    where user_id = ${userId}
  `;
	return `Earn status set to ${status}.`;
}
async function confirmEarnDeposit(input) {
	const sql = await getSql();
	const settings = await getReaderEarnSettings();
	const expected = input.purpose === "author" ? settings.authorVerifyDepositCents : settings.verifyDepositCents;
	if (input.amountCents + 1 < expected) return {
		ok: false,
		message: "Deposit amount too low."
	};
	await sql`
    insert into earn_verify_deposits (id, user_id, purpose, amount_cents, status, payment_ref, mpesa_phone, paid_at)
    values (
      ${crypto.randomUUID()}, ${input.userId}, ${input.purpose}, ${input.amountCents}, 'paid',
      ${input.paymentRef.slice(0, 80)}, ${(input.phone || "").slice(0, 20)}, now()
    )
  `;
	await sql`
    update profiles set
      earn_deposit_paid = true,
      earn_deposit_ref = ${input.paymentRef.slice(0, 80)},
      earn_status = 'approved',
      earn_approved_at = now(),
      earn_approved_by = 'deposit'
    where user_id = ${input.userId}
  `;
	if (input.purpose === "author") await sql`
      update profiles set application_status = 'approved'
      where user_id = ${input.userId} and application_status in ('pending', 'none')
    `;
	return {
		ok: true,
		message: "Deposit confirmed. Account approved to earn."
	};
}
async function startEarnDeposit(userId, purpose, phone) {
	const sql = await getSql();
	const settings = await getReaderEarnSettings();
	if (purpose === "reader" && !settings.verifyDepositEnabled) return {
		ok: false,
		message: "Verification deposit is disabled."
	};
	if (purpose === "author" && !settings.authorVerifyDepositEnabled) return {
		ok: false,
		message: "Author verification deposit is disabled."
	};
	const amount = purpose === "author" ? settings.authorVerifyDepositCents : settings.verifyDepositCents;
	if (amount <= 0) return {
		ok: false,
		message: "Deposit amount not configured."
	};
	const cleanPhone = phone.replace(/\s+/g, "").slice(0, 20);
	if (cleanPhone.length < 9) return {
		ok: false,
		message: "Enter a valid M-Pesa number."
	};
	const id = crypto.randomUUID();
	await sql`
    insert into earn_verify_deposits (id, user_id, purpose, amount_cents, status, mpesa_phone)
    values (${id}, ${userId}, ${purpose}, ${amount}, 'pending', ${cleanPhone})
  `;
	await sql`update profiles set earn_status = 'deposit_pending' where user_id = ${userId} and earn_status = 'pending'`;
	try {
		const mpesa = await import("./mpesa-C2Ve3rFK.js").then((n) => n.n);
		if (typeof mpesa.stkPush === "function") {
			const res = await mpesa.stkPush({
				phone: cleanPhone,
				amountCents: amount,
				accountRef: `earn-${id.slice(0, 8)}`,
				description: "Ledgerline earn verification"
			});
			if (res?.checkoutId) await sql`update earn_verify_deposits set payment_ref = ${String(res.checkoutId)} where id = ${id}`;
		}
	} catch {}
	return {
		ok: true,
		message: `Deposit of ${amount} cents initiated to ${cleanPhone}. On payment you are approved automatically. LedgerlinePress can also confirm manually.`,
		depositId: id,
		amountCents: amount
	};
}
async function adminConfirmDeposit(adminId, depositId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	const rows = await sql`select * from earn_verify_deposits where id = ${depositId}`;
	if (!rows[0]) throw new Error("Deposit not found.");
	const d = rows[0];
	if (text(d.status) === "paid") return "Already paid.";
	return confirmEarnDeposit({
		userId: text(d.user_id),
		purpose: text(d.purpose) === "author" ? "author" : "reader",
		amountCents: num(d.amount_cents),
		paymentRef: text(d.payment_ref) || `manual:${depositId}`,
		phone: text(d.mpesa_phone)
	}).then((r) => r.message);
}
var readerEarnSettingsPublicFn_createServerFn_handler = createServerRpc({
	id: "7876999b0b71e4d705d52f51f380c43b97ab2b3bfe01c90c53a5d63e817ff787",
	name: "readerEarnSettingsPublicFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => readerEarnSettingsPublicFn.__executeServer(opts));
var readerEarnSettingsPublicFn = createServerFn({ method: "GET" }).handler(readerEarnSettingsPublicFn_createServerFn_handler, async () => {
	const s = await getReaderEarnSettings();
	return {
		enabled: s.enabled,
		showEarnBadge: s.showEarnBadge && s.enabled,
		readEnabled: s.readEnabled,
		shareEnabled: s.shareEnabled,
		likeEnabled: s.likeEnabled,
		reactEnabled: s.reactEnabled,
		rateReadCents: s.rateReadCents,
		rateShareCents: s.rateShareCents,
		rateLikeCents: s.rateLikeCents,
		rateReactCents: s.rateReactCents,
		minReadSeconds: s.minReadSeconds,
		currency: s.currency,
		inviteEnabled: s.inviteEnabled
	};
});
var readerEarnSettingsAdminFn_createServerFn_handler = createServerRpc({
	id: "3c4aa50eb07daddd2b0bb515591ec3616836ce3561bf234551d0767c78f35e14",
	name: "readerEarnSettingsAdminFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => readerEarnSettingsAdminFn.__executeServer(opts));
var readerEarnSettingsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(readerEarnSettingsAdminFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in required.");
	return getReaderEarnSettings();
});
var saveReaderEarnSettingsFn_createServerFn_handler = createServerRpc({
	id: "7ba3833b7d6544efcbdc041252cb495605d661b7ce06fb8fd59922464b133616",
	name: "saveReaderEarnSettingsFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => saveReaderEarnSettingsFn.__executeServer(opts));
var saveReaderEarnSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(saveReaderEarnSettingsFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in required.");
	return saveReaderEarnSettings(context.userId, data);
});
var claimReaderEarnFn_createServerFn_handler = createServerRpc({
	id: "b49be1aee4900aba4b358860d85f24fb55a6832049968de38c4b5c95f24ba3d0",
	name: "claimReaderEarnFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => claimReaderEarnFn.__executeServer(opts));
var claimReaderEarnFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(claimReaderEarnFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) return {
		ok: false,
		message: "Sign in to earn."
	};
	return claimReaderEarn({
		userId: context.userId,
		articleId: data.articleId,
		kind: data.kind,
		dwellSeconds: data.dwellSeconds
	});
});
var readerDashboardFn_createServerFn_handler = createServerRpc({
	id: "f4aa244294d26c935d4ead4081e42b8bc287eb58fec695c095969491cb14b617",
	name: "readerDashboardFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => readerDashboardFn.__executeServer(opts));
var readerDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(readerDashboardFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in required.");
	return getReaderDashboard(context.userId);
});
var requestReaderPayoutFn_createServerFn_handler = createServerRpc({
	id: "3510c7bee2f2b7f6a283d158dca70daa33caa7bd406b418c0da6c09ac476bba6",
	name: "requestReaderPayoutFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => requestReaderPayoutFn.__executeServer(opts));
var requestReaderPayoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(requestReaderPayoutFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) return {
		ok: false,
		message: "Sign in required."
	};
	return requestReaderPayout(context.userId, data.mpesaPhone);
});
var startEarnDepositFn_createServerFn_handler = createServerRpc({
	id: "bb479ea3fceb8a9bce1727915c12bf0146ea87640a29332785b33ffb8bc48922",
	name: "startEarnDepositFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => startEarnDepositFn.__executeServer(opts));
var startEarnDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(startEarnDepositFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) return {
		ok: false,
		message: "Sign in required."
	};
	return startEarnDeposit(context.userId, data.purpose, data.phone);
});
var pendingEarnUsersFn_createServerFn_handler = createServerRpc({
	id: "4dad3f5b78dd572176dfa816bb6e2cdf90a39d0315204c3d56fec050064ca85d",
	name: "pendingEarnUsersFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => pendingEarnUsersFn.__executeServer(opts));
var pendingEarnUsersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(pendingEarnUsersFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in required.");
	return listPendingEarnUsers(context.userId);
});
var setEarnStatusFn_createServerFn_handler = createServerRpc({
	id: "b426d983b74f0961e4fe48e5f490150efead5b9c5ff556e0123280d530888410",
	name: "setEarnStatusFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => setEarnStatusFn.__executeServer(opts));
var setEarnStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(setEarnStatusFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in required.");
	return setEarnStatus(context.userId, data.userId, data.status);
});
var adminConfirmEarnDepositFn_createServerFn_handler = createServerRpc({
	id: "39b8a766e5308f1433516d416cc06c10437cfb2bd277c64dab3900255f161c3b",
	name: "adminConfirmEarnDepositFn",
	filename: "src/lib/news/reader-earn.ts"
}, (opts) => adminConfirmEarnDepositFn.__executeServer(opts));
var adminConfirmEarnDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(adminConfirmEarnDepositFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in required.");
	return adminConfirmDeposit(context.userId, data.depositId);
});
/** Pays the inviter their share of this earning. */
async function awardReaderShare(sql, s, userId, articleId, amount, eventId) {
	const inviter = text((await sql`select referred_by from profiles where user_id = ${userId} limit 1`)[0]?.referred_by);
	const share = Math.floor(amount * (s.inviterSharePercent || 0) / 100);
	if (!inviter || inviter === userId || share <= 0) return;
	await awardReader(sql, inviter, articleId, "referral", share, `invshare:${eventId}`, "Share of an invited reader's earnings");
}
//#endregion
export { adminConfirmEarnDepositFn_createServerFn_handler, claimReaderEarnFn_createServerFn_handler, pendingEarnUsersFn_createServerFn_handler, readerDashboardFn_createServerFn_handler, readerEarnSettingsAdminFn_createServerFn_handler, readerEarnSettingsPublicFn_createServerFn_handler, requestReaderPayoutFn_createServerFn_handler, saveReaderEarnSettingsFn_createServerFn_handler, setEarnStatusFn_createServerFn_handler, startEarnDepositFn_createServerFn_handler };

//# sourceMappingURL=reader-earn-BNDilx3E.js.map