/**
 * Self-serve advertising for businesses.
 * Register → select placement → upload advert → campaign dates → pay → track performance.
 */
import { callerId, callerIsAdmin } from "./roles.server";
import { createLocalFn } from "@/lib/local-fn.server";
import { authMiddleware } from "@/lib/auth/middleware";
import { adAccountStatus } from "@/lib/news/ad-activation";
import { applyEditorialFulfilment } from "@/lib/news/ad-payment-activation";
import { validateCreative } from "@/lib/news/ad-creative";
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

function parseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== "string") return [];
  try {
    const j = JSON.parse(raw || "[]");
    return Array.isArray(j) ? j.map(String) : [];
  } catch {
    return String(raw || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

function daysBetween(start: string, end: string): number {
  const a = new Date(start + "T00:00:00Z");
  const b = new Date(end + "T00:00:00Z");
  const diff = Math.ceil((b.getTime() - a.getTime()) / 86400000) + 1;
  return Math.max(1, diff);
}

function priceForPlacement(
  placement: {
    base_price_cents: number;
    price_per_day_cents: number;
    min_days: number;
    max_days: number;
    name?: string;
  },
  startDate: string,
  endDate: string,
): { days: number; amountCents: number } {
  // Dates outside the placement's limits are refused, never silently changed.
  const days = daysBetween(startDate, endDate);
  const min = Number(placement.min_days || 1);
  const max = Number(placement.max_days || 90);
  if (days < min || days > max) {
    throw new Error(`${placement.name || "This placement"} runs for ${min} to ${max} days. Your dates give ${days}.`);
  }
  const amountCents = (placement.base_price_cents || 0) + days * (placement.price_per_day_cents || 0);
  return { days, amountCents };
}

// ─── Public catalog ──────────────────────────────────────────────────────────


/** Whether the signed-in user can still claim a 3-day self-serve free trial */
export const adFreeTrialEligibilityFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId || (context as any)?.session?.userId;
    if (!userId) return { eligible: false, reason: "sign_in" as const, maxDays: 3 };
    try {
      const prior = await q(
        `select id from ad_campaigns where user_id = $1 and coalesce(amount_cents,0) = 0 limit 1`,
        [userId],
      );
      if (prior.length) return { eligible: false, reason: "used" as const, maxDays: 3 };
      return { eligible: true, reason: "ok" as const, maxDays: 3 };
    } catch {
      return { eligible: false, reason: "unavailable" as const, maxDays: 3 };
    }
  });

export const listAdPlacementsFn = createLocalFn({ method: "GET" }).handler(async () => {
  try {
    const rows = await q(
      `select * from ad_placements where enabled = true order by sort_order, name`,
    );
    return {
      placements: rows.map((r: any) => ({
        ...r,
        placement_keys: parseJsonArray(r.placement_keys),
        features: parseJsonArray(r.features),
      })),
    };
  } catch {
    return { placements: [] };
  }
});

export const listAdPackagesFn = createLocalFn({ method: "GET" }).handler(async () => {
  try {
    const rows = await q(
      `select * from ad_packages where enabled = true order by sort_order, price_cents`,
    );
    return {
      packages: rows.map((r: any) => ({
        ...r,
        placements: parseJsonArray(r.placements),
      })),
    };
  } catch {
    return { packages: [] };
  }
});

export const quoteAdCampaignFn = createLocalFn({ method: "POST" })
  .validator((d: { placementId: string; startDate: string; endDate: string }) => d)
  .handler(async ({ data }) => {
    const placement = await q1(`select * from ad_placements where id = $1 and enabled = true`, [
      data.placementId,
    ]);
    if (!placement) throw new Error("Placement not found");
    if (!data.startDate || !data.endDate) throw new Error("Start and end dates required");
    if (data.endDate < data.startDate) throw new Error("End date must be on or after start date");
    const { days, amountCents } = priceForPlacement(placement as any, data.startDate, data.endDate);
    return {
      ok: true,
      days,
      amountCents,
      currency: "KES",
      placementName: (placement as any).name,
      placementType: (placement as any).placement_type,
    };
  });

// ─── Business: create campaign ───────────────────────────────────────────────

