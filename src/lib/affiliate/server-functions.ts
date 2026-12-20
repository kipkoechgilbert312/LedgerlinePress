import { createServerFn } from "@tanstack/react-start";
import { requireUserId } from "@/lib/auth/verify.server";
import { getSql } from "@/lib/db";
import {
  applyAsAffiliate,
  getAffiliateByUserId,
  getDashboardStats,
  listAffiliateLinks,
  listCommissions,
  createCampaignLink,
  requestWithdrawal,
  exportCommissionsCsv,
} from "./affiliate-service";
import { attributeAccount } from "./attribution";
import {
  processConversionEvent,
  listRules,
  releaseHeldCommissions,
  reverseCommission,
} from "./commission-engine";
import { getProgrammeSettings, updateProgrammeSettings, getPaymentSecrets } from "./settings";
import { text, flag } from "./utils";
import type { ConversionEventInput } from "./types";

export const applyAffiliateFn = createServerFn({ method: "POST" }).handler(async ({ data }: { data: any }) => {
  const userId = await requireUserId();
  return applyAsAffiliate({
    userId,
    displayName: String(data?.displayName || "").trim() || "Affiliate",
    contactEmail: String(data?.contactEmail || "").trim(),
    payoutMethod: String(data?.payoutMethod || "mpesa"),
    payoutDetails: data?.payoutDetails || {},
    termsAccepted: Boolean(data?.termsAccepted),
  });
});

export const myAffiliateDashboardFn = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUserId();
  let aff: any;
  try {
    aff = await getAffiliateByUserId(userId);
  } catch (err: any) {
    if (String(err?.code || "") === "42P01") {
      throw new Error("The affiliate programme is still being set up. Please try again later. If this continues, the desk needs to run the database migrations.");
    }
    throw err;
  }
  if (!aff) return { affiliate: null };
  const warnings: string[] = [];
  const safe = async <T,>(label: string, fallback: T, run: () => Promise<T>): Promise<T> => {
    try {
      return await run();
    } catch (e: any) {
      warnings.push(`${label}: ${String(e?.message || e).slice(0, 160)}`);
      return fallback;
    }
  };
  const stats = await safe("stats", { total: 0, unique_clicks: 0, referrals: 0 } as any, () => getDashboardStats(aff.id));
  const links = await safe("links", [] as any[], () => listAffiliateLinks(aff.id));
  const commissions = await safe("commissions", [] as any[], () => listCommissions(aff.id, { limit: 50 }));
  return { affiliate: aff, stats, links, commissions, warnings };
});

export const createAffiliateCampaignFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    const userId = await requireUserId();
    const aff = await getAffiliateByUserId(userId);
    if (!aff || aff.status !== "approved") throw new Error("Not an approved affiliate.");
    return createCampaignLink(
      aff.id,
      String(data?.campaignName || "campaign"),
      String(data?.destinationPath || "/"),
    );
  },
);

export const requestAffiliateWithdrawalFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    const userId = await requireUserId();
    const aff = await getAffiliateByUserId(userId);
    if (!aff || aff.status !== "approved") throw new Error("Not an approved affiliate.");
    const amount = Math.round(Number(data?.amountCents) || 0);
    return requestWithdrawal(
      aff.id,
      amount,
      String(data?.payoutMethod || aff.payoutMethod),
      data?.payoutDetails || aff.payoutDetails,
    );
  },
);

export const exportMyCommissionsCsvFn = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUserId();
  const aff = await getAffiliateByUserId(userId);
  if (!aff) throw new Error("Not an affiliate.");
  return { csv: await exportCommissionsCsv(aff.id) };
});

export const bridgeAttributionFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    const userId = await requireUserId();
    const token = data?.token ? String(data.token) : null;
    let accountCreatedAt: string | null = null;
    try {
      const sql = await getSql();
      const rows = await sql`select created_at from profiles where user_id = ${userId} limit 1`;
      if (rows[0]) accountCreatedAt = String((rows[0] as any).created_at);
    } catch {
      /* */
    }
    return attributeAccount({ userId, clickToken: token, accountCreatedAt });
  },
);

/** Server-only conversion entry for other services */
export async function emitAffiliateConversion(input: ConversionEventInput) {
  return processConversionEvent(input);
}

