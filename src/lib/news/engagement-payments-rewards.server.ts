/**
 * Sitewide ads policy, presence, exit-intent / keep-reading,
 * return-visitor goodies, activity rewards, referral hooks,
 * payment method rotation (Bybit, Cashia, …), bulk verify-and-approve,
 * payout detail validation, admin migration listing.
 */
import { createServerFn } from "@tanstack/react-start";
import { createLocalFn } from "@/lib/local-fn.server";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
function uid(ctx: any) {
  return ctx?.user?.id || ctx?.session?.userId || null;
}
function isAdmin(ctx: any) {
  const r = ctx?.user?.role;
  return r === "admin" || r === "super_admin" || ctx?.user?.isStaff;
}

async function staffCanApprovePayments(ctx: any) {
  if (isAdmin(ctx)) return true;
  const userId = uid(ctx);
  if (!userId) return false;
  const p = await q1(
    `select 1 from staff_user_permissions where user_id = $1 and permission_key = 'approve_payments'`,
    [userId],
  ).catch(() => null);
  return !!p;
}

// ─── Ads policy ──────────────────────────────────────────────────────────────

export const getAdPolicyFn = createServerFn({ method: "GET" }).handler(async () => {
  const row = await q1(`select * from site_ad_policy where id = 1`).catch(() => null);
  return (
    row || {
      ads_enabled: true,
      ads_on_homepage: true,
      ads_on_articles: true,
      ads_between_paragraphs: 3,
      respect_premium_no_ads: true,
    }
  );
});

export const adminSaveAdPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) => {
    if (!(await staffCanApprovePayments(context)) && !isAdmin(context)) {
      // homepage editors may also manage ads
      const userId = uid(context);
      const ok = userId
        ? await q1(
            `select 1 from staff_user_permissions where user_id=$1 and permission_key in ('manage_ads','manage_homepage_widgets')`,
            [userId],
          )
        : null;
      if (!ok && !isAdmin(context)) throw new Error("Not allowed");
    }
    await q(
      `insert into site_ad_policy (id, ads_enabled, ads_on_homepage, ads_on_articles, ads_on_jobs, ads_on_static,
        ads_between_paragraphs, ads_sidebar, ads_sticky_mobile, ads_after_related, respect_premium_no_ads, updated_at)
       values (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now())
       on conflict (id) do update set
         ads_enabled=$1, ads_on_homepage=$2, ads_on_articles=$3, ads_on_jobs=$4, ads_on_static=$5,
         ads_between_paragraphs=$6, ads_sidebar=$7, ads_sticky_mobile=$8, ads_after_related=$9,
         respect_premium_no_ads=$10, updated_at=now()`,
      [
        data.adsEnabled !== false,
        data.adsOnHomepage !== false,
        data.adsOnArticles !== false,
        data.adsOnJobs !== false,
        data.adsOnStatic !== false,
        Number(data.adsBetweenParagraphs ?? 3),
        data.adsSidebar !== false,
        data.adsStickyMobile !== false,
        data.adsAfterRelated !== false,
        data.respectPremiumNoAds !== false,
      ],
    );
    return { ok: true };
  });

// ─── Presence ────────────────────────────────────────────────────────────────

export const heartbeatPresenceFn = createLocalFn({ method: "POST" })
  .validator((d: { sessionId: string; path?: string; userId?: string }) => d)
  .handler(async ({ data }) => {
    const sid = (data.sessionId || "").slice(0, 80);
    if (!sid) return { ok: false };
    await q(
      `insert into presence_heartbeats (session_id, user_id, path, last_seen)
       values ($1,$2,$3,now())
       on conflict (session_id) do update set user_id=$2, path=$3, last_seen=now()`,
      [sid, data.userId || "", (data.path || "").slice(0, 300)],
    ).catch(() => null);
    // prune old
    await q(`delete from presence_heartbeats where last_seen < now() - interval '15 minutes'`).catch(
      () => null,
    );
    return { ok: true };
  });

export const liveVisitorCountFn = createLocalFn({ method: "GET" }).handler(async () => {
  const row = await q1(
    `select count(*)::int as n from presence_heartbeats where last_seen > now() - interval '3 minutes'`,
  ).catch(() => ({ n: 0 }));
  return { count: Number((row as any)?.n || 0) };
});

// ─── Keep-reading / exit offers ──────────────────────────────────────────────