export const createAdCampaignFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      placementId: string;
      packageId?: string;
      businessName: string;
      title: string;
      body?: string;
      imageUrl?: string;
      linkUrl: string;
      categorySlug?: string;
      startDate: string;
      endDate: string;
      blink?: boolean;
      logoUrl?: string;
      mediaType?: string;
      videoUrl?: string;
      sponsoredText?: string;
      ctaLabel?: string;
      /** First-time advertisers may request a short free trial (capped server-side) */
      freeTrial?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId || (context as any)?.session?.userId;
    if (!userId) throw new Error("Sign in required");
    const access = await adAccountStatus(userId);
    if (!access.active) throw new Error(access.message || "Your advertiser account is not active yet.");
    const creative = validateCreative({
      businessName: data.businessName,
      headline: data.title,
      sponsoredText: data.body ? String(data.body) : data.sponsoredText,
      logoUrl: data.logoUrl,
      mediaType: data.mediaType,
      imageUrl: data.imageUrl,
      videoUrl: data.videoUrl,
      linkUrl: data.linkUrl,
      ctaLabel: data.ctaLabel,
    });
    if (!data.businessName?.trim()) throw new Error("Business name required");
    if (!data.title?.trim()) throw new Error("Headline required");
    if (!data.linkUrl?.trim()) throw new Error("Destination URL required");
    if (!data.startDate || !data.endDate) throw new Error("Campaign dates required");
    if (data.endDate < data.startDate) throw new Error("End date must be on or after start date");

    const placement = await q1(`select * from ad_placements where id = $1 and enabled = true`, [
      data.placementId,
    ]);
    if (!placement) throw new Error("Placement not found or disabled");

    if (data.freeTrial && Number(placement.min_days || 1) > 3) {
      throw new Error("The free trial is not available for this placement.");
    }
    let { days, amountCents } = priceForPlacement(
      placement as any,
      data.startDate,
      data.endDate,
    );
    // Free trial: one per user, max 3 days, only when requested
    let usedTrial = false;
    if (data.freeTrial) {
      try {
        const prior = await q(
          `select id from ad_campaigns where user_id = $1 and coalesce(amount_cents,0) = 0 limit 1`,
          [userId],
        );
        if (prior.length) {
          throw new Error("Free trial already used on this account. Choose paid dates to continue.");
        }
        // Cap trial window to 3 days from start
        const start = data.startDate;
        const maxEnd = new Date(start + "T00:00:00Z");
        maxEnd.setUTCDate(maxEnd.getUTCDate() + 2); // start + 2 days = 3 calendar days
        const trialEnd = maxEnd.toISOString().slice(0, 10);
        if (data.endDate > trialEnd) {
          data.endDate = trialEnd;
        }
        days = daysBetween(data.startDate, data.endDate);
        amountCents = 0;
        usedTrial = true;
      } catch (e) {
        if (e instanceof Error && e.message.includes("Free trial")) throw e;
        // if campaigns table missing, ignore trial and keep paid quote
      }
    }
    const placementKeys = parseJsonArray((placement as any).placement_keys);
    const placementType = (placement as any).placement_type || "display";
    const isFree = amountCents <= 0 || usedTrial;
    const needsReview =
      placementType === "sponsored_article" ||
      placementType === "newsletter" ||
      isFree;

    const adId = crypto.randomUUID();
    const campaignId = crypto.randomUUID();
    const status = isFree || needsReview ? "pending_review" : "awaiting_payment";

    await q(
      `insert into house_ads
       (id, title, body, image_url, link_url, link_external, blink, advertiser_name, advertiser_user_id,
        status, is_premium, is_free, price_cents, placements, placement_type, category_slug,
        campaign_name, budget_cents, start_at, end_at)
       values ($1,$2,$3,$4,$5,true,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18::timestamptz,$19::timestamptz)`,
      [
        adId,
        data.title.trim(),
        data.body || "",
        data.imageUrl || "",
        data.linkUrl.trim(),
        !!data.blink,
        data.businessName.trim(),
        userId,
        "pending",
        !!(placement as any).premium,
        isFree,
        amountCents,
        JSON.stringify(placementKeys),
        placementType,
        data.categorySlug || "",
        data.businessName.trim(),
        amountCents,
        data.startDate + "T00:00:00Z",
        data.endDate + "T23:59:59Z",
      ],
    );

    await q(
      `insert into ad_campaigns
       (id, user_id, business_name, placement_id, package_id, house_ad_id, title, body, image_url, link_url,
        category_slug, placement_type, start_date, end_date, amount_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::date,$14::date,$15,$16)`,
      [
        campaignId,
        userId,
        data.businessName.trim(),
        data.placementId,
        data.packageId || "",
        adId,
        data.title.trim(),
        data.body || "",
        data.imageUrl || "",
        data.linkUrl.trim(),
        data.categorySlug || "",
        placementType,
        data.startDate,
        data.endDate,
        amountCents,
        status,
      ],
    );

    await q(
      `update house_ads set logo_url=$2, media_type=$3, video_url=$4, sponsored_text=$5, cta_label=$6 where id=$1`,
      [adId, creative.logoUrl, creative.mediaType, creative.videoUrl, creative.sponsoredText, creative.ctaLabel],
    );
    await q(
      `update ad_campaigns set logo_url=$2, media_type=$3, video_url=$4, sponsored_text=$5, cta_label=$6 where id=$1`,
      [campaignId, creative.logoUrl, creative.mediaType, creative.videoUrl, creative.sponsoredText, creative.ctaLabel],
    );

    // Keep the advert image in the advertiser's creative library so it can be reused.
    if (data.imageUrl) {
      await q(
        `insert into ad_creatives (user_id, url) values ($1,$2) on conflict do nothing`,
        [userId, data.imageUrl],
      ).catch(() => null);
    }

    if (amountCents > 0) {
      await q(
        `insert into ad_orders (id, user_id, package_id, house_ad_id, amount_cents, status)
         values ($1,$2,$3,$4,$5,'pending')`,
        [campaignId, userId, data.packageId || data.placementId, adId, amountCents],
      ).catch(() => null);
    }

    if (!isFree) {
      const { chargeAdWallet } = await import("@/lib/news/ad-wallet.server");
      try {
        await chargeAdWallet(userId, amountCents, `spend:${campaignId}`, `Campaign: ${data.title.trim().slice(0, 80)}`);
      } catch (e) {
        // Nothing was charged, so no unpaid campaign is left behind.
        await q(`delete from ad_campaigns where id = $1`, [campaignId]);
        await q(`delete from house_ads where id = $1`, [adId]);
        throw e;
      }
      const { activateAdCampaignPaid } = await import("@/lib/news/ad-payment-activation");
      await activateAdCampaignPaid(campaignId, "wallet", "WALLET");
    }

    return {
      ok: true,
      campaignId,
      adId,
      amountCents,
      days,
      status,
      message: isFree
        ? "Submitted for review. Free ads go live after admin approval."
        : needsReview
          ? "Submitted for review. After approval you will complete payment."
          : "Campaign saved. Complete payment to schedule it live for your selected dates.",
    };
  });

