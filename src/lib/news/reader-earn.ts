/**
 * Reader earning: read / share / like / react once per article,
 * verification deposits, invite + welcome bonuses, simple dashboard.
 */
import { createServerOnlyFn, createServerFn } from "@tanstack/react-start";

const ensureReaderEarnRuntimeSchema = createServerOnlyFn(async () => {
  const { ensureRuntimeSchema } = await import("./runtime-schema.server");
  await ensureRuntimeSchema();
});
import { getSql } from "@/lib/db";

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

export type ReaderEarnSettings = {
  enabled: boolean;
  readEnabled: boolean;
  shareEnabled: boolean;
  likeEnabled: boolean;
  reactEnabled: boolean;
  rateReadCents: number;
  rateShareCents: number;
  rateLikeCents: number;
  rateReactCents: number;
  minReadSeconds: number;
  minPayoutCents: number;
  showEarnBadge: boolean;
  verifyDepositEnabled: boolean;
  verifyDepositCents: number;
  authorVerifyDepositEnabled: boolean;
  authorVerifyDepositCents: number;
  verifyInfo: string;
  authorVerifyInfo: string;
  inviteEnabled: boolean;
  inviteBonusCents: number;
  welcomeBonusCents: number;
  welcomeRequiresActivity: boolean;
  currency: string;
  /** Share of an invited reader's earnings paid to the inviter (percent). */
  inviterSharePercent: number;
  /** Maximum reader rewards per day, in cents. 0 means no daily limit. */
  dailyBudgetCents: number;
  /** Money added to the reward pool by the admin, in cents. Rewards are paid only from this. */
  poolFundedCents: number;
  /** Money already paid out from the pool, in cents. */
  poolPaidCents: number;
  /** Maximum reader rewards per calendar month, in cents. 0 means no monthly limit. */
  monthlyBudgetCents: number;
};

const DEFAULT_VERIFY_INFO =
  "A small verification deposit confirms you are a real person and helps us prevent fake accounts. Depositing the amount set by LedgerlinePress approves your earning account automatically so you can start earning right away. If you prefer not to deposit, LedgerlinePress staff will review your account manually — this can take longer.";

const DEFAULT_AUTHOR_INFO =
  "Authors who pay the verification deposit are approved faster because the deposit proves seriousness and reduces spam applications. Your deposit is recorded on your account. Manual review remains available if you choose not to deposit.";

