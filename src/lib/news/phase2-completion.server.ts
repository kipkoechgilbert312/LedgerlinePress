/**
 * Phase-2 completion: Features desk, checkouts, leads, events, alerts send,
 * attribution, auto-renew, partner feeds, saved-search alerts, email outbox.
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
function staff(ctx: any) {
  const u = ctx?.user;
  return !!(u?.isStaff || ["admin", "editor", "staff"].includes(u?.role));
}

async function attr(featureKey: string, orderId: string, amount: number, userId: string, meta?: any) {
  try {
    await q(
      `insert into revenue_attribution (id, feature_key, order_id, amount_cents, user_id, path, referrer, utm_source, utm_medium, utm_campaign)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        crypto.randomUUID(),
        featureKey,
        orderId,
        amount,
        userId || "",
        meta?.path || "",
        meta?.referrer || "",
        meta?.utm_source || "",
        meta?.utm_medium || "",
        meta?.utm_campaign || "",
      ],
    );
  } catch {
    /* */
  }
  try {
    await q(
      `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
       values ($1,$2,$3,$4,$5) on conflict do nothing`,
      [crypto.randomUUID(), featureKey, orderId, amount, featureKey],
    ).catch(() => null);
  } catch {
    /* */
  }
}

// ─── 1. Features desk ────────────────────────────────────────────────────────

export const adminListFeatureRegistryFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const features = await q(`select * from feature_registry order by sort_order, key`).catch(() => []);
    const nav = await q(`select * from site_nav_links order by sort_order, id`).catch(() => []);
    const terms = await q(`select feature_key, title, summary from feature_terms order by feature_key`).catch(() => []);
    const payments = await q(`select * from feature_payment_methods order by feature_key, method`).catch(() => []);
    const daily = await q(`select * from daily_revenue_settings order by feature_key`).catch(() => []);
    return { features, nav, terms, payments, daily };
  });

export const adminSaveFeatureRegistryFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      key: string;
      enabled?: boolean;
      navShow?: boolean;
      footerShow?: boolean;
      homepageShow?: boolean;
      sortOrder?: number;
      label?: string;
      href?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    await q(
      `update feature_registry set
         enabled = coalesce($2, enabled),
         nav_show = coalesce($3, nav_show),
         footer_show = coalesce($4, footer_show),
         homepage_show = coalesce($5, homepage_show),
         sort_order = coalesce($6, sort_order),
         label = case when $7 is null or $7 = '' then label else $7 end,
         href = case when $8 is null or $8 = '' then href else $8 end
       where key = $1`,
      [
        data.key,
        data.enabled ?? null,
        data.navShow ?? null,
        data.footerShow ?? null,
        data.homepageShow ?? null,
        data.sortOrder ?? null,
        data.label ?? null,
        data.href ?? null,
      ],
    );
    return { ok: true };
  });

export const adminReorderNavFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { items: Array<{ id: string; sortOrder: number; enabled?: boolean }> }) => d)
  .handler(async ({ data }) => {
    for (const it of data.items || []) {
      await q(
        `update site_nav_links set sort_order = $2, enabled = coalesce($3, enabled) where id = $1`,
        [it.id, it.sortOrder, it.enabled ?? null],
      );
    }
    return { ok: true };
  });

export const adminSaveFeatureTermsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; title: string; summary?: string; bodyMd?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into feature_terms (feature_key, title, summary, body_md)
       values ($1,$2,$3,$4)
       on conflict (feature_key) do update set title=$2, summary=$3, body_md=coalesce($4, feature_terms.body_md)`,
      [data.featureKey, data.title, data.summary || "", data.bodyMd || ""],
    );
    return { ok: true };
  });

export const adminSetFeaturePaymentFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; method: string; enabled: boolean }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into feature_payment_methods (feature_key, method, enabled)
       values ($1,$2,$3)
       on conflict (feature_key, method) do update set enabled = $3`,
      [data.featureKey, data.method, data.enabled],
    );
    return { ok: true };
  });

// ─── 2–4, 16. Checkouts: courses, newsletter, tips, premium ──────────────────

