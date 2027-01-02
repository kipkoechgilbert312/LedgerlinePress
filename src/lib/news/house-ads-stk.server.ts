/**
 * Admin & self-serve house ads (Google-like) + M-Pesa STK prompts for enabled services.
 */
import { applyEditorialFulfilment } from "@/lib/news/ad-payment-activation";
import { createLocalFn } from "@/lib/local-fn.server";
import { authMiddleware } from "@/lib/auth/middleware";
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

async function isAdminUser(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false;
  try {
    const row = await q1<{ role: string }>(
      `select role from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    return ["admin", "super_admin"].includes(String(row?.role || ""));
  } catch {
    return false;
  }
}

function authUserId(context: any): string | null {
  return (
    context?.userId ||
    context?.user?.id ||
    context?.session?.userId ||
    null
  );
}


function parsePlacements(raw: string): string[] {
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

function normalizePhone(phone: string) {
  let p = phone.replace(/\D/g, "");
  if (p.startsWith("0")) p = "254" + p.slice(1);
  if (p.startsWith("7") && p.length === 9) p = "254" + p;
  return p;
}

// ─── Public: live house ads for a placement ─────────────────────────────────

export const getHouseAdsForPlacementFn = createLocalFn({ method: "GET" })
  .validator((d: { placement: string }) => d)
  .handler(async ({ data }) => {
    try {
      const { visitorNow } = await import("./ad-delivery.server");
      const v = visitorNow();
      await (await import("./ad-billing.server")).ensureAdBilling();
      const rows = await q(
        `select id, title, body, image_url, link_url, link_external, blink, cta_label,
                advertiser_name, is_premium, placements, logo_url, media_type, video_url, sponsored_text,
                (advertiser_user_id = '') as house
         from house_ads
         where status = 'live'
           and ad_can_serve(house_ads.id)
           and (start_at is null or start_at <= now())
           and (end_at is null or end_at >= now())
           and (max_impressions = 0 or impressions < max_impressions)
           and not exists (select 1 from advertiser_profiles p where p.user_id = house_ads.advertiser_user_id and p.suspended)
           and coalesce((select ads_enabled from site_settings where id = 1), true)
           and target_device in ('all', $3)
           and (freq_cap = 0 or coalesce((select n from ad_events e where e.ad_id = house_ads.id and e.visitor = $1 and e.kind = 'view' and e.day = $2::date), 0) < freq_cap)
           and (daily_cap = 0 or coalesce((select sum(n) from ad_events e where e.ad_id = house_ads.id and e.kind = 'view' and e.day = $2::date), 0) < daily_cap)
         order by is_premium desc, (advertiser_user_id = '') asc,
           coalesce((select sum(n) from ad_events e where e.ad_id = house_ads.id and e.kind = 'view' and e.day = $2::date), 0) asc,
           random()
         limit 40`,
        [v.id, v.day, v.device],
      );
      const placement = data.placement;
      const ads = rows.filter((a: any) => {
        const places = parsePlacements(a.placements);
        return places.length === 0 || places.includes(placement) || places.includes("all");
      });
      const paid = ads.filter((a: any) => !a.house);
      return { ads: paid.length ? paid : ads.filter((a: any) => a.house) };
    } catch {
      return { ads: [] };
    }
  });

export const recordHouseAdClickFn = createLocalFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    try {
      await (await import("./ad-delivery.server")).trackAd(data.id, "click");
    } catch {
      /* */
    }
    return { ok: true };
  });

export const recordHouseAdImpressionFn = createLocalFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    try {
      await (await import("./ad-delivery.server")).trackAd(data.id, "view");
    } catch {
      /* */
    }
    return { ok: true };
  });

// ─── Admin: create / manage house ads ───────────────────────────────────────

export const adminSaveHouseAdFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    title: string;
    body?: string;
    imageUrl?: string;
    linkUrl: string;
    linkExternal?: boolean;
    blink?: boolean;
    ctaLabel?: string;
    advertiserName?: string;
    status?: string;
    isPremium?: boolean;
    isFree?: boolean;
    priceCents?: number;
    placements?: string[];
    startAt?: string;
    endAt?: string;
    sortOrder?: number;
  }) => d)
  .handler(async ({ data, context }) => {
    if (!(await isAdminUser((context as any).userId))) throw new Error("Admins only.");
    const id = data.id || crypto.randomUUID();
    const placements = JSON.stringify(data.placements || ["home", "story"]);
    if (data.id) {
      await q(
        `update house_ads set
          title=$2, body=$3, image_url=$4, link_url=$5, link_external=$6, blink=$7,
          cta_label=$8, advertiser_name=$9, status=$10, is_premium=$11, is_free=$12,
          price_cents=$13, placements=$14, sort_order=$15, updated_at=now()
         where id=$1`,
        [
          data.id,
          data.title,
          data.body || "",
          data.imageUrl || "",
          data.linkUrl,
          data.linkExternal !== false,
          !!data.blink,
          data.ctaLabel || "Learn more",
          data.advertiserName || "",
          data.status || "live",
          !!data.isPremium,
          !!data.isFree,
          data.priceCents || 0,
          placements,
          data.sortOrder ?? 100,
        ],
      );
    } else {
      await q(
        `insert into house_ads
         (id, title, body, image_url, link_url, link_external, blink, cta_label, advertiser_name,
          status, is_premium, is_free, price_cents, placements, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [
          id,
          data.title,
          data.body || "",
          data.imageUrl || "",
          data.linkUrl,
          data.linkExternal !== false,
          !!data.blink,
          data.ctaLabel || "Learn more",
          data.advertiserName || "Ledgerline",
          data.status || "live",
          !!data.isPremium,
          !!data.isFree,
          data.priceCents || 0,
          placements,
          data.sortOrder ?? 100,
        ],
      );
    }
    return { ok: true, id };
  });