export const adminListAffiliatesFn = createServerFn({ method: "GET" }).handler(
  async ({ data }: { data?: any }) => {
    await requireAdminAffiliate();
    const sql = await getSql();
    const status = data?.status ? String(data.status) : null;
    const rows = status
      ? await sql`select * from affiliates where status = ${status} order by created_at desc limit 200`
      : await sql`select * from affiliates order by created_at desc limit 200`;
    return rows.map((r: any) => ({
      id: text(r.id),
      userId: text(r.user_id),
      publicCode: text(r.public_code),
      status: text(r.status),
      displayName: text(r.display_name),
      contactEmail: text(r.contact_email),
      createdAt: String(r.created_at),
    }));
  },
);

export const adminReviewAffiliateFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    const adminId = await requireAdminAffiliate();
    const sql = await getSql();
    const id = String(data?.id || "");
    const action = String(data?.action || "");
    const reason = String(data?.reason || "");
    if (!id || !["approve", "reject", "suspend"].includes(action)) throw new Error("Invalid request");
    const status = action === "approve" ? "approved" : action === "reject" ? "rejected" : "suspended";
    await sql`
      update affiliates set
        status = ${status},
        approved_at = ${status === "approved" ? new Date().toISOString() : null},
        approved_by = ${adminId},
        rejection_reason = ${reason.slice(0, 500)},
        updated_at = now()
      where id = ${id}
    `;
    await sql`
      insert into affiliate_audit_log (id, actor_user_id, action, target_type, target_id, after_summary)
      values (${crypto.randomUUID()}, ${adminId}, ${action + "_affiliate"}, 'affiliate', ${id}, ${reason.slice(0, 500)})
    `;
    return { ok: true };
  },
);

export const adminGetProgrammeSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminAffiliate();
  const settings = await getProgrammeSettings();
  const secrets = await getPaymentSecrets();
  return {
    settings,
    payment: {
      mpesaConfigured: Boolean(secrets.mpesaConsumerKey && secrets.mpesaConsumerSecret),
      mpesaShortcode: secrets.mpesaShortcode,
      mpesaEnv: secrets.mpesaEnv,
      paypalConfigured: Boolean(secrets.paypalClientId && secrets.paypalClientSecret),
      bankInstructions: secrets.bankInstructions,
    },
  };
});

export const adminUpdateProgrammeSettingsFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    const adminId = await requireAdminAffiliate();
    return updateProgrammeSettings(data || {}, adminId);
  },
);

export const adminListRulesFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminAffiliate();
  return listRules();
});

export const adminUpdateRuleFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    await requireAdminAffiliate();
    const sql = await getSql();
    const id = String(data?.id || "");
    if (!id) throw new Error("Missing rule id");
    await sql`
      update affiliate_commission_rules set
        enabled = ${flag(data.enabled)},
        amount_or_rate = ${Number(data.amountOrRate) || 0},
        hold_period_days = ${Number(data.holdPeriodDays) || 7},
        approval_mode = ${String(data.approvalMode || "auto")},
        per_user_limit = ${Number(data.perUserLimit) || 0},
        per_affiliate_daily_limit = ${Number(data.perAffiliateDailyLimit) || 0},
        per_affiliate_monthly_limit = ${Number(data.perAffiliateMonthlyLimit) || 0},
        programme_monthly_budget_cents = ${Number(data.programmeMonthlyBudgetCents) || 0},
        updated_at = now()
      where id = ${id}
    `;
    return { ok: true };
  },
);

export const adminListWithdrawalsFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminAffiliate();
  const sql = await getSql();
  const rows = await sql`
    select w.*, a.public_code, a.display_name
    from affiliate_withdrawals w
    join affiliates a on a.id = w.affiliate_id
    order by w.requested_at desc limit 100
  `;
  return rows.map((r: any) => ({
    id: text(r.id),
    affiliateId: text(r.affiliate_id),
    publicCode: text(r.public_code),
    displayName: text(r.display_name),
    amountCents: Number(r.amount_cents),
    status: text(r.status),
    payoutMethod: text(r.payout_method),
    requestedAt: String(r.requested_at),
  }));
});

