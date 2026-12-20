import { getSql } from "@/lib/db";
import { getProgrammeSettings } from "./settings";
import {
  generateClickToken,
  generatePublicCode,
  hashToken,
  hashIp,
  safePath,
  text,
} from "./utils";
import type { Affiliate, AffiliateLink } from "./types";

export async function resolveAffiliateByCode(code: string): Promise<Affiliate | null> {
  const sql = await getSql();
  const rows = await sql`
    select * from affiliates
    where public_code = ${code.trim().toUpperCase()} and status = 'approved'
    limit 1
  `;
  if (!rows[0]) return null;
  return mapAffiliate(rows[0] as Record<string, any>);
}

export async function recordClick(opts: {
  code: string;
  campaign?: string;
  landingPath?: string;
  referrer?: string;
  ip?: string;
  userAgent?: string;
}): Promise<{ token: string; redirectPath: string; affiliateId: string } | null> {
  const settings = await getProgrammeSettings();
  if (!settings.enabled) return null;

  const affiliate = await resolveAffiliateByCode(opts.code);
  if (!affiliate) return null;

  const sql = await getSql();
  let link: AffiliateLink | null = null;
  const linkRows = await sql`
    select * from aff_network_links
    where affiliate_id = ${affiliate.id} and code = ${opts.code.trim().toUpperCase()} and status = 'active'
    limit 1
  `;
  if (linkRows[0]) {
    link = mapLink(linkRows[0] as Record<string, any>);
  } else {
    const def = await sql`
      select * from aff_network_links
      where affiliate_id = ${affiliate.id} and campaign_name = 'default' and status = 'active'
      order by created_at asc limit 1
    `;
    if (def[0]) link = mapLink(def[0] as Record<string, any>);
  }

  const token = generateClickToken();
  const tokenHash = hashToken(token);
  const clickId = crypto.randomUUID();
  const landing = safePath(opts.landingPath || link?.destinationPath || "/");
  const refHost = (() => {
    try {
      return opts.referrer ? new URL(opts.referrer).hostname.slice(0, 120) : "";
    } catch {
      return "";
    }
  })();

  await sql`
    insert into aff_network_clicks (
      id, affiliate_id, link_id, click_token_hash, campaign, referrer_host, landing_path, ip_hash, user_agent_hash
    ) values (
      ${clickId},
      ${affiliate.id},
      ${link?.id || null},
      ${tokenHash},
      ${(opts.campaign || link?.campaignName || "").slice(0, 80)},
      ${refHost},
      ${landing},
      ${hashIp(opts.ip || "")},
      ${hashIp((opts.userAgent || "").slice(0, 200))}
    )
  `;

  return { token, redirectPath: landing, affiliateId: affiliate.id };
}

/**
 * First-touch attribution for a signed-in account with no existing referral.
 * Only attributes accounts created within recentAccountDays.
 */
export async function attributeAccount(opts: {
  userId: string;
  clickToken?: string | null;
  accountCreatedAt?: Date | string | null;
}): Promise<{ attributed: boolean; affiliateId?: string; reason?: string }> {
  const settings = await getProgrammeSettings();
  if (!settings.enabled) return { attributed: false, reason: "programme_disabled" };

  const sql = await getSql();

  const existing = await sql`
    select id, affiliate_id from affiliate_referrals where referred_user_id = ${opts.userId} limit 1
  `;
  if (existing[0]) {
    return {
      attributed: false,
      reason: "already_attributed",
      affiliateId: text((existing[0] as any).affiliate_id),
    };
  }

  if (opts.accountCreatedAt && settings.recentAccountDays > 0) {
    const created = new Date(opts.accountCreatedAt);
    const cutoff = new Date(Date.now() - settings.recentAccountDays * 86400_000);
    if (created < cutoff) {
      return { attributed: false, reason: "account_too_old" };
    }
  }

  if (!opts.clickToken) return { attributed: false, reason: "no_token" };

  const tokenHash = hashToken(opts.clickToken);
  const windowStart = new Date(Date.now() - settings.attributionWindowDays * 86400_000);

  const orderDir = settings.attributionModel === "last_click" ? "desc" : "asc";
  const clicks = await sql.query(
    `select c.*, a.user_id as affiliate_user_id, a.status as aff_status
     from aff_network_clicks c
     join affiliates a on a.id = c.affiliate_id
     where c.click_token_hash = $1
       and c.created_at >= $2
       and a.status = 'approved'
     order by c.created_at ${orderDir}
     limit 1`,
    [tokenHash, windowStart.toISOString()],
  );

  if (!clicks[0]) return { attributed: false, reason: "no_valid_click" };
  const click = clicks[0] as Record<string, any>;

  if (settings.selfReferralBlocked && text(click.affiliate_user_id) === opts.userId) {
    await sql`
      insert into affiliate_fraud_flags (id, affiliate_id, referred_user_id, reason_code, details_json)
      values (
        ${crypto.randomUUID()},
        ${text(click.affiliate_id)},
        ${opts.userId},
        'self_referral',
        ${JSON.stringify({ clickId: click.id })}
      )
    `;
    return { attributed: false, reason: "self_referral" };
  }

  const refId = crypto.randomUUID();
  try {
    await sql`
      insert into affiliate_referrals (id, affiliate_id, referred_user_id, click_id, attribution_method, attributed_at)
      values (
        ${refId},
        ${text(click.affiliate_id)},
        ${opts.userId},
        ${text(click.id)},
        ${settings.attributionModel},
        now()
      )
    `;
  } catch (e: any) {
    if (String(e?.message || e).includes("unique") || String(e?.code) === "23505") {
      return { attributed: false, reason: "already_attributed" };
    }
    throw e;
  }

  return { attributed: true, affiliateId: text(click.affiliate_id) };
}

export async function getReferralForUser(
  userId: string,
): Promise<{ affiliateId: string; referralId: string } | null> {
  const sql = await getSql();
  const rows = await sql`
    select id, affiliate_id from affiliate_referrals where referred_user_id = ${userId} limit 1
  `;
  if (!rows[0]) return null;
  return {
    affiliateId: text((rows[0] as any).affiliate_id),
    referralId: text((rows[0] as any).id),
  };
}

function mapAffiliate(r: Record<string, any>): Affiliate {
  return {
    id: text(r.id),
    userId: text(r.user_id),
    publicCode: text(r.public_code),
    status: text(r.status) as any,
    displayName: text(r.display_name),
    contactEmail: text(r.contact_email),
    payoutMethod: text(r.payout_method) || "mpesa",
    payoutDetails: (() => {
      try {
        return JSON.parse(text(r.payout_details_json) || "{}");
      } catch {
        return {};
      }
    })(),
    termsVersion: text(r.terms_version),
    approvedAt: r.approved_at ? String(r.approved_at) : null,
    createdAt: String(r.created_at ?? ""),
  };
}

function mapLink(r: Record<string, any>): AffiliateLink {
  return {
    id: text(r.id),
    affiliateId: text(r.affiliate_id),
    code: text(r.code),
    destinationPath: text(r.destination_path) || "/",
    campaignName: text(r.campaign_name) || "default",
    status: text(r.status),
    createdAt: String(r.created_at ?? ""),
  };
}

export { mapAffiliate, mapLink, generatePublicCode };
