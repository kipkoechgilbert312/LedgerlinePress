import { getSql } from "@/lib/db";
import { getProgrammeSettings } from "./settings";
import { getReferralForUser } from "./attribution";
import { text, num, minorInt } from "./utils";
import type { ConversionEventInput, CommissionRule } from "./types";

/**
 * Process a trusted server-side conversion event.
 * Resolves affiliate from server-side referral only.
 * Never trusts client-supplied affiliate ID or commission amount.
 */
export async function processConversionEvent(
  input: ConversionEventInput,
): Promise<{
  ok: boolean;
  conversionId?: string;
  commissionId?: string;
  amountCents?: number;
  reason?: string;
}> {
  const settings = await getProgrammeSettings();
  if (!settings.enabled) return { ok: false, reason: "programme_disabled" };
  if (!input.idempotencyKey?.trim()) return { ok: false, reason: "missing_idempotency_key" };

  const sql = await getSql();

  const existing = await sql`
    select id, status from aff_network_conversions where idempotency_key = ${input.idempotencyKey} limit 1
  `;
  if (existing[0]) {
    const convId = text((existing[0] as any).id);
    const comm = await sql`
      select id, amount_cents from aff_network_commissions where conversion_id = ${convId} limit 1
    `;
    if (comm[0]) {
      return {
        ok: true,
        conversionId: convId,
        commissionId: text((comm[0] as any).id),
        amountCents: minorInt((comm[0] as any).amount_cents),
        reason: "idempotent_replay",
      };
    }
    return { ok: true, conversionId: convId, reason: "idempotent_no_commission" };
  }

  let affiliateId: string | null = null;
  const referredUserId = input.userId || null;

  if (referredUserId) {
    const ref = await getReferralForUser(referredUserId);
    if (ref) affiliateId = ref.affiliateId;
  }
  if (!affiliateId) return { ok: false, reason: "no_attribution" };

  const rule = await loadActiveRule(input.eventType, input.service);
  if (!rule || !rule.enabled) return { ok: false, reason: "no_active_rule" };

  const eligibleBase = minorInt(input.eligibleNetAmountCents ?? input.grossAmountCents ?? 0);
  if (rule.minQualifyingValueCents > 0 && eligibleBase < rule.minQualifyingValueCents) {
    return { ok: false, reason: "below_min_value" };
  }

  const limitCheck = await checkCaps(sql, rule, affiliateId, referredUserId);
  if (!limitCheck.ok) return { ok: false, reason: limitCheck.reason };

  let amountCents = 0;
  if (rule.rewardType === "fixed") {
    amountCents = Math.round(rule.amountOrRate);
  } else {
    amountCents = Math.round((eligibleBase * rule.amountOrRate) / 100);
  }
  if (amountCents <= 0) return { ok: false, reason: "zero_amount" };

  const conversionId = crypto.randomUUID();
  const commissionId = crypto.randomUUID();

  await sql.query("begin");
  try {
    await sql`
      insert into aff_network_conversions (
        id, affiliate_id, referred_user_id, event_type, service,
        source_transaction_id, idempotency_key, eligible_base_cents, status, evidence_json, occurred_at
      ) values (
        ${conversionId},
        ${affiliateId},
        ${referredUserId},
        ${input.eventType},
        ${input.service || "platform"},
        ${(input.sourceTransactionId || "").slice(0, 120)},
        ${input.idempotencyKey},
        ${eligibleBase},
        'commissioned',
        ${JSON.stringify(input.metadata || {}).slice(0, 4000)},
        ${input.occurredAt || new Date().toISOString()}
      )
    `;

    await sql`
      insert into aff_network_commissions (
        id, affiliate_id, conversion_id, rule_id, rule_version,
        amount_cents, currency, status
      ) values (
        ${commissionId},
        ${affiliateId},
        ${conversionId},
        ${rule.id},
        ${rule.version},
        ${amountCents},
        ${rule.currency || settings.currency},
        'pending'
      )
    `;

    await sql.query("commit");
  } catch (e: any) {
    await sql.query("rollback");
    if (String(e?.code) === "23505" || String(e?.message || "").includes("unique")) {
      return { ok: true, reason: "idempotent_race" };
    }
    throw e;
  }

  return { ok: true, conversionId, commissionId, amountCents };
}

async function loadActiveRule(eventType: string, service: string): Promise<CommissionRule | null> {
  const sql = await getSql();
  const rows = await sql`
    select * from affiliate_commission_rules
    where event_type = ${eventType}
      and (service = ${service} or service = 'platform')
      and enabled = true
      and (effective_to is null or effective_to > now())
      and effective_from <= now()
    order by
      case when service = ${service} then 0 else 1 end,
      version desc
    limit 1
  `;
  if (!rows[0]) return null;
  return mapRule(rows[0] as Record<string, any>);
}