export const adminProcessWithdrawalFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    const adminId = await requireAdminAffiliate();
    const sql = await getSql();
    const id = String(data?.id || "");
    const action = String(data?.action || "");
    const paymentRef = String(data?.paymentReference || "");

    if (action === "reject") {
      await sql`
        update affiliate_withdrawals set status = 'rejected', reviewed_at = now(), reviewed_by = ${adminId},
          rejection_reason = ${String(data?.reason || "").slice(0, 500)}, updated_at = now()
        where id = ${id} and status in ('requested', 'reserved', 'approved')
      `;
      return { ok: true };
    }
    if (action === "approve") {
      await sql`
        update affiliate_withdrawals set status = 'approved', reviewed_at = now(), reviewed_by = ${adminId}, updated_at = now()
        where id = ${id} and status in ('requested', 'reserved')
      `;
      return { ok: true };
    }
    if (action === "mark_paid") {
      if (!paymentRef.trim()) throw new Error("Payment reference required");
      await sql.query("begin");
      try {
        const wd = await sql`select * from affiliate_withdrawals where id = ${id} for update`;
        if (!wd[0]) throw new Error("Not found");
        const w = wd[0] as any;
        await sql`
          update affiliate_withdrawals set status = 'paid', reviewed_at = now(), reviewed_by = ${adminId}, updated_at = now()
          where id = ${id}
        `;
        await sql`
          insert into affiliate_payouts (id, withdrawal_id, payment_reference, amount_cents, currency, status, paid_at, processed_by, provider)
          values (
            ${crypto.randomUUID()}, ${id}, ${paymentRef.slice(0, 120)},
            ${w.amount_cents}, ${w.currency}, 'confirmed', now(), ${adminId}, 'manual'
          )
        `;
        await sql.query("commit");
      } catch (e) {
        await sql.query("rollback");
        throw e;
      }
      await sql`
        insert into affiliate_audit_log (id, actor_user_id, action, target_type, target_id, after_summary)
        values (${crypto.randomUUID()}, ${adminId}, 'mark_paid', 'withdrawal', ${id}, ${paymentRef})
      `;
      return { ok: true };
    }
    throw new Error("Unknown action");
  },
);

export const adminReleaseHoldsFn = createServerFn({ method: "POST" }).handler(async () => {
  await requireAdminAffiliate();
  return { released: await releaseHeldCommissions() };
});

async function requireAdminAffiliate(): Promise<string> {
  const userId = await requireUserId();
  const sql = await getSql();
  try {
    const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
    const role = text((rows[0] as any)?.role);
    if (["admin", "super_admin", "accountant", "marketer"].includes(role)) return userId;
  } catch {
    /* */
  }
  try {
    const rows = await sql`
      select 1 from staff_roles where user_id = ${userId}
        and role in ('admin','super_admin','accountant','marketer') limit 1
    `;
    if (rows[0]) return userId;
  } catch {
    /* */
  }
  throw new Error("Forbidden");
}

// ─── Admin network management (directory, commissions, fraud, export) ──────────

function csvEscape(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export const adminNetworkOverviewFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminAffiliate();
  const sql = await getSql();
  const [affiliates, commissions, withdrawals, clicks, flags] = await Promise.all([
    sql`select status, count(*)::int as n from affiliates group by status`,
    sql`select status, count(*)::int as n, coalesce(sum(amount_cents), 0)::bigint as cents from aff_network_commissions group by status`,
    sql`select status, count(*)::int as n, coalesce(sum(amount_cents), 0)::bigint as cents from affiliate_withdrawals group by status`,
    sql`select count(*)::int as n from aff_network_clicks`.catch(() => [{ n: 0 }]),
    sql`select count(*)::int as n from affiliate_fraud_flags where status = 'open'`.catch(() => [{ n: 0 }]),
  ]);
  const shape = (rows: any[]) => rows.map((r: any) => ({ status: text(r.status), count: Number(r.n) || 0, cents: Number(r.cents) || 0 }));
  return {
    affiliates: shape(affiliates as any[]),
    commissions: shape(commissions as any[]),
    withdrawals: shape(withdrawals as any[]),
    clicks: Number((clicks as any[])[0]?.n) || 0,
    openFraudFlags: Number((flags as any[])[0]?.n) || 0,
  };
});