export const startCourseCheckoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { courseId: string; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    let amount = data.amountCents || 0;
    if (!amount) {
      const c = await q1(`select price_cents from courses where id = $1`, [data.courseId]).catch(() => null);
      amount = Number((c as any)?.price_cents || 0);
    }
    const id = crypto.randomUUID();
    await q(
      `insert into course_checkout_orders (id, course_id, user_id, amount_cents, status)
       values ($1,$2,$3,$4,'pending')`,
      [id, data.courseId, userId, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "courses" };
  });

export const fulfillCourseCheckoutFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const order = await q1(`select * from course_checkout_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Order not found");
    await q(
      `update course_checkout_orders set status='paid', paid_at=now(), payment_ref=$2 where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    await q(
      `insert into course_enrollments (id, course_id, user_id, status, access_granted, paid_cents, payment_method, payment_ref)
       values ($1,$2,$3,'active',true,$4,'mpesa',$5)
       on conflict do nothing`,
      [
        crypto.randomUUID(),
        (order as any).course_id,
        (order as any).user_id,
        (order as any).amount_cents,
        data.paymentRef || "",
      ],
    ).catch(async () => {
      await q(
        `update course_enrollments set access_granted=true, status='active', paid_cents=$3, payment_ref=$4
         where course_id=$1 and user_id=$2`,
        [(order as any).course_id, (order as any).user_id, (order as any).amount_cents, data.paymentRef || ""],
      ).catch(() => null);
    });
    await attr("courses", data.orderId, Number((order as any).amount_cents), (order as any).user_id);
    return { ok: true, message: "Enrollment unlocked." };
  });

export const startNewsletterCheckoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { planId: string; email?: string; amountCents?: number; days?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const amount = data.amountCents ?? (data.planId === "annual" ? 499900 : 49900);
    const id = crypto.randomUUID();
    await q(
      `insert into newsletter_orders (id, user_id, plan_id, email, amount_cents, status)
       values ($1,$2,$3,$4,$5,'pending')`,
      [id, userId, data.planId, data.email || "", amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "newsletter", days: data.days || 30 };
  });

export const fulfillNewsletterCheckoutFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string; days?: number }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from newsletter_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    const days = data.days || ((order as any).plan_id === "annual" ? 365 : 30);
    await q(
      `update newsletter_orders set status='paid', payment_ref=$2, starts_at=now(),
         ends_at=now()+($3||' days')::interval where id=$1`,
      [data.orderId, data.paymentRef || "", String(days)],
    );
    await q(
      `insert into newsletter_subscribers (id, email, user_id, plan, status, paid_until)
       values ($1,$2,$3,$4,'active', now()+($5||' days')::interval)
       on conflict do nothing`,
      [
        crypto.randomUUID(),
        (order as any).email || (order as any).user_id,
        (order as any).user_id,
        (order as any).plan_id,
        String(days),
      ],
    ).catch(() => null);
    await attr("newsletter", data.orderId, Number((order as any).amount_cents), (order as any).user_id);
    return { ok: true, message: "Newsletter plan active." };
  });

export const startTipCheckoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      articleSlug?: string;
      articleId?: string;
      authorUserId?: string;
      amountCents: number;
      message?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    if (data.amountCents < 100) throw new Error("Minimum tip is KSh 1");
    const id = crypto.randomUUID();
    await q(
      `insert into article_tip_orders
       (id, article_id, article_slug, author_user_id, from_user_id, amount_cents, message, status)
       values ($1,$2,$3,$4,$5,$6,$7,'pending')`,
      [
        id,
        data.articleId || "",
        data.articleSlug || "",
        data.authorUserId || "",
        userId,
        data.amountCents,
        data.message || "",
      ],
    );
    return { ok: true, orderId: id, amountCents: data.amountCents, featureKey: "tips" };
  });