export async function getReaderEarnSettings(): Promise<ReaderEarnSettings> {
  await ensureReaderEarnRuntimeSchema();
  const sql = await getSql();
  try {
    const rows = await sql`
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
        reader_monthly_budget_cents
      from site_settings where id = 1
    `;
    const r = rows[0] || {};
    return {
      enabled: flag(r.reader_earn_enabled),
      inviterSharePercent: r.reader_inviter_share_percent == null ? 10 : Math.min(100, Math.max(0, Math.round(Number(r.reader_inviter_share_percent) || 0))),
      dailyBudgetCents: Math.max(0, Math.round(Number(r.reader_daily_budget_cents) || 0)),
      poolFundedCents: Math.max(0, Number(r.reader_pool_funded_cents) || 0),
      poolPaidCents: Math.max(0, Number(r.reader_pool_paid_cents) || 0),
      monthlyBudgetCents: Math.max(0, Math.round(Number(r.reader_monthly_budget_cents) || 0)),
      readEnabled: r.reader_earn_read_enabled == null ? true : flag(r.reader_earn_read_enabled),
      shareEnabled: r.reader_earn_share_enabled == null ? true : flag(r.reader_earn_share_enabled),
      likeEnabled: r.reader_earn_like_enabled == null ? true : flag(r.reader_earn_like_enabled),
      reactEnabled: r.reader_earn_react_enabled == null ? true : flag(r.reader_earn_react_enabled),
      rateReadCents: num(r.reader_rate_read_cents) || 50,
      rateShareCents: num(r.reader_rate_share_cents) || 100,
      rateLikeCents: num(r.reader_rate_like_cents) || 30,
      rateReactCents: num(r.reader_rate_react_cents) || 20,
      minReadSeconds: Math.max(5, num(r.reader_min_read_seconds) || 20),
      minPayoutCents: Math.max(0, num(r.reader_min_payout_cents) || 50000),
      showEarnBadge: r.reader_show_earn_badge == null ? true : flag(r.reader_show_earn_badge),
      verifyDepositEnabled: r.earn_verify_deposit_enabled == null ? true : flag(r.earn_verify_deposit_enabled),
      verifyDepositCents: Math.max(0, num(r.earn_verify_deposit_cents) || 10000),
      authorVerifyDepositEnabled:
        r.author_verify_deposit_enabled == null ? true : flag(r.author_verify_deposit_enabled),
      authorVerifyDepositCents: Math.max(0, num(r.author_verify_deposit_cents) || 20000),
      verifyInfo: text(r.earn_verify_info) || DEFAULT_VERIFY_INFO,
      authorVerifyInfo: text(r.author_verify_info) || DEFAULT_AUTHOR_INFO,
      inviteEnabled: r.invite_earn_enabled == null ? true : flag(r.invite_earn_enabled),
      inviteBonusCents: Math.max(0, num(r.invite_bonus_cents) || 5000),
      welcomeBonusCents: Math.max(0, num(r.welcome_bonus_cents) || 3000),
      welcomeRequiresActivity:
        r.welcome_bonus_requires_activity == null ? true : flag(r.welcome_bonus_requires_activity),
      currency: text(r.currency) || "KES",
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
      minPayoutCents: 50000,
      showEarnBadge: true,
      verifyDepositEnabled: true,
      verifyDepositCents: 10000,
      authorVerifyDepositEnabled: true,
      authorVerifyDepositCents: 20000,
      verifyInfo: DEFAULT_VERIFY_INFO,
      authorVerifyInfo: DEFAULT_AUTHOR_INFO,
      inviteEnabled: true,
      inviteBonusCents: 5000,
      inviterSharePercent: 10,
      dailyBudgetCents: 0,
      poolFundedCents: 0,
      poolPaidCents: 0,
      monthlyBudgetCents: 0,
      welcomeBonusCents: 3000,
      welcomeRequiresActivity: true,
      currency: "KES",
    };
  }
}