export const adminListHouseAdsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(await isAdminUser((context as any).userId))) throw new Error("Admins only.");
    const ads = await q(`select * from house_ads order by updated_at desc limit 200`);
    return { ads };
  });

export const listAdPackagesFn = createLocalFn({ method: "GET" }).handler(async () => {
  try {
    const packages = await q(
      `select * from ad_packages where enabled = true order by sort_order`,
    );
    return { packages };
  } catch {
    return { packages: [] };
  }
});

/** Public: submit ad creative for review (free or after package intent) */
export const submitHouseAdFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    title: string;
    body?: string;
    imageUrl?: string;
    linkUrl: string;
    blink?: boolean;
    packageId?: string;
    advertiserName?: string;
  }) => d)
  .handler(async (): Promise<{ id: string; orderId: string; status: string; message: string }> => {
    // Retired: it skipped terms, suspension, verification and link checks. Use the advertiser dashboard.
    throw new Error("Submit campaigns from the advertiser dashboard.");
  });

// ─── M-Pesa STK prompt for enabled services ─────────────────────────────────

export const getStkEnabledFeaturesFn = createLocalFn({ method: "GET" }).handler(async () => {
  try {
    const rows = await q(
      `select feature_key, enabled, min_cents, label from feature_stk_enabled where enabled = true`,
    );
    return { features: rows };
  } catch {
    return { features: [] };
  }
});

