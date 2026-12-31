/**
 * Self-serve advertising for businesses.
 * Register → select placement → upload advert → campaign dates → pay → track performance.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { requireAdminUserId, userIdFromContext } from "@/lib/auth/admin-gate.server";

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
  },
  startDate: string,
  endDate: string,
): { days: number; amountCents: number } {
  let days = daysBetween(startDate, endDate);
  days = Math.max(placement.min_days || 1, Math.min(placement.max_days || 90, days));
  const amountCents =
    (placement.base_price_cents || 0) + days * (placement.price_per_day_cents || 0);
  return { days, amountCents };
}

// ─── Public catalog ──────────────────────────────────────────────────────────


/** Whether the signed-in user can still claim a 3-day self-serve free trial */
export const adFreeTrialEligibilityFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.user?.id || (context as any)?.session?.userId;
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

export const listAdPlacementsFn = createServerFn({ method: "GET" }).handler(async () => {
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

export const listAdPackagesFn = createServerFn({ method: "GET" }).handler(async () => {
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

export const quoteAdCampaignFn = createServerFn({ method: "POST" })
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

export const createAdCampaignFn = createServerFn({ method: "POST" })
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
      /** First-time advertisers may request a short free trial (capped server-side) */
      freeTrial?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id || (context as any)?.session?.userId;
    if (!userId) throw new Error("Sign in required");
    if (!data.businessName?.trim()) throw new Error("Business name required");
    if (!data.title?.trim()) throw new Error("Headline required");
    if (!data.linkUrl?.trim()) throw new Error("Destination URL required");
    if (!data.startDate || !data.endDate) throw new Error("Campaign dates required");
    if (data.endDate < data.startDate) throw new Error("End date must be on or after start date");

    const placement = await q1(`select * from ad_placements where id = $1 and enabled = true`, [
      data.placementId,
    ]);
    if (!placement) throw new Error("Placement not found or disabled");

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

    if (amountCents > 0) {
      await q(
        `insert into ad_orders (id, user_id, package_id, house_ad_id, amount_cents, status)
         values ($1,$2,$3,$4,$5,'pending')`,
        [campaignId, userId, data.packageId || data.placementId, adId, amountCents],
      ).catch(() => null);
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

export const myAdCampaignsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.user?.id || (context as any)?.session?.userId;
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
      adminNotes: r.admin_notes || "",
    }));

    const totals = campaigns.reduce(
      (acc, c) => {
        acc.impressions += c.impressions;
        acc.clicks += c.clicks;
        if (c.status === "live" || c.status === "scheduled" || c.status === "completed") {
          acc.spendCents += c.amountCents;
        }
        return acc;
      },
      { impressions: 0, clicks: 0, spendCents: 0 },
    );

    return { campaigns, totals };
  });

export const getAdCampaignFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id || (context as any)?.session?.userId;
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

export const markCampaignPaidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { campaignId: string; paymentRef?: string; method?: string }) => d)
  .handler(async ({ data, context }) => {
    // Only an admin may confirm payment, and only after checking the provider reference.
    // An advertiser cannot mark their own campaign paid.
    const adminId = await requireAdminUserId(userIdFromContext(context));

    const campaign = await q1(`select * from ad_campaigns where id = $1`, [data.campaignId]);
    if (!campaign) throw new Error("Campaign not found");

    const startDay = String((campaign as any).start_date || "").slice(0, 10);
    const todayDay = new Date().toISOString().slice(0, 10);
    const paidStatus = !startDay || startDay <= todayDay ? "live" : "scheduled";
    await q(
      `update ad_campaigns set status = $4, paid_at = now(), payment_method = $2,
        payment_ref = coalesce(nullif($3,''), payment_ref), updated_at = now()
       where id = $1`,
      [data.campaignId, data.method || "manual", data.paymentRef || "", paidStatus],
    );
    await q(`update ad_orders set status = 'paid', paid_at = now() where id = $1`, [
      data.campaignId,
    ]).catch(() => null);
    await q(
      `insert into fin_audit_log (actor_id, action, entity_type, entity_id, reason) values ($1,'confirm_ad_payment','ad_campaign',$2,$3)`,
      [adminId, data.campaignId, String(data.paymentRef || data.method || "").slice(0, 300)],
    ).catch(() => null);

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

export const adminListAdCampaignsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { status?: string }) => d || {})
  .handler(async ({ data, context }) => {
    await requireAdminUserId(userIdFromContext(context));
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

/** True when a campaign's start date is after today (UTC day, matching the rest of the ad system). */
function startDayIsFuture(start: unknown): boolean {
  const day = String(start || "").slice(0, 10);
  return !!day && day > new Date().toISOString().slice(0, 10);
}

export const adminReviewAdCampaignFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      campaignId: string;
      action: "approve" | "reject" | "pause" | "resume" | "complete";
      notes?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const staffId = await requireAdminUserId(userIdFromContext(context));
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

    if (data.action === "resume") {
      if ((campaign as any).status !== "paused") throw new Error("Only a paused campaign can be resumed");
      const paid = !!(campaign as any).paid_at || Number((campaign as any).amount_cents || 0) <= 0;
      const resumeStatus = !paid ? "awaiting_payment" : startDayIsFuture((campaign as any).start_date) ? "scheduled" : "live";
      await q(`update ad_campaigns set status = $2, updated_at = now() where id = $1`, [data.campaignId, resumeStatus]);
      return { ok: true, message: `Campaign resumed (${resumeStatus.replace("_", " ")})` };
    }

    // approve
    const amount = Number((campaign as any).amount_cents || 0);
    const nextStatus = amount > 0 ? "awaiting_payment" : startDayIsFuture((campaign as any).start_date) ? "scheduled" : "live";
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

export const adminUpsertAdPlacementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id: string;
      name: string;
      description?: string;
      placementKeys: string[];
      placementType?: string;
      basePriceCents?: number;
      pricePerDayCents?: number;
      minDays?: number;
      maxDays?: number;
      premium?: boolean;
      enabled?: boolean;
      sortOrder?: number;
      icon?: string;
      features?: string[];
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdminUserId(userIdFromContext(context));
    await q(
      `insert into ad_placements
       (id, name, description, placement_keys, placement_type, base_price_cents, price_per_day_cents,
        min_days, max_days, premium, enabled, sort_order, icon, features)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       on conflict (id) do update set
         name = excluded.name,
         description = excluded.description,
         placement_keys = excluded.placement_keys,
         placement_type = excluded.placement_type,
         base_price_cents = excluded.base_price_cents,
         price_per_day_cents = excluded.price_per_day_cents,
         min_days = excluded.min_days,
         max_days = excluded.max_days,
         premium = excluded.premium,
         enabled = excluded.enabled,
         sort_order = excluded.sort_order,
         icon = excluded.icon,
         features = excluded.features`,
      [
        data.id,
        data.name,
        data.description || "",
        JSON.stringify(data.placementKeys || []),
        data.placementType || "display",
        data.basePriceCents ?? 0,
        data.pricePerDayCents ?? 0,
        data.minDays ?? 1,
        data.maxDays ?? 90,
        !!data.premium,
        data.enabled !== false,
        data.sortOrder ?? 100,
        data.icon || "📢",
        JSON.stringify(data.features || []),
      ],
    );
    return { ok: true };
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