export const adminAffiliateDirectoryFn = createServerFn({ method: "GET" }).handler(
  async ({ data }: { data?: any }) => {
    await requireAdminAffiliate();
    const sql = await getSql();
    const status = data?.status ? String(data.status) : null;
    const term = data?.q ? `%${String(data.q).trim().toLowerCase()}%` : null;
    const rows = await sql`
      select a.id, a.user_id, a.public_code, a.display_name, a.contact_email, a.status, a.created_at,
        (select count(*)::int from aff_network_clicks c where c.affiliate_id = a.id) as clicks,
        (select count(*)::int from aff_network_conversions v where v.affiliate_id = a.id) as conversions,
        (select coalesce(sum(m.amount_cents), 0)::bigint from aff_network_commissions m
           where m.affiliate_id = a.id and m.status in ('pending', 'approved', 'available')) as open_cents,
        (select coalesce(sum(m.amount_cents), 0)::bigint from aff_network_commissions m
           where m.affiliate_id = a.id and m.status = 'paid') as paid_cents
      from affiliates a
      where (${status}::text is null or a.status = ${status})
        and (${term}::text is null or lower(a.display_name) like ${term}
             or lower(a.public_code) like ${term} or lower(a.contact_email) like ${term})
      order by a.created_at desc
      limit 300
    `;
    return rows.map((r: any) => ({
      id: text(r.id),
      publicCode: text(r.public_code),
      displayName: text(r.display_name),
      contactEmail: text(r.contact_email),
      status: text(r.status),
      createdAt: String(r.created_at),
      clicks: Number(r.clicks) || 0,
      conversions: Number(r.conversions) || 0,
      openCents: Number(r.open_cents) || 0,
      paidCents: Number(r.paid_cents) || 0,
    }));
  },
);

export const adminAffiliateDetailFn = createServerFn({ method: "GET" }).handler(
  async ({ data }: { data?: any }) => {
    await requireAdminAffiliate();
    const sql = await getSql();
    const id = String(data?.id || "");
    if (!id) throw new Error("Missing affiliate");
    const [aff, links, commissions, withdrawals, flags] = await Promise.all([
      sql`select * from affiliates where id = ${id} limit 1`,
      sql`select code, destination_path, campaign_name, status, created_at from aff_network_links where affiliate_id = ${id} order by created_at desc limit 50`.catch(() => []),
      sql`select c.id, c.amount_cents, c.currency, c.status, c.created_at, c.reversal_reason, v.event_type, v.service
          from aff_network_commissions c join aff_network_conversions v on v.id = c.conversion_id
          where c.affiliate_id = ${id} order by c.created_at desc limit 100`,
      sql`select id, amount_cents, currency, payout_method, status, requested_at, rejection_reason
          from affiliate_withdrawals where affiliate_id = ${id} order by requested_at desc limit 50`,
      sql`select id, reason_code, status, created_at from affiliate_fraud_flags where affiliate_id = ${id} order by created_at desc limit 50`.catch(() => []),
    ]);
    const a = (aff as any[])[0];
    if (!a) throw new Error("Affiliate not found");
    return {
      affiliate: {
        id: text(a.id),
        publicCode: text(a.public_code),
        displayName: text(a.display_name),
        contactEmail: text(a.contact_email),
        status: text(a.status),
        createdAt: String(a.created_at),
      },
      links: (links as any[]).map((r) => ({ code: text(r.code), destination: text(r.destination_path), campaign: text(r.campaign_name), status: text(r.status) })),
      commissions: (commissions as any[]).map((r) => ({
        id: text(r.id),
        amountCents: Number(r.amount_cents) || 0,
        currency: text(r.currency),
        status: text(r.status),
        createdAt: String(r.created_at),
        eventType: text(r.event_type),
        service: text(r.service),
        reversalReason: text(r.reversal_reason),
      })),
      withdrawals: (withdrawals as any[]).map((r) => ({
        id: text(r.id),
        amountCents: Number(r.amount_cents) || 0,
        currency: text(r.currency),
        method: text(r.payout_method),
        status: text(r.status),
        requestedAt: String(r.requested_at),
        reason: text(r.rejection_reason),
      })),
      fraudFlags: (flags as any[]).map((r) => ({ id: text(r.id), reason: text(r.reason_code), status: text(r.status), createdAt: String(r.created_at) })),
    };
  },
);