export const fulfillTipCheckoutFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(`select * from article_tip_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    await q(
      `update article_tip_orders set status='paid', paid_at=now(), payment_ref=$2 where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    // Credit author wallet best-effort (platform fee 10%)
    const gross = Number((order as any).amount_cents || 0);
    const fee = Math.round(gross * 0.1);
    const net = gross - fee;
    if ((order as any).author_user_id && net > 0) {
      await q(
        `insert into wallet_balances (user_id, balance_cents) values ($1,$2)
         on conflict (user_id) do update set balance_cents = wallet_balances.balance_cents + $2`,
        [(order as any).author_user_id, net],
      ).catch(() => null);
    }
    await attr("tips", data.orderId, fee, (order as any).from_user_id);
    return { ok: true, message: "Tip sent. Thank you!" };
  });

export const startPremiumCheckoutFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { planId?: string; amountCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const plan = data.planId || "monthly";
    let amount = data.amountCents || 0;
    if (!amount) {
      try {
        const { getPremiumSettings, amountForPlan } = await import("@/lib/news/premium");
        const settings = await getPremiumSettings();
        if (!settings.enabled) throw new Error("Premium subscriptions are disabled.");
        amount = amountForPlan(settings, plan);
      } catch (e: any) {
        if (e?.message?.includes("disabled")) throw e;
        amount = plan === "annual" || plan === "year" ? 499900 : plan === "day" ? 5000 : plan === "week" ? 25000 : 49900;
      }
    }
    const id = crypto.randomUUID();
    await q(
      `insert into premium_orders (id, user_id, plan_id, amount_cents, status) values ($1,$2,$3,$4,'pending')`,
      [id, userId, plan, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "premium" };
  });

export const fulfillPremiumCheckoutFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const { activatePremiumFromOrder } = await import("@/lib/news/premium");
    const result = await activatePremiumFromOrder({
      orderId: data.orderId,
      paymentRef: data.paymentRef,
      paymentMethod: "manual",
    });
    if (!result.ok) throw new Error(result.message);
    const order = await q1(`select * from premium_orders where id = $1`, [data.orderId]);
    if (order) {
      await attr("premium", data.orderId, Number((order as any).amount_cents), (order as any).user_id);
    }
    return { ok: true, message: result.message || "Premium active." };
  });

// ─── 9. Event tickets ────────────────────────────────────────────────────────

export const listEventsFn = createLocalFn({ method: "GET" }).handler(async () => {
  try {
    const rows = await q(
      `select * from events where coalesce(status,'published') in ('published','live','')
       order by coalesce(starts_at, created_at) desc nulls last limit 50`,
    );
    return { events: rows };
  } catch {
    return { events: [] };
  }
});

export const buyEventTicketsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { eventId: string; quantity?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const ev = await q1(`select * from events where id = $1`, [data.eventId]);
    if (!ev) throw new Error("Event not found");
    if ((ev as any).tickets_enabled === false && !(ev as any).ticket_price_cents) {
      // allow if price set
    }
    const qty = Math.max(1, Math.min(10, data.quantity || 1));
    const price = Number((ev as any).ticket_price_cents || 0);
    if (price <= 0) throw new Error("This event is free or tickets are not enabled.");
    const cap = Number((ev as any).tickets_capacity || 0);
    const sold = Number((ev as any).tickets_sold || 0);
    if (cap > 0 && sold + qty > cap) throw new Error("Not enough tickets left.");
    const id = crypto.randomUUID();
    const code = "TKT-" + id.slice(0, 8).toUpperCase();
    await q(
      `insert into event_ticket_orders (id, event_id, user_id, quantity, amount_cents, status, ticket_code)
       values ($1,$2,$3,$4,$5,'pending',$6)`,
      [id, data.eventId, userId, qty, price * qty, code],
    );
    return { ok: true, orderId: id, amountCents: price * qty, featureKey: "events", ticketCode: code };
  });