export const getEngagementOfferFn = createLocalFn({ method: "POST" })
  .validator((d: { trigger: string; category?: string; articleId?: string; path?: string }) => d)
  .handler(async ({ data }) => {
    const offer = await q1(
      `select * from engagement_offers where enabled = true and trigger = $1 order by priority limit 1`,
      [data.trigger],
    ).catch(() => null);
    // Contextual related
    const related = await q(
      `select a.id, a.title, a.slug, a.category, a.dek
       from articles a
       where a.status = 'approved'
         and ($1 = '' or a.category = $1 or a.category in (
           select target_category from related_content_rules
           where enabled and source_category = $1 and target_type = 'article'
         ))
         and ($2 = '' or a.id <> $2)
       order by a.published_at desc nulls last
       limit 6`,
      [data.category || "", data.articleId || ""],
    ).catch(() => []);

    const jobs = await q(
      `select id, title, slug from job_listings
       where status in ('open','published','approved') and created_at > now() - interval '7 days'
       order by created_at desc limit 3`,
    ).catch(() => []);

    return { offer, related, jobs };
  });

// ─── Return visitor goodies ──────────────────────────────────────────────────

export const claimReturnVisitFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { sessionId?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const rule = await q1(
      `select * from activity_reward_rules where activity_key = 'return_visit' and enabled = true`,
    );
    if (!rule || Number((rule as any).reward_cents) <= 0) {
      return { ok: true, rewarded: false, message: "No return reward configured" };
    }
    // gap: last reward > 4 hours ago
    const recent = await q1(
      `select 1 from activity_reward_log
       where user_id = $1 and activity_key = 'return_visit'
         and created_at > now() - interval '4 hours' limit 1`,
      [userId],
    );
    if (recent) return { ok: true, rewarded: false, message: "Already rewarded recently" };

    const amount = Number((rule as any).reward_cents);
    const ref = `return:${new Date().toISOString().slice(0, 13)}`;
    try {
      await q(
        `insert into activity_reward_log (id, user_id, activity_key, amount_cents, ref_key)
         values ($1,$2,'return_visit',$3,$4)`,
        [crypto.randomUUID(), userId, amount, ref],
      );
      await q(
        `insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
         values ($1,$2,$3,'activity',$4,'available',$5) on conflict do nothing`,
        [crypto.randomUUID(), userId, amount, ref, "Return visit reward"],
      ).catch(() => null);
      await q(
        `insert into return_visit_rewards (id, user_id, session_id, reward_type, amount, label)
         values ($1,$2,$3,'earn_cents',$4,'Welcome back')`,
        [crypto.randomUUID(), userId, data.sessionId || "", amount],
      ).catch(() => null);
      return { ok: true, rewarded: true, amountCents: amount };
    } catch {
      return { ok: true, rewarded: false, message: "Already claimed" };
    }
  });

// ─── Activity rewards ────────────────────────────────────────────────────────

export const listActivityRewardRulesFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(`select * from activity_reward_rules order by activity_key`).catch(() => []);
});

export const adminSaveActivityRuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      activityKey: string;
      enabled?: boolean;
      rewardCents?: number;
      dailyCap?: number;
      label?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(
      `insert into activity_reward_rules (activity_key, label, enabled, reward_cents, daily_cap)
       values ($1, coalesce($2,$1), coalesce($3,true), coalesce($4,0), coalesce($5,10))
       on conflict (activity_key) do update set
         enabled = coalesce($3, activity_reward_rules.enabled),
         reward_cents = coalesce($4, activity_reward_rules.reward_cents),
         daily_cap = coalesce($5, activity_reward_rules.daily_cap),
         label = coalesce($2, activity_reward_rules.label)`,
      [
        data.activityKey,
        data.label || null,
        data.enabled ?? null,
        data.rewardCents ?? null,
        data.dailyCap ?? null,
      ],
    );
    return { ok: true };
  });

