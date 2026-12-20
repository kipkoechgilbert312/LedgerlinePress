import { getSql } from "@/lib/db";
import { getProgrammeSettings } from "./settings";
import { mapAffiliate, generatePublicCode } from "./attribution";
import { text, num, minorInt } from "./utils";
import type { Affiliate, AffiliateBalance, AffiliateLink, CommissionRow } from "./types";

export async function applyAsAffiliate(opts: {
  userId: string;
  displayName: string;
  contactEmail: string;
  payoutMethod?: string;
  payoutDetails?: Record<string, string>;
  termsAccepted: boolean;
}): Promise<{ affiliate: Affiliate; message: string }> {
  if (!opts.termsAccepted) throw new Error("You must accept the programme terms.");
  const settings = await getProgrammeSettings();
  if (!settings.enabled) throw new Error("Affiliate programme is not open for applications.");

  const sql = await getSql();
  const existing = await sql`select * from affiliates where user_id = ${opts.userId} limit 1`;
  if (existing[0]) {
    return { affiliate: mapAffiliate(existing[0] as any), message: "Application already exists." };
  }

  const id = crypto.randomUUID();
  let code = generatePublicCode();
  for (let i = 0; i < 5; i++) {
    const clash = await sql`select 1 from affiliates where public_code = ${code} limit 1`;
    if (!clash[0]) break;
    code = generatePublicCode();
  }

  const status = settings.approvalMode === "auto" ? "approved" : "pending";
  await sql`
    insert into affiliates (
      id, user_id, public_code, status, display_name, contact_email,
      payout_method, payout_details_json, terms_version, approved_at
    ) values (
      ${id},
      ${opts.userId},
      ${code},
      ${status},
      ${opts.displayName.slice(0, 120)},
      ${(opts.contactEmail || "").slice(0, 200)},
      ${(opts.payoutMethod || "mpesa").slice(0, 40)},
      ${JSON.stringify(opts.payoutDetails || {}).slice(0, 2000)},
      ${settings.termsVersion},
      ${status === "approved" ? new Date().toISOString() : null}
    )
  `;

  await sql`
    insert into aff_network_links (id, affiliate_id, code, destination_path, campaign_name, status)
    values (${crypto.randomUUID()}, ${id}, ${code}, '/', 'default', 'active')
  `;

  const rows = await sql`select * from affiliates where id = ${id} limit 1`;
  return {
    affiliate: mapAffiliate(rows[0] as any),
    message:
      status === "approved" ? "You are approved. Share your link." : "Application submitted for review.",
  };
}

export async function getAffiliateByUserId(userId: string): Promise<Affiliate | null> {
  const sql = await getSql();
  const rows = await sql`select * from affiliates where user_id = ${userId} limit 1`;
  if (!rows[0]) return null;
  return mapAffiliate(rows[0] as any);
}

export async function getAffiliateBalance(affiliateId: string): Promise<AffiliateBalance> {
  const sql = await getSql();
  const rows = await sql`
    select
      coalesce(sum(case when status = 'pending' then amount_cents else 0 end), 0)::bigint as pending,
      coalesce(sum(case when status = 'approved' then amount_cents else 0 end), 0)::bigint as approved,
      coalesce(sum(case when status = 'available' then amount_cents else 0 end), 0)::bigint as available,
      coalesce(sum(case when status = 'paid' then amount_cents else 0 end), 0)::bigint as paid,
      coalesce(sum(case when status = 'reversed' then amount_cents else 0 end), 0)::bigint as reversed
    from aff_network_commissions
    where affiliate_id = ${affiliateId}
  `;
  const reserved = await sql`
    select coalesce(sum(amount_cents), 0)::bigint as r
    from affiliate_withdrawals
    where affiliate_id = ${affiliateId} and status in ('requested', 'reserved', 'approved')
  `;
  const r = (rows[0] || {}) as any;
  const res = minorInt((reserved[0] as any)?.r);
  const available = Math.max(0, minorInt(r.available) - res);
  return {
    pendingCents: minorInt(r.pending),
    approvedCents: minorInt(r.approved),
    availableCents: available,
    paidCents: minorInt(r.paid),
    reversedCents: minorInt(r.reversed),
    reservedCents: res,
  };
}

export async function createCampaignLink(
  affiliateId: string,
  campaignName: string,
  destinationPath = "/",
): Promise<AffiliateLink> {
  const sql = await getSql();
  const aff = await sql`select public_code, status from affiliates where id = ${affiliateId} limit 1`;
  if (!aff[0] || text((aff[0] as any).status) !== "approved") throw new Error("Affiliate not approved.");
  const base = text((aff[0] as any).public_code);
  const slug = campaignName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 12);
  let code = (base + (slug ? slug.toUpperCase() : generatePublicCode().slice(0, 4))).slice(0, 16);
  for (let i = 0; i < 5; i++) {
    const clash = await sql`select 1 from aff_network_links where code = ${code} limit 1`;
    if (!clash[0]) break;
    code = (base + generatePublicCode().slice(0, 4)).slice(0, 16);
  }
  const id = crypto.randomUUID();
  await sql`
    insert into aff_network_links (id, affiliate_id, code, destination_path, campaign_name, status)
    values (${id}, ${affiliateId}, ${code}, ${destinationPath.slice(0, 500)}, ${campaignName.slice(0, 80)}, 'active')
  `;
  const rows = await sql`select * from aff_network_links where id = ${id}`;
  const r = rows[0] as any;
  return {
    id: text(r.id),
    affiliateId: text(r.affiliate_id),
    code: text(r.code),
    destinationPath: text(r.destination_path),
    campaignName: text(r.campaign_name),
    status: text(r.status),
    createdAt: String(r.created_at),
  };
}