// ─── Advertiser dashboard ────────────────────────────────────────────────────

export const myAdCampaignsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId || (context as any)?.session?.userId;
    if (!userId) return { campaigns: [], totals: { impressions: 0, clicks: 0, spendCents: 0 } };

    const rows = await q(
      `select c.*, p.name as placement_name, p.icon as placement_icon,
              h.impressions as ad_impressions, h.clicks as ad_clicks, h.status as ad_status
       from ad_campaigns c
       left join ad_placements p on p.id = c.placement_id
       left join house_ads h on h.id = c.house_ad_id
       where c.user_id = $1
       order by c.created_at desc
       limit 100`,
      [userId],
    );

    const campaigns = rows.map((r: any) => ({
      id: r.id,
      businessName: r.business_name,
      title: r.title,
      placementId: r.placement_id,
      placementName: r.placement_name || r.placement_type,
      placementIcon: r.placement_icon || "📢",
      placementType: r.placement_type,
      startDate: r.start_date,
      endDate: r.end_date,
      amountCents: r.amount_cents,
      status: r.status,
      impressions: Number(r.ad_impressions ?? r.impressions ?? 0),
      clicks: Number(r.ad_clicks ?? r.clicks ?? 0),
      imageUrl: r.image_url,
      linkUrl: r.link_url,
      createdAt: r.created_at,
      paidAt: r.paid_at,
      liveAt: r.live_at,
    }));

    const totals = campaigns.reduce(
      (acc, c) => {
        acc.impressions += c.impressions;
        acc.clicks += c.clicks;
        if (c.status === "paid" || c.status === "live" || c.status === "completed") {
          acc.spendCents += c.amountCents;
        }
        return acc;
      },
      { impressions: 0, clicks: 0, spendCents: 0 },
    );

    return { campaigns, totals };
  });