export const adminCommissionsFn = createServerFn({ method: "GET" }).handler(
  async ({ data }: { data?: any }) => {
    await requireAdminAffiliate();
    const sql = await getSql();
    const status = data?.status ? String(data.status) : null;
    const affiliateId = data?.affiliateId ? String(data.affiliateId) : null;
    const rows = await sql`
      select c.id, c.affiliate_id, c.amount_cents, c.currency, c.status, c.created_at, c.reversal_reason,
             v.event_type, v.service, a.public_code
      from aff_network_commissions c
      join aff_network_conversions v on v.id = c.conversion_id
      join affiliates a on a.id = c.affiliate_id
      where (${status}::text is null or c.status = ${status})
        and (${affiliateId}::text is null or c.affiliate_id = ${affiliateId})
      order by c.created_at desc
      limit 300
    `;
    return rows.map((r: any) => ({
      id: text(r.id),
      affiliateId: text(r.affiliate_id),
      publicCode: text(r.public_code),
      amountCents: Number(r.amount_cents) || 0,
      currency: text(r.currency),
      status: text(r.status),
      createdAt: String(r.created_at),
      eventType: text(r.event_type),
      service: text(r.service),
      reversalReason: text(r.reversal_reason),
    }));
  },
);

export const adminReverseCommissionFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    const adminId = await requireAdminAffiliate();
    const id = String(data?.id || "");
    const reason = String(data?.reason || "").trim();
    if (!id) throw new Error("Missing commission");
    if (reason.length < 3) throw new Error("Give a reason for the reversal.");
    const ok = await reverseCommission(id, reason, adminId);
    if (!ok) throw new Error("Only pending, approved or available commissions can be reversed.");
    return { ok: true };
  },
);

export const adminCommissionsCsvFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminAffiliate();
  const sql = await getSql();
  const rows = await sql`
    select c.created_at, a.public_code, v.event_type, v.service, c.amount_cents, c.currency, c.status, c.reversal_reason, c.id
    from aff_network_commissions c
    join aff_network_conversions v on v.id = c.conversion_id
    join affiliates a on a.id = c.affiliate_id
    order by c.created_at desc
  `;
  const header = ["date", "affiliate_code", "event", "service", "amount", "currency", "status", "reversal_reason", "commission_id"];
  const lines = [header.map(csvEscape).join(",")];
  for (const r of rows as any[]) {
    lines.push(
      [
        new Date(r.created_at).toISOString(),
        r.public_code,
        r.event_type,
        r.service,
        (Number(r.amount_cents) / 100).toFixed(2),
        r.currency,
        r.status,
        r.reversal_reason,
        r.id,
      ]
        .map(csvEscape)
        .join(","),
    );
  }
  return { filename: "affiliate-commissions.csv", csv: lines.join("\r\n") + "\r\n" };
});

export const adminFraudFlagsFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminAffiliate();
  const sql = await getSql();
  const rows = await sql`
    select f.id, f.reason_code, f.status, f.created_at, a.public_code
    from affiliate_fraud_flags f left join affiliates a on a.id = f.affiliate_id
    order by (f.status = 'open') desc, f.created_at desc limit 200
  `.catch(() => []);
  return (rows as any[]).map((r) => ({
    id: text(r.id),
    reason: text(r.reason_code),
    status: text(r.status),
    createdAt: String(r.created_at),
    publicCode: text(r.public_code),
  }));
});

export const adminReviewFraudFlagFn = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: any }) => {
    const adminId = await requireAdminAffiliate();
    const id = String(data?.id || "");
    const action = String(data?.action || "");
    if (!id || !["reviewed", "dismissed"].includes(action)) throw new Error("Invalid request");
    const sql = await getSql();
    await sql`update affiliate_fraud_flags set status = ${action}, reviewed_by = ${adminId} where id = ${id}`;
    return { ok: true };
  },
);