export async function listAffiliateLinks(affiliateId: string): Promise<AffiliateLink[]> {
  const sql = await getSql();
  const rows = await sql`
    select * from aff_network_links where affiliate_id = ${affiliateId} order by created_at desc
  `;
  return rows.map((r: any) => ({
    id: text(r.id),
    affiliateId: text(r.affiliate_id),
    code: text(r.code),
    destinationPath: text(r.destination_path),
    campaignName: text(r.campaign_name),
    status: text(r.status),
    createdAt: String(r.created_at),
  }));
}

export async function listCommissions(
  affiliateId: string,
  opts?: { status?: string; limit?: number },
): Promise<CommissionRow[]> {
  const sql = await getSql();
  const limit = Math.min(opts?.limit || 100, 500);
  const rows = opts?.status
    ? await sql`
        select c.*, cv.event_type, cv.service
        from aff_network_commissions c
        join aff_network_conversions cv on cv.id = c.conversion_id
        where c.affiliate_id = ${affiliateId} and c.status = ${opts.status}
        order by c.created_at desc limit ${limit}
      `
    : await sql`
        select c.*, cv.event_type, cv.service
        from aff_network_commissions c
        join aff_network_conversions cv on cv.id = c.conversion_id
        where c.affiliate_id = ${affiliateId}
        order by c.created_at desc limit ${limit}
      `;
  return rows.map((r: any) => ({
    id: text(r.id),
    affiliateId: text(r.affiliate_id),
    conversionId: text(r.conversion_id),
    ruleId: text(r.rule_id),
    amountCents: minorInt(r.amount_cents),
    currency: text(r.currency),
    status: text(r.status) as any,
    createdAt: String(r.created_at),
    approvedAt: r.approved_at ? String(r.approved_at) : null,
    eventType: text(r.event_type),
    service: text(r.service),
  }));
}

/** Withdrawal with row lock to prevent double-spend races. */
export async function requestWithdrawal(
  affiliateId: string,
  amountCents: number,
  payoutMethod: string,
  payoutDetails: Record<string, string>,
): Promise<{ withdrawalId: string }> {
  const settings = await getProgrammeSettings();
  if (amountCents < settings.withdrawalMinCents) {
    throw new Error(
      `Minimum withdrawal is ${(settings.withdrawalMinCents / 100).toFixed(0)} ${settings.currency}`,
    );
  }

  const sql = await getSql();
  await sql.query("begin");
  try {
    await sql`select id from affiliates where id = ${affiliateId} for update`;
    const bal = await getAffiliateBalance(affiliateId);
    if (amountCents > bal.availableCents) throw new Error("Insufficient available balance.");

    const id = crypto.randomUUID();
    await sql`
      insert into affiliate_withdrawals (
        id, affiliate_id, amount_cents, currency, payout_method, payout_details_json, status, reserved_at
      ) values (
        ${id},
        ${affiliateId},
        ${amountCents},
        ${settings.currency},
        ${payoutMethod.slice(0, 40)},
        ${JSON.stringify(payoutDetails).slice(0, 2000)},
        'reserved',
        now()
      )
    `;
    await sql.query("commit");
    return { withdrawalId: id };
  } catch (e) {
    await sql.query("rollback");
    throw e;
  }
}

export async function getDashboardStats(affiliateId: string) {
  const sql = await getSql();
  const clicks = await sql`
    select count(*)::int as total, count(distinct click_token_hash)::int as unique_clicks
    from aff_network_clicks where affiliate_id = ${affiliateId}
  `;
  const refs = await sql`
    select count(*)::int as c from affiliate_referrals where affiliate_id = ${affiliateId}
  `;
  const conv = await sql`
    select count(*)::int as c from aff_network_conversions where affiliate_id = ${affiliateId}
  `;
  const balance = await getAffiliateBalance(affiliateId);
  return {
    totalClicks: num((clicks[0] as any)?.total),
    uniqueClicks: num((clicks[0] as any)?.unique_clicks),
    referrals: num((refs[0] as any)?.c),
    conversions: num((conv[0] as any)?.c),
    balance,
  };
}

export async function exportCommissionsCsv(affiliateId: string): Promise<string> {
  const rows = await listCommissions(affiliateId, { limit: 5000 });
  const header = "id,event_type,service,amount_cents,currency,status,created_at\n";
  const body = rows
    .map(
      (r) =>
        `${r.id},${r.eventType || ""},${r.service || ""},${r.amountCents},${r.currency},${r.status},${r.createdAt}`,
    )
    .join("\n");
  return header + body;
}