export const getAdCampaignFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId || (context as any)?.session?.userId;
    const row = await q1(
      `select c.*, p.name as placement_name, p.features as placement_features,
              h.impressions as ad_impressions, h.clicks as ad_clicks, h.status as ad_status
       from ad_campaigns c
       left join ad_placements p on p.id = c.placement_id
       left join house_ads h on h.id = c.house_ad_id
       where c.id = $1 and c.user_id = $2`,
      [data.id, userId],
    );
    if (!row) throw new Error("Campaign not found");

    let daily: any[] = [];
    try {
      daily = await q(
        `select day, impressions, clicks from ad_campaign_stats_daily
         where campaign_id = $1 order by day desc limit 60`,
        [data.id],
      );
    } catch {
      /* table may be empty */
    }

    return {
      campaign: {
        ...(row as any),
        impressions: Number((row as any).ad_impressions ?? (row as any).impressions ?? 0),
        clicks: Number((row as any).ad_clicks ?? (row as any).clicks ?? 0),
        features: parseJsonArray((row as any).placement_features),
      },
      daily,
    };
  });

export const markCampaignPaidFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { campaignId: string; paymentRef?: string; method?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId || (context as any)?.session?.userId;
    const isStaff = await callerIsAdmin(context);

    const campaign = await q1(`select * from ad_campaigns where id = $1`, [data.campaignId]);
    if (!campaign) throw new Error("Campaign not found");
    if (!isStaff) throw new Error("Not allowed");

    await q(
      `update ad_campaigns set status = 'paid', paid_at = now(), payment_method = $2,
        payment_ref = coalesce(nullif($3,''), payment_ref), updated_at = now()
       where id = $1`,
      [data.campaignId, data.method || "manual", data.paymentRef || ""],
    );
    await q(`update ad_orders set status = 'paid', paid_at = now() where id = $1`, [
      data.campaignId,
    ]).catch(() => null);

    const start = (campaign as any).start_date;
    const end = (campaign as any).end_date;
    const houseAdId = (campaign as any).house_ad_id;
    if (houseAdId) {
      const today = new Date().toISOString().slice(0, 10);
      const goLive = !start || start <= today;
      await q(
        `update house_ads set
           status = $2,
           start_at = coalesce($3::timestamptz, start_at, now()),
           end_at = coalesce($4::timestamptz, end_at),
           updated_at = now()
         where id = $1`,
        [
          houseAdId,
          goLive ? "live" : "pending",
          start ? start + "T00:00:00Z" : null,
          end ? end + "T23:59:59Z" : null,
        ],
      );
      if (goLive) {
        await q(
          `update ad_campaigns set status = 'live', live_at = now() where id = $1`,
          [data.campaignId],
        );
      }
    }

    await applyEditorialFulfilment(data.campaignId).catch(() => null);

    // Platform revenue float (best-effort)
    try {
      const amount = Number((campaign as any).amount_cents || 0);
      if (amount > 0) {
        await q(
          `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
           values ($1,'ads',$2,$3,$4)
           on conflict do nothing`,
          [
            crypto.randomUUID(),
            data.campaignId,
            amount,
            `Ad campaign ${(campaign as any).business_name || ""}`,
          ],
        ).catch(() => null);
      }
    } catch {
      /* optional table */
    }

    return { ok: true, message: "Payment recorded. Campaign will go live on the start date." };
  });

// ─── Admin ───────────────────────────────────────────────────────────────────