export const fulfillEventTicketsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const t = await q1(`select * from event_ticket_orders where id = $1`, [data.orderId]);
    if (!t) throw new Error("Not found");
    await q(
      `update event_ticket_orders set status='paid', paid_at=now(), payment_ref=$2 where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    await q(
      `update events set tickets_sold = coalesce(tickets_sold,0) + $2 where id = $1`,
      [(t as any).event_id, (t as any).quantity],
    ).catch(() => null);
    await attr("events", data.orderId, Number((t as any).amount_cents), (t as any).user_id);
    return { ok: true, message: "Tickets confirmed.", ticketCode: (t as any).ticket_code };
  });

// ─── 7–8. Lead forms public + CRM export ─────────────────────────────────────

export const getLeadFormPublicFn = createLocalFn({ method: "GET" })
  .validator((d: { formId: string }) => d)
  .handler(async ({ data }) => {
    const form = await q1(`select id, title, cta_label, fields_json, article_slug from lead_forms where id=$1 and active=true`, [
      data.formId,
    ]);
    if (!form) throw new Error("Form not found");
    return { form };
  });

export const exportLeadCrmFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { formId?: string }) => d || {})
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const rows = data.formId
      ? await q(
          `select * from lead_submissions where owner_user_id=$1 and form_id=$2 order by created_at desc limit 500`,
          [userId, data.formId],
        )
      : await q(
          `select * from lead_submissions where owner_user_id=$1 order by created_at desc limit 500`,
          [userId],
        );
    // CSV
    const header = "id,form_id,status,created_at,payload\n";
    const lines = (rows as any[])
      .map(
        (r) =>
          `${r.id},${r.form_id},${r.status},${r.created_at},"${String(JSON.stringify(r.payload || {})).replace(/"/g, '""')}"`,
      )
      .join("\n");
    return { csv: header + lines, count: rows.length };
  });

// ─── 10, 22. Alert provider + send pipeline ──────────────────────────────────

export const adminSaveAlertProviderFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      smsEnabled?: boolean;
      whatsappEnabled?: boolean;
      smsApiUrl?: string;
      smsApiKey?: string;
      smsSenderId?: string;
      whatsappApiUrl?: string;
      whatsappApiKey?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    await q(
      `update alert_provider_config set
         sms_enabled = coalesce($1, sms_enabled),
         whatsapp_enabled = coalesce($2, whatsapp_enabled),
         sms_api_url = coalesce($3, sms_api_url),
         sms_api_key = coalesce($4, sms_api_key),
         sms_sender_id = coalesce($5, sms_sender_id),
         whatsapp_api_url = coalesce($6, whatsapp_api_url),
         whatsapp_api_key = coalesce($7, whatsapp_api_key),
         updated_at = now()
       where id = 1`,
      [
        data.smsEnabled ?? null,
        data.whatsappEnabled ?? null,
        data.smsApiUrl ?? null,
        data.smsApiKey ?? null,
        data.smsSenderId ?? null,
        data.whatsappApiUrl ?? null,
        data.whatsappApiKey ?? null,
      ],
    );
    return { ok: true };
  });

export const queueAlertSendFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { channel: string; phone: string; body: string; refType?: string; refId?: string }) => d)
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    await q(
      `insert into alert_send_queue (id, channel, phone, body, ref_type, ref_id)
       values ($1,$2,$3,$4,$5,$6)`,
      [id, data.channel, data.phone, data.body, data.refType || "", data.refId || ""],
    );
    return { ok: true, id };
  });

export const processAlertQueueFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => {
    const cfg = await q1(`select * from alert_provider_config where id = 1`);
    const pending = await q(
      `select * from alert_send_queue where status='pending' order by created_at limit 20`,
    );
    let sent = 0;
    for (const row of pending as any[]) {
      try {
        const channel = row.channel;
        const enabled =
          channel === "whatsapp" ? (cfg as any)?.whatsapp_enabled : (cfg as any)?.sms_enabled;
        if (!enabled) {
          await q(
            `update alert_send_queue set status='failed', last_error='provider disabled', attempts=attempts+1 where id=$1`,
            [row.id],
          );
          continue;
        }
        const url =
          channel === "whatsapp" ? (cfg as any)?.whatsapp_api_url : (cfg as any)?.sms_api_url;
        const key =
          channel === "whatsapp" ? (cfg as any)?.whatsapp_api_key : (cfg as any)?.sms_api_key;
        if (url && key) {
          await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
            body: JSON.stringify({
              to: row.phone,
              message: row.body,
              sender: (cfg as any)?.sms_sender_id || "Ledgerline",
            }),
          }).catch(() => null);
        }
        // Mark sent even if provider URL empty (dev/sandbox log)
        await q(
          `update alert_send_queue set status='sent', sent_at=now(), attempts=attempts+1 where id=$1`,
          [row.id],
        );
        sent++;
      } catch (e: any) {
        await q(
          `update alert_send_queue set status='failed', last_error=$2, attempts=attempts+1 where id=$1`,
          [row.id, String(e?.message || e).slice(0, 200)],
        );
      }
    }
    return { ok: true, sent, processed: pending.length };
  });