export const adminSetStkFeatureFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; enabled: boolean; minCents?: number; label?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into feature_stk_enabled (feature_key, enabled, min_cents, label)
       values ($1,$2,$3,$4)
       on conflict (feature_key) do update set
         enabled = excluded.enabled,
         min_cents = coalesce($3, feature_stk_enabled.min_cents),
         label = case when $4 = '' then feature_stk_enabled.label else excluded.label end`,
      [data.featureKey, data.enabled, data.minCents ?? 100, data.label || ""],
    );
    return { ok: true };
  });

/**
 * Prompt M-Pesa STK: user enters phone, system pushes payment request
 * only if feature_key is enabled by LedgerlinePress.
 */
export const promptMpesaStkFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    featureKey: string;
    amountCents: number;
    phone: string;
    refId?: string;
    description?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const userId = String((context as any)?.userId || "");
    try {
      const { assertPaymentAllowed } = await import("./payments-moderation-publish.server");
      await assertPaymentAllowed("payment", userId);
      await assertPaymentAllowed("deposit", userId);
    } catch (e: any) {
      throw new Error(String(e?.message || e));
    }
    const feat = await q1(
      `select * from feature_stk_enabled where feature_key = $1`,
      [data.featureKey],
    );
    if (!feat || !feat.enabled) {
      throw new Error(
        "M-Pesa prompt is not enabled for this service. Choose another payment method or contact admin.",
      );
    }
    const { serverPriceCents } = await import("./stk-price.server");
    const amountCents = await serverPriceCents(q1, data.featureKey, data.refId || "", userId);
    const amountKes = Math.max(1, Math.round(amountCents / 100));
    const phone = normalizePhone(data.phone);
    if (phone.length < 12) throw new Error("Enter a valid M-Pesa number (e.g. 07… or 2547…).");

    const intentId = crypto.randomUUID();
    const accountRef = `${data.featureKey}-${(data.refId || intentId).slice(0, 8)}`.slice(0, 12);
    const description = (data.description || feat.label || data.featureKey).slice(0, 20);

    let checkoutRequestId = "";
    let merchantRequestId = "";
    let stkError = "";

    try {
      const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
      const cfg = await getMpesaConfigFromSettings();
      if (!cfg.enabled) throw new Error("M-Pesa is not configured in LedgerlinePress settings.");
      const site = await q1(`select site_url from site_settings limit 1`).catch(() => null);
      // fallback URL from env often used in callbacks
      const base =
        (site as any)?.site_url ||
        process.env.SITE_URL ||
        process.env.BETTER_AUTH_URL ||
        "https://www.ledgerlinepress.com";
      const callbackUrl = `${String(base).replace(/\/$/, "")}/api/mpesa/stk-callback`;
      const result = await stkPush(cfg, phone, amountKes, accountRef, description, callbackUrl);
      checkoutRequestId = result.checkoutRequestId || "";
      merchantRequestId = result.merchantRequestId || "";
    } catch (e: any) {
      stkError = String(e?.message || e);
      // Still record intent so admin can reconcile
    }

    await q(
      `insert into stk_payment_intents
       (id, user_id, feature_key, ref_id, amount_cents, phone, account_ref, description,
        checkout_request_id, merchant_request_id, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        intentId,
        userId,
        data.featureKey,
        data.refId || "",
        amountCents,
        phone,
        accountRef,
        description,
        checkoutRequestId,
        merchantRequestId,
        checkoutRequestId ? "prompted" : "failed",
      ],
    );

    // Link to ad order if applicable
    if (data.featureKey === "ads" && data.refId) {
      await q(
        `update ad_orders set payment_method='mpesa', phone=$2, checkout_request_id=$3, status=$4
         where id=$1`,
        [data.refId, phone, checkoutRequestId, checkoutRequestId ? "awaiting_stk" : "failed"],
      ).catch(() => null);
    }

    // Link CheckoutRequestID onto premium_orders so STK callback can activate subscription
    if (data.featureKey === "premium" && data.refId && checkoutRequestId) {
      await q(
        `update premium_orders set payment_ref = $2, status = 'pending' where id = $1 and status in ('pending','draft')`,
        [data.refId, checkoutRequestId],
      ).catch(() => null);
    }

    // Store CheckoutRequestID on pending orders for revenue features
    if (data.refId && checkoutRequestId) {
      const fk = data.featureKey;
      const rid = data.refId;
      const cid = checkoutRequestId;
      if (fk === "homepage_takeover") await q(`update homepage_takeovers set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "directory_verified") await q(`update directory_subscriptions set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "newsletter_sponsor") await q(`update newsletter_sponsorships set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "tender_alerts") await q(`update tender_alert_subs set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "author_membership") await q(`update author_memberships set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "application_boost") await q(`update application_boosts set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "cv_upsell") await q(`update cv_upsell_orders set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "api_license") await q(`update api_licenses set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "data_reports") await q(`update data_report_purchases set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "prediction_contest") await q(`update prediction_entries set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
      if (fk === "live_gifts") await q(`update live_gift_orders set payment_ref=$2 where id=$1 and status in ('pending','draft')`, [rid, cid]).catch(() => null);
    }


    if (!checkoutRequestId) {
      throw new Error(
        stkError ||
          "Could not send M-Pesa prompt. Check M-Pesa keys in LedgerlinePress → Settings, or try again.",
      );
    }

    return {
      ok: true,
      intentId,
      checkoutRequestId,
      message: `Check your phone (${phone}). Enter M-Pesa PIN to pay KSh ${amountKes}.`,
    };
  });

/**
 * Fulfils one STK intent by feature. Shared by the Safaricom callback (which runs it inside a
 * system context, after its secret check) and by the admin manual confirm. Returns the list of
 * steps that failed; an empty list means every step ran. Steps that fail are left for reconciliation.
 */