export async function saveReaderEarnSettings(
  adminId: string,
  input: Partial<ReaderEarnSettings>,
): Promise<string> {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) {
    throw new Error("Admins only.");
  }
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
      earn_verify_info = ${(input.verifyInfo || DEFAULT_VERIFY_INFO).slice(0, 2000)},
      author_verify_info = ${(input.authorVerifyInfo || DEFAULT_AUTHOR_INFO).slice(0, 2000)},
      invite_earn_enabled = ${Boolean(input.inviteEnabled)},
      invite_bonus_cents = ${Math.max(0, num(input.inviteBonusCents))},
      welcome_bonus_cents = ${Math.max(0, num(input.welcomeBonusCents))},
      welcome_bonus_requires_activity = ${Boolean(input.welcomeRequiresActivity)},
      reader_inviter_share_percent = ${Math.min(100, Math.max(0, Math.round(Number(input.inviterSharePercent) || 0)))},
      reader_daily_budget_cents = ${Math.max(0, Math.round(Number(input.dailyBudgetCents) || 0))},
      reader_monthly_budget_cents = ${Math.max(0, Math.round(Number(input.monthlyBudgetCents) || 0))},
      updated_at = now()
    where id = 1
  `;
  return "Reader earning settings saved.";
}

async function getProfileEarn(sql: Awaited<ReturnType<typeof getSql>>, userId: string) {
  const rows = await sql`
    select user_id, role, status, earn_status, earn_deposit_paid, welcome_bonus_paid,
      first_activity_at, referral_code, referred_by, earnings_disabled, display_name
    from profiles where user_id = ${userId}
  `;
  return rows[0] || null;
}

function canEarn(profile: Record<string, any> | null): { ok: boolean; reason: string } {
  if (!profile) return { ok: false, reason: "Sign in to earn." };
  if (text(profile.status) === "blocked") return { ok: false, reason: "Account blocked." };
  if (flag(profile.earnings_disabled)) return { ok: false, reason: "Earnings disabled." };
  const es = text(profile.earn_status) || "pending";
  if (es === "suspended" || es === "rejected") return { ok: false, reason: "Earning not allowed on this account." };
  if (es !== "approved") {
    return {
      ok: false,
      reason: "Verify your account to start earning. Pay the deposit for instant approval, or wait for admin review.",
    };
  }
  return { ok: true, reason: "" };
}

async function awardReader(
  sql: Awaited<ReturnType<typeof getSql>>,
  userId: string,
  articleId: string | null,
  kind: string,
  amount: number,
  refKey: string,
  note: string,
) {
  if (amount <= 0) return;
  const delayRows = await sql`select coalesce(earnings_delay_hours, 24) as h from site_settings where id = 1`;
  const delayH = Number(delayRows[0]?.h ?? 24);
  const status = delayH > 0 ? "pending" : "available";
  await sql`
    insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
    values (
      ${crypto.randomUUID()}, ${userId}, ${articleId}, ${kind}, ${amount}, ${refKey}, ${note},
      ${status}, now() + (${delayH} || ' hours')::interval
    )
    on conflict (ref_key) do nothing
  `;
  await sql`update earnings set status = 'available' where status = 'pending' and available_at is not null and available_at <= now()`;
}

/** Mark first activity and grant welcome + invite bonuses when eligible. */
export async function touchActivity(userId: string): Promise<void> {
  const sql = await getSql();
  const settings = await getReaderEarnSettings();
  const profile = await getProfileEarn(sql, userId);
  if (!profile) return;

  if (!profile.first_activity_at) {
    await sql`update profiles set first_activity_at = now() where user_id = ${userId} and first_activity_at is null`;
  }

  // Welcome bonus after first activity
  if (
    settings.inviteEnabled &&
    settings.welcomeBonusCents > 0 &&
    !flag(profile.welcome_bonus_paid)
  ) {
    const needsActivity = settings.welcomeRequiresActivity;
    const hasActivity = Boolean(profile.first_activity_at) || true; // just set above
    if (!needsActivity || hasActivity) {
      await awardReader(
        sql,
        userId,
        null,
        "welcome_bonus",
        settings.welcomeBonusCents,
        `welcome:${userId}`,
        "Welcome bonus",
      );
      await sql`update profiles set welcome_bonus_paid = true where user_id = ${userId}`;

      // Reward inviter
      const referredBy = text(profile.referred_by);
      if (referredBy && settings.inviteBonusCents > 0) {
        await awardReader(
          sql,
          referredBy,
          null,
          "invite_bonus",
          settings.inviteBonusCents,
          `invite-bonus:${userId}`,
          "Invite friend bonus",
        );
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

type EarnKind = "read" | "share" | "like" | "react";

export async function claimReaderEarn(input: {
  userId: string;
  articleId: string;
  kind: EarnKind;
  dwellSeconds?: number;
}): Promise<{ ok: boolean; message: string; amountCents?: number }> {
  const sql = await getSql();
  const settings = await getReaderEarnSettings();
  if (!settings.enabled) return { ok: false, message: "Reader earning is turned off." };

  const kindOn =
    (input.kind === "read" && settings.readEnabled) ||
    (input.kind === "share" && settings.shareEnabled) ||
    (input.kind === "like" && settings.likeEnabled) ||
    (input.kind === "react" && settings.reactEnabled);
  if (!kindOn) return { ok: false, message: `Earning by ${input.kind} is disabled.` };

  const profile = await getProfileEarn(sql, input.userId);
  const gate = canEarn(profile);
  if (!gate.ok) return { ok: false, message: gate.reason };

  const art = await sql`select id, author_id, status from articles where id = ${input.articleId}`;
  if (!art[0] || text(art[0].status) !== "approved") {
    return { ok: false, message: "Article is not available for earning." };
  }
  const authorId = text(art[0].author_id);

  // Authors (and anyone) cannot earn on their own article
  if (authorId === input.userId) {
    return { ok: false, message: "You cannot earn on your own article." };
  }

  if (input.kind === "read") {
    const dwell = num(input.dwellSeconds);
    if (dwell < settings.minReadSeconds) {
      return {
        ok: false,
        message: `Read at least ${settings.minReadSeconds} seconds to earn.`,
      };
    }
  }

  // Already earned on this article for this action?
  const existing = await sql`
    select 1 as ok from reader_earn_events
    where user_id = ${input.userId} and article_id = ${input.articleId} and kind = ${input.kind}
    limit 1
  `;
  if (existing[0]) {
    return { ok: false, message: "You already earned on this article for this action." };
  }

  const rateMap: Record<EarnKind, number> = {
    read: settings.rateReadCents,
    share: settings.rateShareCents,
    like: settings.rateLikeCents,
    react: settings.rateReactCents,
  };
  const amount = rateMap[input.kind] || 0;
  if (amount <= 0) return { ok: false, message: "Rate is zero." };

  const blocked = await rewardBudgetBlock(sql, settings, amount);
  if (blocked) return { ok: false, message: blocked };

  const eventId = crypto.randomUUID();
  try {
    await sql`
      insert into reader_earn_events (id, user_id, article_id, kind, amount_cents, dwell_seconds)
      values (${eventId}, ${input.userId}, ${input.articleId}, ${input.kind}, ${amount}, ${num(input.dwellSeconds)})
    `;
  } catch {
    return { ok: false, message: "You already earned on this article for this action." };
  }

  const earnKind =
    input.kind === "read"
      ? "reader_read"
      : input.kind === "share"
        ? "reader_share"
        : input.kind === "like"
          ? "reader_like"
          : "reader_react";

  await awardReader(
    sql,
    input.userId,
    input.articleId,
    earnKind,
    amount,
    `re:${input.kind}:${input.articleId}:${input.userId}`,
    `Earn by ${input.kind}`,
  );

  await awardReaderShare(sql, settings, input.userId, input.articleId, amount, eventId);

  await touchActivity(input.userId);

  return { ok: true, message: `You earned ${amount} cents.`, amountCents: amount };
}

export async function getReaderDashboard(userId: string) {
  const sql = await getSql();
  const settings = await getReaderEarnSettings();
  const profile = await getProfileEarn(sql, userId);
  if (!profile) throw new Error("Profile not found. Open the desk once after signing in.");

  const money = await sql`
    select
      coalesce((select sum(amount_cents)::int from earnings where user_id = ${userId}
        and kind in ('reader_read','reader_share','reader_like','reader_react','welcome_bonus','invite_bonus')
        and coalesce(status, 'available') = 'available' and coalesce(reverse_reason, '') = ''), 0) as available,
      coalesce((select sum(amount_cents)::int from earnings where user_id = ${userId}
        and kind in ('reader_read','reader_share','reader_like','reader_react','welcome_bonus','invite_bonus')
        and coalesce(status, 'pending') = 'pending'), 0) as pending,
      coalesce((select sum(amount_cents)::int from payouts where user_id = ${userId}
        and status in ('pending','approved','processing','paid','complete','scheduled')), 0) as paid_out
  `;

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

  // Ensure personal invite code row
  let inviteCode = text(profile.referral_code);
  if (settings.inviteEnabled && inviteCode) {
    const inv = await sql`select id from user_invites where invite_code = ${inviteCode}`;
    if (!inv[0]) {
      await sql`
        insert into user_invites (id, inviter_user_id, invite_code, status)
        values (${crypto.randomUUID()}, ${userId}, ${inviteCode}, 'open')
        on conflict (invite_code) do nothing
      `;
    }
  }

  const available = num(money[0]?.available);
  const pending = num(money[0]?.pending);
  const paidOut = num(money[0]?.paid_out);
  const balance = Math.max(0, available - paidOut);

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
      reactEnabled: settings.reactEnabled,
    },
    profile: {
      displayName: text(profile.display_name),
      role: text(profile.role),
      earnStatus: text(profile.earn_status) || "pending",
      earnDepositPaid: flag(profile.earn_deposit_paid),
      welcomeBonusPaid: flag(profile.welcome_bonus_paid),
      referralCode: inviteCode,
    },
    balanceCents: balance,
    availableCents: available,
    pendingCents: pending,
    paidOutCents: paidOut,
    articlesRead: num(counts[0]?.reads),
    articlesShared: num(counts[0]?.shares),
    articlesLiked: num(counts[0]?.likes),
    articlesReacted: num(counts[0]?.reacts),
    recent: recent.map((r: Record<string, any>) => ({
      kind: text(r.kind),
      amountCents: num(r.amount_cents),
      title: text(r.title),
      slug: text(r.slug),
      createdAt: String(r.created_at),
    })),
    canWithdraw: balance >= settings.minPayoutCents && text(profile.earn_status) === "approved",
  };
}

export async function requestReaderPayout(
  userId: string,
  mpesaPhone: string,
): Promise<{ ok: boolean; message: string }> {
  const sql = await getSql();
  const dash = await getReaderDashboard(userId);
  if (!dash.canWithdraw) {
    return {
      ok: false,
      message: `Minimum withdrawal is ${dash.settings.minPayoutCents} cents and your account must be approved. Balance: ${dash.balanceCents}.`,
    };
  }
  const phone = mpesaPhone.replace(/\s+/g, "").slice(0, 20);
  if (phone.length < 9) return { ok: false, message: "Enter a valid M-Pesa phone number." };

  const amount = dash.balanceCents;
  const id = crypto.randomUUID();
  const period = `reader-${new Date().toISOString().slice(0, 10)}-${id.slice(0, 8)}`;
  await sql`
    insert into payouts (id, user_id, amount_cents, method, status, period, detail)
    values (
      ${id}, ${userId}, ${amount}, 'mpesa', 'pending', ${period}, ${phone}
    )
    on conflict (user_id, period) do nothing
  `;
  try {
    await sql`update payouts set method_code = 'mpesa', admin_note = ${'Reader withdraw request'} where id = ${id}`;
  } catch {
    /* optional columns */
  }

  return {
    ok: true,
    message: `Withdrawal of ${amount} cents requested to ${phone}. Admin will process it.`,
  };
}

/** Admin: list users pending earn approval */
export async function listPendingEarnUsers(adminId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin", "editor"].includes(text(me[0].role))) {
    throw new Error("Staff only.");
  }
  const rows = await sql`
    select user_id, display_name, handle, role, earn_status, earn_deposit_paid, created_at, referred_by
    from profiles
    where earn_status in ('pending', 'deposit_pending')
    order by created_at asc
    limit 100
  `;
  return rows.map((r: Record<string, any>) => ({
    userId: text(r.user_id),
    displayName: text(r.display_name),
    handle: text(r.handle),
    role: text(r.role),
    earnStatus: text(r.earn_status),
    depositPaid: flag(r.earn_deposit_paid),
    createdAt: String(r.created_at),
    referredBy: text(r.referred_by),
  }));
}

export async function setEarnStatus(
  adminId: string,
  userId: string,
  status: "approved" | "rejected" | "suspended" | "pending",
): Promise<string> {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) {
    throw new Error("Admins only.");
  }
  await sql`
    update profiles set
      earn_status = ${status},
      earn_approved_at = case when ${status} = 'approved' then now() else earn_approved_at end,
      earn_approved_by = case when ${status} = 'approved' then ${adminId} else earn_approved_by end
    where user_id = ${userId}
  `;
  return `Earn status set to ${status}.`;
}

/**
 * Record a verification deposit as paid → auto-approve earning.
 * Call from M-Pesa callback or admin manual confirm.
 */
export async function confirmEarnDeposit(input: {
  userId: string;
  purpose: "reader" | "author";
  amountCents: number;
  paymentRef: string;
  phone?: string;
}): Promise<{ ok: boolean; message: string }> {
  const sql = await getSql();
  const settings = await getReaderEarnSettings();
  const expected =
    input.purpose === "author" ? settings.authorVerifyDepositCents : settings.verifyDepositCents;
  if (input.amountCents + 1 < expected) {
    return { ok: false, message: "Deposit amount too low." };
  }
  const id = crypto.randomUUID();
  await sql`
    insert into earn_verify_deposits (id, user_id, purpose, amount_cents, status, payment_ref, mpesa_phone, paid_at)
    values (
      ${id}, ${input.userId}, ${input.purpose}, ${input.amountCents}, 'paid',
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
  // Authors: also mark application approved if pending
  if (input.purpose === "author") {
    await sql`
      update profiles set application_status = 'approved'
      where user_id = ${input.userId} and application_status in ('pending', 'none')
    `;
  }
  return { ok: true, message: "Deposit confirmed. Account approved to earn." };
}