export const adminListAdCampaignsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { status?: string }) => d || {})
  .handler(async ({ data, context }) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    const status = (data as any)?.status;
    const rows = status
      ? await q(
          `select c.*, p.name as placement_name from ad_campaigns c
           left join ad_placements p on p.id = c.placement_id
           where c.status = $1 order by c.created_at desc limit 200`,
          [status],
        )
      : await q(
          `select c.*, p.name as placement_name from ad_campaigns c
           left join ad_placements p on p.id = c.placement_id
           order by c.created_at desc limit 200`,
        );
    return { campaigns: rows };
  });

export const adminReviewAdCampaignFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      campaignId: string;
      action: "approve" | "reject" | "pause" | "complete";
      notes?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    const staffId =
      (context as any)?.userId || (context as any)?.session?.userId || "admin";
    const campaign = await q1(`select * from ad_campaigns where id = $1`, [data.campaignId]);
    if (!campaign) throw new Error("Campaign not found");

    if (data.action === "reject") {
      await q(
        `update ad_campaigns set status = 'rejected', admin_notes = $2, updated_at = now() where id = $1`,
        [data.campaignId, data.notes || ""],
      );
      if ((campaign as any).house_ad_id) {
        await q(`update house_ads set status = 'rejected', admin_notes = $2 where id = $1`, [
          (campaign as any).house_ad_id,
          data.notes || "",
        ]);
      }
      const { refundAdWallet } = await import("@/lib/news/ad-wallet.server");
      await refundAdWallet(data.campaignId);
      return { ok: true, message: "Campaign rejected" };
    }

    if (data.action === "pause") {
      await q(`update ad_campaigns set status = 'paused', updated_at = now() where id = $1`, [
        data.campaignId,
      ]);
      if ((campaign as any).house_ad_id) {
        await q(`update house_ads set status = 'paused' where id = $1`, [
          (campaign as any).house_ad_id,
        ]);
      }
      return { ok: true, message: "Campaign paused" };
    }

    if (data.action === "complete") {
      await q(
        `update ad_campaigns set status = 'completed', completed_at = now(), updated_at = now() where id = $1`,
        [data.campaignId],
      );
      if ((campaign as any).house_ad_id) {
        await q(`update house_ads set status = 'expired' where id = $1`, [
          (campaign as any).house_ad_id,
        ]);
      }
      return { ok: true, message: "Campaign completed" };
    }

    // approve
    const amount = Number((campaign as any).amount_cents || 0);
    const nextStatus = amount > 0 ? "awaiting_payment" : "live";
    await q(
      `update ad_campaigns set status = $2, admin_notes = $3, updated_at = now() where id = $1`,
      [data.campaignId, nextStatus, data.notes || ""],
    );
    if ((campaign as any).house_ad_id) {
      await q(
        `update house_ads set
           status = $2,
           approved_at = now(),
           approved_by = $3,
           admin_notes = $4,
           start_at = coalesce(start_at, $5::timestamptz),
           end_at = coalesce(end_at, $6::timestamptz)
         where id = $1`,
        [
          (campaign as any).house_ad_id,
          amount > 0 ? "pending" : "live",
          staffId,
          data.notes || "",
          (campaign as any).start_date
            ? (campaign as any).start_date + "T00:00:00Z"
            : null,
          (campaign as any).end_date ? (campaign as any).end_date + "T23:59:59Z" : null,
        ],
      );
    }
    if (amount <= 0) {
      await q(
        `update ad_campaigns set status = 'live', live_at = now() where id = $1`,
        [data.campaignId],
      );
    }
    return {
      ok: true,
      message:
        amount > 0
          ? "Approved. Advertiser can complete payment."
          : "Approved and set live.",
    };
  });

/** Mark finished campaigns expired so inventory turns over (call from cron / desk). */
export async function expireEndedAdCampaigns(): Promise<number> {
  try {
    const rows = await q(
      `update ad_campaigns
       set status = 'expired'
       where status in ('active', 'live', 'approved')
         and end_date < current_date
       returning id`,
    );
    try {
      await q(
        `update house_ads set status = 'expired'
         where id in (
           select house_ad_id from ad_campaigns where status = 'expired' and house_ad_id is not null
         ) and status = 'active'`,
      );
    } catch { /* optional */ }
    return rows.length;
  } catch {
    return 0;
  }
}