async function checkCaps(
  sql: Awaited<ReturnType<typeof getSql>>,
  rule: CommissionRule,
  affiliateId: string,
  userId: string | null,
): Promise<{ ok: boolean; reason?: string }> {
  if (rule.perUserLimit > 0 && userId) {
    const cnt = await sql`
      select count(*)::int as c from aff_network_conversions
      where referred_user_id = ${userId} and event_type = ${rule.eventType} and status = 'commissioned'
    `;
    if (num((cnt[0] as any)?.c) >= rule.perUserLimit) return { ok: false, reason: "per_user_limit" };
  }
  if (rule.perAffiliateDailyLimit > 0) {
    const cnt = await sql`
      select count(*)::int as c from aff_network_commissions
      where affiliate_id = ${affiliateId} and rule_id = ${rule.id}
        and created_at >= date_trunc('day', now()) and status not in ('rejected', 'reversed')
    `;
    if (num((cnt[0] as any)?.c) >= rule.perAffiliateDailyLimit) return { ok: false, reason: "daily_limit" };
  }
  if (rule.perAffiliateMonthlyLimit > 0) {
    const cnt = await sql`
      select count(*)::int as c from aff_network_commissions
      where affiliate_id = ${affiliateId} and rule_id = ${rule.id}
        and created_at >= date_trunc('month', now()) and status not in ('rejected', 'reversed')
    `;
    if (num((cnt[0] as any)?.c) >= rule.perAffiliateMonthlyLimit) return { ok: false, reason: "monthly_limit" };
  }
  if (rule.programmeMonthlyBudgetCents > 0) {
    const sum = await sql`
      select coalesce(sum(amount_cents), 0)::bigint as s from aff_network_commissions
      where rule_id = ${rule.id} and created_at >= date_trunc('month', now())
        and status not in ('rejected', 'reversed')
    `;
    if (minorInt((sum[0] as any)?.s) + Math.round(rule.amountOrRate) > rule.programmeMonthlyBudgetCents) {
      return { ok: false, reason: "budget_exceeded" };
    }
  }
  return { ok: true };
}

export async function releaseHeldCommissions(): Promise<number> {
  const sql = await getSql();
  const settings = await getProgrammeSettings();
  const rows = await sql`
    update aff_network_commissions c
    set status = 'available',
        available_at = now(),
        approved_at = coalesce(approved_at, now()),
        updated_at = now()
    from affiliate_commission_rules r
    where c.rule_id = r.id
      and c.status = 'pending'
      and c.created_at + (coalesce(r.hold_period_days, ${settings.holdPeriodDays}) || ' days')::interval <= now()
    returning c.id
  `;
  return rows.length;
}

export async function reverseCommission(
  commissionId: string,
  reason: string,
  actorUserId: string,
): Promise<boolean> {
  const sql = await getSql();
  const rows = await sql`
    update aff_network_commissions
    set status = 'reversed', reversed_at = now(), reversal_reason = ${reason.slice(0, 500)}, updated_at = now()
    where id = ${commissionId} and status in ('pending', 'approved', 'available')
    returning id
  `;
  if (rows[0]) {
    await sql`
      insert into affiliate_audit_log (id, actor_user_id, action, target_type, target_id, after_summary)
      values (${crypto.randomUUID()}, ${actorUserId}, 'reverse_commission', 'commission', ${commissionId}, ${reason.slice(0, 500)})
    `;
    return true;
  }
  return false;
}

export function mapRule(r: Record<string, any>): CommissionRule {
  return {
    id: text(r.id),
    eventType: text(r.event_type),
    service: text(r.service),
    name: text(r.name),
    rewardType: (text(r.reward_type) || "fixed") as any,
    amountOrRate: num(r.amount_or_rate),
    currency: text(r.currency) || "KES",
    holdPeriodDays: num(r.hold_period_days) || 7,
    approvalMode: (text(r.approval_mode) || "auto") as any,
    enabled: r.enabled === true || r.enabled === "t",
    version: num(r.version) || 1,
    perUserLimit: num(r.per_user_limit),
    perAffiliateDailyLimit: num(r.per_affiliate_daily_limit),
    perAffiliateMonthlyLimit: num(r.per_affiliate_monthly_limit),
    programmeMonthlyBudgetCents: minorInt(r.programme_monthly_budget_cents),
    minQualifyingValueCents: minorInt(r.min_qualifying_value_cents),
  };
}

export async function listRules(): Promise<CommissionRule[]> {
  const sql = await getSql();
  const rows = await sql`
    select * from affiliate_commission_rules order by service, event_type, version desc
  `;
  return rows.map((r) => mapRule(r as Record<string, any>));
}