export async function fulfillStkIntentRecord(intent: any): Promise<string[]> {
  const failures: string[] = [];
  const fail = (label: string, e: unknown) => {
    failures.push(`${label}: ${String((e as any)?.message || e).slice(0, 200)}`);
    console.error(label, e);
  };
  // Fulfill by feature
  if (["ad_wallet_deposit", "advertiser_activation"].includes(intent.feature_key) && intent.ref_id) {
    try {
      const { creditAdWallet } = await import("@/lib/news/ad-wallet.server");
      await creditAdWallet(String(intent.ref_id), Number(intent.amount_cents || 0), `stk:${intent.id}`, "M-Pesa deposit");
    } catch (e) {
      fail("ad wallet deposit", e);
    }
  }
  if (intent.feature_key === "advertiser_activation" && intent.ref_id) {
    await q(
      `update advertiser_profiles set activation_paid_at = now(), updated_at = now()
       where user_id = $1 and coalesce(nullif(activation_fee_cents, 0), (select advertiser_deposit_cents from site_settings where id = 1), 0) > 0
         and coalesce(nullif(activation_fee_cents, 0), (select advertiser_deposit_cents from site_settings where id = 1), 0) <= $2 and activation_paid_at is null`,
      [intent.ref_id, Number(intent.amount_cents || 0)],
    );
  }
  if (intent.feature_key === "ads" && intent.ref_id) {
    await q(
      `update ad_orders set status = 'paid', paid_at = now() where id = $1`,
      [intent.ref_id],
    );
    // Self-serve campaign (0100) — ref_id is campaign id
    const campaign = await q1(`select * from ad_campaigns where id = $1`, [intent.ref_id]).catch(() => null);
    if (campaign) {
      await q(
        `update ad_campaigns set status = 'paid', paid_at = now(), payment_method = 'mpesa',
          payment_ref = $2, updated_at = now() where id = $1`,
        [intent.ref_id, intent.checkout_request_id || ""],
      );
      const today = new Date().toISOString().slice(0, 10);
      const start = campaign.start_date;
      const end = campaign.end_date;
      const goLive = !start || String(start).slice(0, 10) <= today;
      if (campaign.house_ad_id) {
        await q(
          `update house_ads set status = $2,
            start_at = coalesce($3::timestamptz, start_at, now()),
            end_at = coalesce($4::timestamptz, end_at),
            updated_at = now()
           where id = $1`,
          [
            campaign.house_ad_id,
            goLive ? "live" : "pending",
            start ? String(start).slice(0, 10) + "T00:00:00Z" : null,
            end ? String(end).slice(0, 10) + "T23:59:59Z" : null,
          ],
        );
      }
      if (goLive) {
        await q(
          `update ad_campaigns set status = 'live', live_at = now() where id = $1`,
          [intent.ref_id],
        );
      }
      await applyEditorialFulfilment(intent.ref_id).catch(() => null);
    } else {
      const order = await q1(`select * from ad_orders where id = $1`, [intent.ref_id]);
      if (order?.house_ad_id) {
        const pkg = order.package_id
          ? await q1(`select * from ad_packages where id = $1`, [order.package_id])
          : null;
        const days = pkg?.duration_days || 7;
        await q(
          `update house_ads set status = 'live',
            start_at = coalesce(start_at, now()),
            end_at = now() + ($2 || ' days')::interval,
            updated_at = now()
           where id = $1`,
          [order.house_ad_id, String(days)],
        );
      }
    }
  }
  // New complete revenue features
          // Self-serve catalog products (auto-fulfill)
  try {
    const prod = await (await import("./self-serve-revenue.server")).listSelfServeProductsFn({ data: { enabledOnly: false } } as any).catch(() => []);
    const keys = new Set((prod as any[]).map((p: any) => p.product_key));
    if (keys.has(intent.feature_key) && intent.ref_id) {
      const { fulfillSelfServeOrderFn } = await import("./self-serve-revenue.server");
      await fulfillSelfServeOrderFn({
        data: {
          orderId: intent.ref_id,
          paymentRef: intent.checkout_request_id || "",
          paymentMethod: "mpesa_stk",
        },
      } as any);
    }
  } catch (e) {
    fail("self-serve fulfill", e);
  }


  if (intent.feature_key === "cv_boost" && intent.ref_id) {
    try {
      const { fulfillCvBoostFn } = await import("./cv-seeker-employer-earn.server");
      await fulfillCvBoostFn({ data: { orderId: intent.ref_id, paymentRef: intent.checkout_request_id || "" } } as any);
    } catch (e) { fail("stk fulfil", e); }
  }
  if (intent.feature_key === "top_cv_review" && intent.ref_id) {
    try {
      const { fulfillTopCvReviewFn } = await import("./cv-seeker-employer-earn.server");
      await fulfillTopCvReviewFn({ data: { orderId: intent.ref_id, paymentRef: intent.checkout_request_id || "" } } as any);
    } catch (e) { fail("stk fulfil", e); }
  }

  if (intent.feature_key === "partner_direct_sub" && intent.ref_id) {
    try {
      const { fulfillPartnerDirectSubFn } = await import("./partner-direct.server");
      await fulfillPartnerDirectSubFn({
        data: { subscriptionId: intent.ref_id, paymentRef: intent.checkout_request_id || "" },
      } as any);
    } catch (e) { fail("stk fulfil", e); }
  }
  if (intent.feature_key === "wallet_deposit" && intent.ref_id) {
    try {
      const { fulfillWalletDepositFn } = await import("./platform-payments.server");
      await fulfillWalletDepositFn({
        data: { depositId: intent.ref_id, paymentRef: intent.checkout_request_id || "" },
      } as any);
    } catch (e) { fail("stk fulfil", e); }
  }
  if (intent.feature_key === "market_order" && intent.ref_id) {
    try {
      const { fulfillMarketOrderPaymentFn } = await import("./minishop-complete.server");
      await fulfillMarketOrderPaymentFn({
        data: { orderId: intent.ref_id, paymentRef: intent.checkout_request_id || "", method: "mpesa_stk" },
      } as any);
    } catch (e) { fail("stk fulfil", e); }
  }
  if (intent.feature_key === "classified_package" && intent.ref_id) {
    try {
      const { fulfillClassifiedPackageFn } = await import("./classifieds-complete.server");
      await fulfillClassifiedPackageFn({ data: { orderId: intent.ref_id, paymentRef: intent.checkout_request_id || "", method: "mpesa_stk" } } as any);
    } catch (e) { fail("stk fulfil", e); }
  }
  if (intent.feature_key === "classified_featured" && intent.ref_id) {
    try {
      const { fulfillFeaturedListingFn } = await import("./classifieds-complete.server");
      await fulfillFeaturedListingFn({ data: { orderId: intent.ref_id, paymentRef: intent.checkout_request_id || "", method: "mpesa_stk" } } as any);
    } catch (e) { fail("stk fulfil", e); }
  }
const empKeys = ["job_premium","employer_cv_services","employer_career_advice","employer_pro","resume_search"];
  if (empKeys.includes(intent.feature_key) && intent.ref_id) {
    try {
      const { fulfillEmployerPremiumOrderInternal } = await import("./employer-dashboard.server");
      await fulfillEmployerPremiumOrderInternal(
        String(intent.ref_id),
        String(intent.checkout_request_id || ""),
      );
    } catch (e) { fail("employer premium fulfill", e); }
  }
const habitKeys = ["question_results","contest_entry","news_tip_priority","homepage_slot","briefing_premium"];
  if (habitKeys.includes(intent.feature_key) && intent.ref_id) {
    try {
      const { fulfillHabitPaymentFn } = await import("./habit-staff.server");
      await fulfillHabitPaymentFn({
        data: {
          featureKey: intent.feature_key,
          orderId: intent.ref_id,
          paymentRef: intent.checkout_request_id || "",
        },
      } as any);
    } catch (e) {
      fail("habit fulfill", e);
    }
  }
const allRevKeys = ["homepage_takeover","directory_verified","newsletter_sponsor","tender_alerts","author_membership","application_boost","cv_upsell","api_license","data_reports","prediction_contest","live_gifts"];
  if (allRevKeys.includes(intent.feature_key) && intent.ref_id) {
    try {
      const { fulfillAllRevenueFn } = await import("./revenue-all-complete.server");
      await fulfillAllRevenueFn({
        data: {
          featureKey: intent.feature_key,
          orderId: intent.ref_id,
          paymentRef: intent.checkout_request_id || intent.merchant_request_id || "",
        },
      } as any);
    } catch (e) {
      fail("all-revenue fulfill", e);
    }
  }
  if (intent.feature_key === "premium" && intent.ref_id) {
    try {
      const { activatePremiumFromOrder } = await import("./premium");
      await activatePremiumFromOrder({
        orderId: intent.ref_id,
        paymentRef: intent.checkout_request_id || intent.merchant_request_id || "",
        paymentMethod: "mpesa",
      });
    } catch (e) {
      fail("premium fulfill", e);
    }
  }
  const dailyKeys = ["classified_bump","promoted_post","news_alerts","lead_credits","jobseeker_boost","live_pin","daily_quiz"];
  if (dailyKeys.includes(intent.feature_key) && intent.ref_id) {
    try {
      const { fulfillDailyRevenuePaymentFn } = await import("./daily-revenue.server");
      await fulfillDailyRevenuePaymentFn({
        data: {
          featureKey: intent.feature_key,
          orderId: intent.ref_id,
          paymentRef: intent.checkout_request_id || "",
        },
      } as any);
    } catch (e) {
      fail("daily revenue fulfill", e);
    }
  }
  if (intent.feature_key === "polls" && intent.ref_id) {
    try {
      await q(
        `update election_poll_unlocks set status = 'paid', paid_at = now(),
          payment_method = 'mpesa', payment_ref = $2, checkout_request_id = $2
         where id = $1`,
        [intent.ref_id, intent.checkout_request_id || ""],
      );
      // Also match by poll+user if unlock row stores poll_id
      await q(
        `update election_poll_unlocks set status = 'paid', paid_at = now(),
          payment_method = 'mpesa', payment_ref = $2
         where id = $1 or (user_id = $3 and status = 'pending' and amount_cents = $4)`,
        [intent.ref_id, intent.checkout_request_id || "", intent.user_id, intent.amount_cents],
      ).catch(() => null);
    } catch {
      /* */
    }
  }

  const phase2Keys = ["courses","newsletter","tips","premium","events","saved_search_alerts"];
  if (phase2Keys.includes(intent.feature_key) && intent.ref_id) {
    try {
      const { fulfillPhase2PaymentFn } = await import("./phase2-completion.server");
      await fulfillPhase2PaymentFn({
        data: {
          featureKey: intent.feature_key,
          orderId: intent.ref_id,
          paymentRef: intent.checkout_request_id || "",
        },
      } as any);
    } catch (e) {
      fail("phase2 fulfill", e);
    }
  }
  if (intent.feature_key === "courses" && intent.ref_id) {
    try {
      await q(
        `update course_enrollments set access_granted = true, paid_cents = $3,
          payment_method = 'mpesa', payment_ref = $4, status = 'active'
         where course_id = $1 and user_id = $2`,
        [intent.ref_id, intent.user_id, intent.amount_cents, intent.checkout_request_id],
      );
    } catch {
      /* */
    }
  }
  return failures;
}