export const creditActivityFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { activityKey: string; refKey?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const rule = await q1(
      `select * from activity_reward_rules where activity_key = $1 and enabled = true`,
      [data.activityKey],
    );
    if (!rule) return { ok: true, credited: false };
    const amount = Number((rule as any).reward_cents) || 0;
    if (amount <= 0) return { ok: true, credited: false };

    const dayCount = await q1(
      `select count(*)::int as n from activity_reward_log
       where user_id = $1 and activity_key = $2 and created_at::date = current_date`,
      [userId, data.activityKey],
    );
    if (Number((dayCount as any)?.n || 0) >= Number((rule as any).daily_cap || 10)) {
      return { ok: true, credited: false, message: "Daily cap reached" };
    }

    const ref = (data.refKey || `${data.activityKey}:${Date.now()}`).slice(0, 120);
    try {
      await q(
        `insert into activity_reward_log (id, user_id, activity_key, amount_cents, ref_key)
         values ($1,$2,$3,$4,$5)`,
        [crypto.randomUUID(), userId, data.activityKey, amount, ref],
      );
      // Only kinds the earnings table accepts are written; others are logged above.
      const earnKind: Record<string, string> = {
        article_read: "reader_read",
        like: "reader_like",
        share: "reader_share",
        comment: "comment",
      };
      const kind = earnKind[data.activityKey];
      if (kind) {
        await q(
          `insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
           values ($1,$2,$3,$4,$5,'available',$6) on conflict do nothing`,
          [crypto.randomUUID(), userId, amount, kind, ref, (rule as any).label || data.activityKey],
        ).catch(() => null);
      }
      return { ok: true, credited: true, amountCents: amount };
    } catch {
      return { ok: true, credited: false, message: "Duplicate" };
    }
  });

// ─── Payment methods + rotation ───────────────────────────────────────────────

export const listPaymentMethodsPublicFn = createServerFn({ method: "GET" }).handler(async () => {
  // Reset daily volume if needed + mark full
  await q(
    `update payment_method_catalog set
       daily_volume_cents = case when volume_reset_date is distinct from current_date then 0 else daily_volume_cents end,
       volume_reset_date = current_date,
       is_full = case
         when daily_limit_cents > 0 and daily_volume_cents >= daily_limit_cents then true
         else false end`,
  ).catch(() => null);

  const rows = await q(
    `select code, label, kind, enabled, sort_order, is_full, auto_rotate, instructions, daily_limit_cents, daily_volume_cents
     from payment_method_catalog where enabled = true order by sort_order`,
  ).catch(() => []);

  // Prefer methods that are not full
  const available = (rows as any[]).filter((r) => !r.is_full);
  const primary = available[0] || (rows as any[])[0] || null;
  return { methods: rows, primary, available };
});

export const adminSavePaymentMethodFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      code: string;
      enabled?: boolean;
      dailyLimitCents?: number;
      autoRotate?: boolean;
      instructions?: string;
      config?: any;
      sortOrder?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(
      `insert into payment_method_catalog (code, label, enabled, daily_limit_cents, auto_rotate, instructions, config, sort_order, updated_at)
       values ($1,$1,coalesce($2,false),coalesce($3,0),coalesce($4,true),coalesce($5,''),coalesce($6::jsonb,'{}'),coalesce($7,100),now())
       on conflict (code) do update set
         enabled = coalesce($2, payment_method_catalog.enabled),
         daily_limit_cents = coalesce($3, payment_method_catalog.daily_limit_cents),
         auto_rotate = coalesce($4, payment_method_catalog.auto_rotate),
         instructions = coalesce($5, payment_method_catalog.instructions),
         config = coalesce($6::jsonb, payment_method_catalog.config),
         sort_order = coalesce($7, payment_method_catalog.sort_order),
         updated_at = now()`,
      [
        data.code,
        data.enabled ?? null,
        data.dailyLimitCents ?? null,
        data.autoRotate ?? null,
        data.instructions ?? null,
        data.config ? JSON.stringify(data.config) : null,
        data.sortOrder ?? null,
      ],
    );
    return { ok: true };
  });

/** Record a detected payment with a unique external reference (webhook or matched bank/PayPal/crypto id). */
export const recordDetectedPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      methodCode: string;
      externalRef: string;
      amountCents: number;
      orderId?: string;
      featureKey?: string;
      userId?: string;
      raw?: any;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!(await staffCanApprovePayments(context))) throw new Error("Not allowed");
    const ref = data.externalRef.trim();
    if (!ref || ref.length < 4) throw new Error("External reference required");
    const id = crypto.randomUUID();
    try {
      await q(
        `insert into payment_verifications
         (id, method_code, external_ref, amount_cents, status, order_id, feature_key, user_id, raw)
         values ($1,$2,$3,$4,'detected',$5,$6,$7,$8::jsonb)`,
        [
          id,
          data.methodCode,
          ref,
          data.amountCents,
          data.orderId || "",
          data.featureKey || "",
          data.userId || "",
          JSON.stringify(data.raw || {}),
        ],
      );
    } catch {
      throw new Error("Duplicate or invalid reference — already recorded");
    }
    // bump method volume
    await q(
      `update payment_method_catalog set
         daily_volume_cents = daily_volume_cents + $2,
         is_full = case when daily_limit_cents > 0 and daily_volume_cents + $2 >= daily_limit_cents then true else is_full end
       where code = $1`,
      [data.methodCode, data.amountCents],
    ).catch(() => null);
    return { ok: true, id, status: "detected" };
  });