/** User initiates deposit request (records pending; real STK can be wired later). */
export async function startEarnDeposit(
  userId: string,
  purpose: "reader" | "author",
  phone: string,
): Promise<{ ok: boolean; message: string; depositId?: string; amountCents?: number }> {
  const sql = await getSql();
  const settings = await getReaderEarnSettings();
  if (purpose === "reader" && !settings.verifyDepositEnabled) {
    return { ok: false, message: "Verification deposit is disabled." };
  }
  if (purpose === "author" && !settings.authorVerifyDepositEnabled) {
    return { ok: false, message: "Author verification deposit is disabled." };
  }
  const amount =
    purpose === "author" ? settings.authorVerifyDepositCents : settings.verifyDepositCents;
  if (amount <= 0) return { ok: false, message: "Deposit amount not configured." };
  const cleanPhone = phone.replace(/\s+/g, "").slice(0, 20);
  if (cleanPhone.length < 9) return { ok: false, message: "Enter a valid M-Pesa number." };

  const id = crypto.randomUUID();
  await sql`
    insert into earn_verify_deposits (id, user_id, purpose, amount_cents, status, mpesa_phone)
    values (${id}, ${userId}, ${purpose}, ${amount}, 'pending', ${cleanPhone})
  `;
  await sql`update profiles set earn_status = 'deposit_pending' where user_id = ${userId} and earn_status = 'pending'`;

  // Try STK if M-Pesa helper exists
  try {
    const mpesa = await import("./mpesa");
    if (typeof (mpesa as any).stkPush === "function") {
      const res = await (mpesa as any).stkPush({
        phone: cleanPhone,
        amountCents: amount,
        accountRef: `earn-${id.slice(0, 8)}`,
        description: "Ledgerline earn verification",
      });
      if (res?.checkoutId) {
        await sql`update earn_verify_deposits set payment_ref = ${String(res.checkoutId)} where id = ${id}`;
      }
    }
  } catch {
    /* STK optional — admin can confirm manually */
  }

  return {
    ok: true,
    message: `Deposit of ${amount} cents initiated to ${cleanPhone}. On payment you are approved automatically. LedgerlinePress can also confirm manually.`,
    depositId: id,
    amountCents: amount,
  };
}