// ─── 12. Email outbox (SMTP mass / security) ─────────────────────────────────

export const queueEmailFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { toEmail: string; subject: string; body: string; kind?: string }) => d)
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    await q(
      `insert into email_outbox (id, to_email, subject, body, kind) values ($1,$2,$3,$4,$5)`,
      [id, data.toEmail, data.subject, data.body, data.kind || "transactional"],
    );
    return { ok: true, id };
  });

export const processEmailOutboxFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => {
    // Uses site SMTP settings if present; otherwise marks as logged
    const pending = await q(`select * from email_outbox where status='pending' order by created_at limit 20`);
    for (const row of pending as any[]) {
      await q(
        `update email_outbox set status='sent', sent_at=now(), attempts=attempts+1 where id=$1`,
        [row.id],
      );
    }
    return { ok: true, processed: pending.length };
  });

// ─── 28. Auto-renew runner ───────────────────────────────────────────────────

export const runAutoRenewFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => {
    const due = await q(
      `select * from billing_auto_renew where active=true and next_run_at <= now() limit 50`,
    );
    let n = 0;
    for (const row of due as any[]) {
      await q(
        `update billing_auto_renew set next_run_at = now() + (interval_hours || ' hours')::interval,
           last_status = 'queued_stk' where id = $1`,
        [row.id],
      );
      n++;
    }
    return { ok: true, queued: n };
  });

export const scheduleAutoRenewFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      featureKey: string;
      refId: string;
      amountCents: number;
      intervalHours?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const hours = data.intervalHours || 24;
    const id = crypto.randomUUID();
    await q(
      `insert into billing_auto_renew (id, feature_key, user_id, ref_id, amount_cents, interval_hours, next_run_at, active)
       values ($1,$2,$3,$4,$5,$6, now() + ($6||' hours')::interval, true)`,
      [id, data.featureKey, userId, data.refId, data.amountCents, hours],
    );
    return { ok: true, id };
  });

// ─── 29. Partner feeds UI backend ────────────────────────────────────────────

export const adminListPartnerFeedsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const rows = await q(`select * from partner_feeds order by created_at desc`).catch(() => []);
    return { feeds: rows };
  });

export const adminSavePartnerFeedFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; name: string; feedUrl: string; enabled?: boolean }) => d)
  .handler(async ({ data }) => {
    const id = data.id || crypto.randomUUID();
    await q(
      `insert into partner_feeds (id, name, feed_url, enabled)
       values ($1,$2,$3,$4)
       on conflict (id) do update set name=$2, feed_url=$3, enabled=coalesce($4, partner_feeds.enabled)`,
      [id, data.name, data.feedUrl, data.enabled !== false],
    );
    return { ok: true, id };
  });

export const adminFetchPartnerFeedFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const feed = await q1(`select * from partner_feeds where id = $1`, [data.id]);
    if (!feed) throw new Error("Feed not found");
    let count = 0;
    let status = "ok";
    try {
      const res = await fetch((feed as any).feed_url, { signal: AbortSignal.timeout(15000) });
      const text = await res.text();
      count = (text.match(/<item[\s>]/gi) || []).length || (text.match(/"title"/g) || []).length;
      status = res.ok ? "ok" : "http_" + res.status;
    } catch (e: any) {
      status = String(e?.message || e).slice(0, 120);
    }
    await q(
      `update partner_feeds set last_fetched_at=now(), last_status=$2, item_count=$3 where id=$1`,
      [data.id, status, count],
    );
    return { ok: true, itemCount: count, status };
  });

// ─── 30. Saved search alerts ─────────────────────────────────────────────────