/**
 * Bulk-approve only payments that are DETECTED (have external_ref evidence),
 * not guesses. Optionally auto-fulfill linked orders.
 */
export const bulkApproveDetectedPaymentsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { methodCode?: string; autoFulfill?: boolean; note?: string; limit?: number }) => d)
  .handler(async ({ data, context }) => {
    if (!(await staffCanApprovePayments(context))) throw new Error("Not allowed");
    const adminId = uid(context) || "";
    const limit = Math.min(500, data.limit || 200);
    const rows = await q(
      `select * from payment_verifications
       where status = 'detected'
         and ($1 = '' or method_code = $1)
       order by created_at asc
       limit $2`,
      [data.methodCode || "", limit],
    );

    let approved = 0;
    let skipped = 0;
    for (const row of rows as any[]) {
      const ref = String(row.external_ref || "");
      if (!ref || ref.length < 4) {
        skipped++;
        continue;
      }
      // Mark matched
      await q(
        `update payment_verifications set status = 'matched', matched_at = now() where id = $1`,
        [row.id],
      );

      // Try fulfill known order tables / claims
      if (data.autoFulfill !== false) {
        try {
          if (row.feature_key && row.order_id) {
            try {
              const { fulfillAllRevenueFn } = await import("./revenue-all-complete.server");
              await fulfillAllRevenueFn({
                data: {
                  featureKey: row.feature_key,
                  orderId: row.order_id,
                  paymentRef: ref,
                },
              } as any);
            } catch {
              try {
                const { fulfillHabitPaymentFn } = await import("./habit-staff.server");
                await fulfillHabitPaymentFn({
                  data: {
                    featureKey: row.feature_key,
                    orderId: row.order_id,
                    paymentRef: ref,
                  },
                } as any);
              } catch {
                /* claim path below */
              }
            }
          }
          // payment_claims by transaction code
          await q(
            `update payment_claims set status = 'verified', admin_note = coalesce(admin_note,'') || ' bulk'
             where (transaction_code = $1 or payment_ref = $1) and status in ('pending','submitted')`,
            [ref],
          ).catch(() => null);
          await q(
            `update payment_verifications set status = 'fulfilled', fulfilled_at = now() where id = $1`,
            [row.id],
          );
        } catch {
          skipped++;
          continue;
        }
      }
      approved++;
    }

    const batchId = crypto.randomUUID();
    await q(
      `insert into payment_bulk_batches (id, created_by, filter_method, only_detected, total_count, approved_count, skipped_count, note)
       values ($1,$2,$3,true,$4,$5,$6,$7)`,
      [
        batchId,
        adminId,
        data.methodCode || "",
        rows.length,
        approved,
        skipped,
        data.note || "",
      ],
    ).catch(() => null);

    return {
      ok: true,
      batchId,
      scanned: rows.length,
      approved,
      skipped,
      message: `Approved ${approved} detected payments (skipped ${skipped}). Only rows with real external references were processed.`,
    };
  });

export const listDetectedPaymentsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(await staffCanApprovePayments(context))) throw new Error("Not allowed");
    return q(
      `select * from payment_verifications where status in ('detected','matched') order by created_at desc limit 100`,
    ).catch(() => []);
  });

// ─── Payout details validation ───────────────────────────────────────────────

export const validateAndSavePayoutDetailsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      method: string;
      details: string;
      autoWithdraw?: boolean;
      minAutoWithdrawCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const rule = await q1(`select * from payout_detail_rules where method = $1 and enabled = true`, [
      data.method,
    ]);
    const details = (data.details || "").trim();
    let valid = true;
    let hint = "";
    if (rule) {
      const re = new RegExp(String((rule as any).pattern));
      const min = Number((rule as any).min_length) || 5;
      const max = Number((rule as any).max_length) || 80;
      if (details.length < min || details.length > max || !re.test(details)) {
        valid = false;
        hint = String((rule as any).hint || "Invalid format");
      }
    } else if (details.length < 5) {
      valid = false;
      hint = "Enter valid payout details";
    }

    await q(
      `update profiles set
         payout_method = $2,
         payout_details = $3,
         payout_details_valid = $4,
         payout_details_hint = $5,
         auto_withdraw = coalesce($6, auto_withdraw),
         min_auto_withdraw_cents = coalesce($7, min_auto_withdraw_cents)
       where user_id = $1 or id = $1`,
      [
        userId,
        data.method,
        details,
        valid,
        valid ? "" : hint,
        data.autoWithdraw ?? null,
        data.minAutoWithdrawCents ?? null,
      ],
    ).catch(() => null);

    if (valid) {
      try {
        await creditActivityFn({
          data: { activityKey: "payout_details_valid", refKey: `payout:${data.method}` },
          context,
        } as any);
      } catch {
        /* */
      }
    }

    return {
      ok: true,
      valid,
      hint: valid ? "Details look correct. You can request withdrawals." : hint,
    };
  });

export const requestAutoWithdrawFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d?: { amountCents?: number }) => d || {})
  .handler(async ({ data, context }) => {
    try {
      const { requestWalletWithdrawFn } = await import("./platform-payments.server");
      const amt = data?.amountCents;
      if (amt) return await requestWalletWithdrawFn({ data: { amountCents: Number(amt) }, context } as any);
    } catch (e: any) {
      if (e?.message && /minimum|maximum|disabled|destination|Insufficient/i.test(String(e.message))) throw e;
    }

    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const prof = await q1(
      `select payout_method, payout_details, payout_details_valid, auto_withdraw, min_auto_withdraw_cents
       from profiles where user_id = $1 or id = $1`,
      [userId],
    );
    if (!(prof as any)?.payout_details_valid) {
      throw new Error(
        (prof as any)?.payout_details_hint ||
          "Set valid payout details before withdrawing.",
      );
    }
    // Balance from earnings minus reserved payouts (simplified)
    const bal = await q1(
      `select coalesce(sum(amount_cents),0)::int as n from earnings
       where user_id = $1 and status in ('available','cleared')`,
      [userId],
    ).catch(() => ({ n: 0 }));
    const reserved = await q1(
      `select coalesce(sum(amount_cents),0)::int as n from payouts
       where user_id = $1 and status in ('pending','approved','processing','scheduled')`,
      [userId],
    ).catch(() => ({ n: 0 }));
    const available = Number((bal as any)?.n || 0) - Number((reserved as any)?.n || 0);
    const minW = Number((prof as any)?.min_auto_withdraw_cents || 50000);
    const amount = data.amountCents || available;
    if (amount < minW) throw new Error(`Minimum withdrawal is ${minW / 100} units`);
    if (amount > available) throw new Error("Insufficient available balance");

    const id = crypto.randomUUID();
    await q(
      `insert into payouts (id, user_id, amount_cents, status, method, destination, created_at)
       values ($1,$2,$3,'pending',$4,$5,now())`,
      [
        id,
        userId,
        amount,
        (prof as any).payout_method,
        (prof as any).payout_details,
      ],
    ).catch(async () => {
      await q(
        `insert into payouts (id, user_id, amount_cents, status) values ($1,$2,$3,'pending')`,
        [id, userId, amount],
      );
    });
    return {
      ok: true,
      payoutId: id,
      amountCents: amount,
      message: "Withdrawal requested. Admin or auto-B2C will process when configured.",
    };
  });

// ─── Admin migrations (full runner lives in admin-migrations.server.ts) ──────
export {
  adminListMigrationsFn as adminListMigrationFilesFn,
  adminRunPendingMigrationsFn,
  adminRunOneMigrationFn,
} from "./admin-migrations.server";

/** @deprecated use admin dashboard run — kept for log-only calls */
export const adminLogMigrationRunFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { filename: string; status?: string; detail?: string }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(
      `insert into admin_migration_runs (id, filename, status, detail, run_by)
       values ($1,$2,$3,$4,$5)`,
      [crypto.randomUUID(), data.filename, data.status || "ok", data.detail || "", uid(context) || ""],
    ).catch(() => null);
    return { ok: true };
  });