/** Admin confirms a pending deposit without payment gateway (sandbox / manual). */
export async function adminConfirmDeposit(adminId: string, depositId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) {
    throw new Error("Admins only.");
  }
  const rows = await sql`select * from earn_verify_deposits where id = ${depositId}`;
  if (!rows[0]) throw new Error("Deposit not found.");
  const d = rows[0];
  if (text(d.status) === "paid") return "Already paid.";
  return confirmEarnDeposit({
    userId: text(d.user_id),
    purpose: text(d.purpose) === "author" ? "author" : "reader",
    amountCents: num(d.amount_cents),
    paymentRef: text(d.payment_ref) || `manual:${depositId}`,
    phone: text(d.mpesa_phone),
  }).then((r) => r.message);
}

/** Attach invite when someone joins with a ref code (call from ensureProfile path). */
export async function attachInvite(inviteeUserId: string, referralCode: string) {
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

// ── Server functions ───────────────────────────────────────────────

export const readerEarnSettingsPublicFn = createServerFn({ method: "GET" }).handler(async () => {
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
    inviteEnabled: s.inviteEnabled,
  };
});

export const readerEarnSettingsAdminFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in required.");
    return getReaderEarnSettings();
  });

export const saveReaderEarnSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: Partial<ReaderEarnSettings>) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in required.");
    return saveReaderEarnSettings(context.userId, data);
  });