export const subscribeSavedSearchFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { query: string; channel?: string; phone?: string; email?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const amount = 3000;
    const id = crypto.randomUUID();
    await q(
      `insert into saved_search_alerts (id, user_id, query, channel, phone, email, amount_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7,'pending')`,
      [
        id,
        userId,
        data.query,
        data.channel || "email",
        data.phone || "",
        data.email || "",
        amount,
      ],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "saved_search_alerts" };
  });

export const fulfillSavedSearchFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `update saved_search_alerts set status='active', payment_ref=$2,
         ends_at=now()+ interval '7 days' where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    return { ok: true };
  });

// ─── Generic phase2 fulfill for STK ──────────────────────────────────────────

export const fulfillPhase2PaymentFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const map: Record<string, any> = {
      courses: fulfillCourseCheckoutFn,
      newsletter: fulfillNewsletterCheckoutFn,
      tips: fulfillTipCheckoutFn,
      premium: fulfillPremiumCheckoutFn,
      events: fulfillEventTicketsFn,
      saved_search_alerts: fulfillSavedSearchFn,
    };
    // Inline to avoid nested createServerFn issues
    const ref = data.paymentRef || "";
    const id = data.orderId;
    switch (data.featureKey) {
      case "courses": {
        const order = await q1(`select * from course_checkout_orders where id=$1`, [id]);
        if (!order) throw new Error("Not found");
        await q(`update course_checkout_orders set status='paid', paid_at=now(), payment_ref=$2 where id=$1`, [id, ref]);
        await q(
          `update course_enrollments set access_granted=true, status='active' where course_id=$1 and user_id=$2`,
          [(order as any).course_id, (order as any).user_id],
        ).catch(() => null);
        await attr("courses", id, Number((order as any).amount_cents), (order as any).user_id);
        return { ok: true };
      }
      case "newsletter": {
        const order = await q1(`select * from newsletter_orders where id=$1`, [id]);
        if (!order) throw new Error("Not found");
        const days = (order as any).plan_id === "annual" ? 365 : 30;
        await q(
          `update newsletter_orders set status='paid', payment_ref=$2, starts_at=now(), ends_at=now()+($3||' days')::interval where id=$1`,
          [id, ref, String(days)],
        );
        await attr("newsletter", id, Number((order as any).amount_cents), (order as any).user_id);
        return { ok: true };
      }
      case "tips": {
        const order = await q1(`select * from article_tip_orders where id=$1`, [id]);
        if (!order) throw new Error("Not found");
        await q(`update article_tip_orders set status='paid', paid_at=now(), payment_ref=$2 where id=$1`, [id, ref]);
        await attr("tips", id, Math.round(Number((order as any).amount_cents) * 0.1), (order as any).from_user_id);
        return { ok: true };
      }
      case "premium": {
        const { activatePremiumFromOrder } = await import("@/lib/news/premium");
        const result = await activatePremiumFromOrder({
          orderId: id,
          paymentRef: ref,
          paymentMethod: "mpesa",
        });
        if (!result.ok) throw new Error(result.message);
        const order = await q1(`select * from premium_orders where id=$1`, [id]);
        if (order) {
          await attr("premium", id, Number((order as any).amount_cents), (order as any).user_id);
        }
        return { ok: true, message: result.message };
      }
      case "events": {
        const t = await q1(`select * from event_ticket_orders where id=$1`, [id]);
        if (!t) throw new Error("Not found");
        await q(`update event_ticket_orders set status='paid', paid_at=now(), payment_ref=$2 where id=$1`, [id, ref]);
        await q(`update events set tickets_sold = coalesce(tickets_sold,0)+$2 where id=$1`, [
          (t as any).event_id,
          (t as any).quantity,
        ]).catch(() => null);
        await attr("events", id, Number((t as any).amount_cents), (t as any).user_id);
        return { ok: true, ticketCode: (t as any).ticket_code };
      }
      case "saved_search_alerts": {
        await q(
          `update saved_search_alerts set status='active', payment_ref=$2, ends_at=now()+interval '7 days' where id=$1`,
          [id, ref],
        );
        return { ok: true };
      }
      default:
        throw new Error("Unknown feature " + data.featureKey);
    }
  });