/**
 * Admin-only manual STK confirm.
 * Legitimate payment confirmation must come from /api/mpesa/stk-callback (Safaricom).
 * Ordinary authenticated users cannot mark payments as paid.
 */
export const confirmStkPaidFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { intentId?: string; checkoutRequestId?: string }) => d)
  .handler(async ({ data, context }) => {
    const actorId = authUserId(context);
    if (!(await isAdminUser(actorId))) {
      throw new Error("Only administrators can manually confirm M-Pesa payments. Use the Safaricom STK callback for automatic confirmation.");
    }
    const intent = data.intentId
      ? await q1(`select * from stk_payment_intents where id = $1`, [data.intentId])
      : await q1(`select * from stk_payment_intents where checkout_request_id = $1`, [
          data.checkoutRequestId,
        ]);
    if (!intent) throw new Error("Payment intent not found");
    // Idempotency: already paid — do not re-fulfill
    if (String(intent.status || "").toLowerCase() === "paid") {
      return { ok: true, alreadyPaid: true, intentId: intent.id };
    }
    await q(
      `update stk_payment_intents set status = 'paid', paid_at = now() where id = $1 and status <> 'paid'`,
      [intent.id],
    );
    const failures = await fulfillStkIntentRecord(intent);
    return { ok: true, failures };
  });