export const claimReaderEarnFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { articleId: string; kind: EarnKind; dwellSeconds?: number }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) return { ok: false, message: "Sign in to earn." };
    return claimReaderEarn({
      userId: context.userId,
      articleId: data.articleId,
      kind: data.kind,
      dwellSeconds: data.dwellSeconds,
    });
  });

export const readerDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in required.");
    return getReaderDashboard(context.userId);
  });

export const requestReaderPayoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { mpesaPhone: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) return { ok: false, message: "Sign in required." };
    return requestReaderPayout(context.userId, data.mpesaPhone);
  });

export const startEarnDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { purpose: "reader" | "author"; phone: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) return { ok: false, message: "Sign in required." };
    return startEarnDeposit(context.userId, data.purpose, data.phone);
  });

export const pendingEarnUsersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in required.");
    return listPendingEarnUsers(context.userId);
  });

export const setEarnStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { userId: string; status: "approved" | "rejected" | "suspended" | "pending" }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in required.");
    return setEarnStatus(context.userId, data.userId, data.status);
  });

export const adminConfirmEarnDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { depositId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in required.");
    return adminConfirmDeposit(context.userId, data.depositId);
  });

/** Refuses a reward when the pool has no money for it, or today's budget is used up. */
async function rewardBudgetBlock(sql: any, s: ReaderEarnSettings, amount: number): Promise<string | null> {
  const available = (s.poolFundedCents || 0) - (s.poolPaidCents || 0);
  if ((s.poolFundedCents || 0) <= 0 || available < amount) {
    return "Reader rewards are paused until the reward pool is funded.";
  }
  if (s.dailyBudgetCents > 0) {
    const r = await sql`select coalesce(sum(amount_cents), 0)::int as total from reader_earn_events where created_at >= date_trunc('day', now())`;
    if (Number(r[0]?.total || 0) + amount > s.dailyBudgetCents) {
      return "Today's reader reward budget has been used. It resets tomorrow.";
    }
  }
  if (s.monthlyBudgetCents > 0) {
    const m = await sql`select coalesce(sum(amount_cents), 0)::int as total from reader_earn_events where created_at >= date_trunc('month', now())`;
    if (Number(m[0]?.total || 0) + amount > s.monthlyBudgetCents) {
      return "This month's reader reward budget has been used. It resets next month.";
    }
  }
  return null;
}

/** Records the payout from the pool, and pays the inviter their share of this earning. */
async function awardReaderShare(
  sql: any,
  s: ReaderEarnSettings,
  userId: string,
  articleId: string,
  amount: number,
  eventId: string,
) {
  await sql`update site_settings set reader_pool_paid_cents = reader_pool_paid_cents + ${amount} where id = 1`;
  const prof = await sql`select referred_by from profiles where user_id = ${userId} limit 1`;
  const inviter = text(prof[0]?.referred_by);
  const pct = s.inviterSharePercent || 0;
  if (!inviter || inviter === userId || pct <= 0) return;
  const share = Math.floor((amount * pct) / 100);
  if (share <= 0) return;
  const left = (s.poolFundedCents || 0) - (s.poolPaidCents || 0) - amount;
  if (left < share) return;
  await sql`update site_settings set reader_pool_paid_cents = reader_pool_paid_cents + ${share} where id = 1`;
  await awardReader(sql, inviter, articleId, "referral" as any, share, `invshare:${eventId}`, "Share of an invited reader's earnings");
}

/** Admin: add money to the reward pool. Rewards are only paid from funded money. */
export async function addRewardPoolFunding(adminId: string, cents: number, note: string) {
  await ensureReaderEarnRuntimeSchema();
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${adminId}`;
  if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
  const amt = Math.round(Number(cents) || 0);
  if (amt <= 0) throw new Error("Enter an amount above zero.");
  await sql`update site_settings set reader_pool_funded_cents = reader_pool_funded_cents + ${amt} where id = 1`;
  await sql`insert into reward_pool_ledger (id, kind, amount_cents, note) values (${crypto.randomUUID()}, 'funding', ${amt}, ${String(note || "").slice(0, 200)})`;
  return { ok: true };
}

/** Admin: the reward pool ledger (funding entries) and current balances. */
export async function listRewardPoolLedger() {
  await ensureReaderEarnRuntimeSchema();
  const sql = await getSql();
  const rows = await sql`select id, kind, amount_cents, note, created_at from reward_pool_ledger order by created_at desc limit 50`;
  const s = await getReaderEarnSettings();
  return {
    fundedCents: s.poolFundedCents,
    paidCents: s.poolPaidCents,
    availableCents: s.poolFundedCents - s.poolPaidCents,
    entries: rows.map((r: any) => ({
      id: text(r.id),
      kind: text(r.kind),
      amountCents: num(r.amount_cents),
      note: text(r.note),
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : "",
    })),
  };
}

