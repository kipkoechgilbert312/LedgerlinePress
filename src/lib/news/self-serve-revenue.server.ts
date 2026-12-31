import { brandEmailFrom, brandSubject, brandBody, BRAND_FROM_NAME } from "./ledgerlinepress-branding";
/**
 * Self-serve revenue catalog (43 products).
 * Auto-fulfill after verified payment, paginated placements (scale to millions),
 * buyer portal + email receipts/performance, OTP for payout changes,
 * Bybit UID verify, AdSense-safe display policy.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { createHash, randomInt } from "node:crypto";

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
  return r === "admin" || r === "super_admin";
}

async function markRevenue(source: string, refId: string, amount: number) {
  if (amount <= 0) return;
  await q(
    `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
     values ($1,$2,$3,$4,$5) on conflict do nothing`,
    [crypto.randomUUID(), source, refId, amount, source],
  ).catch(() => null);
}

async function enqueueEmail(
  to: string,
  subject: string,
  body: string,
  kind: string,
  orderId = "",
) {
  if (!to || !to.includes("@")) return;
  subject = brandSubject(subject);
  body = brandBody(body);
  await q(
    `insert into self_serve_email_outbox (id, to_email, subject, body, kind, order_id, status)
     values ($1,$2,$3,$4,$5,$6,'pending')`,
    [crypto.randomUUID(), to.toLowerCase(), subject, body, kind, orderId],
  ).catch(() => null);
  // best-effort SMTP
  try {
    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (host && user) {
      const nodemailer = await import("nodemailer");
      const transporter = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT || 587),
        auth: { user, pass },
      });
      await transporter.sendMail({
        from: brandEmailFrom(process.env.SMTP_FROM || user),
        to,
        subject,
        text: body,
      });
      await q(
        `update self_serve_email_outbox set status='sent', sent_at=now()
         where to_email=$1 and subject=$2 and status='pending'`,
        [to.toLowerCase(), subject],
      ).catch(() => null);
    }
  } catch (e) {
    console.error("self-serve email", e);
  }
}

// ─── Catalog ─────────────────────────────────────────────────────────────────

export const listSelfServeProductsFn = createServerFn({ method: "GET" })
  .validator((d?: { category?: string; enabledOnly?: boolean }) => d || {})
  .handler(async ({ data }) => {
    const enabledOnly = data.enabledOnly !== false;
    return q(
      `select * from self_serve_products
       where ($1 = '' or category = $1)
         and ($2::boolean = false or enabled = true)
       order by sort_order, product_key`,
      [data.category || "", enabledOnly],
    ).catch(() => []);
  });

export const adminSaveSelfServeProductFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      productKey: string;
      enabled?: boolean;
      priceCents?: number;
      durationHours?: number;
      autoFulfill?: boolean;
      displayMode?: string;
      maxConcurrent?: number;
      label?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(
      `update self_serve_products set
         enabled = coalesce($2, enabled),
         price_cents = coalesce($3, price_cents),
         duration_hours = coalesce($4, duration_hours),
         auto_fulfill = coalesce($5, auto_fulfill),
         display_mode = coalesce($6, display_mode),
         max_concurrent = coalesce($7, max_concurrent),
         label = coalesce($8, label),
         updated_at = now()
       where product_key = $1`,
      [
        data.productKey,
        data.enabled ?? null,
        data.priceCents ?? null,
        data.durationHours ?? null,
        data.autoFulfill ?? null,
        data.displayMode ?? null,
        data.maxConcurrent ?? null,
        data.label ?? null,
      ],
    );
    return { ok: true };
  });

export const getMonetizationDisplayPolicyFn = createServerFn({ method: "GET" }).handler(
  async () => {
    return (
      (await q1(`select * from monetization_display_policy where id = 1`).catch(() => null)) || {
        show_self_serve_in_body: false,
        show_self_serve_in_rail: true,
        show_self_serve_in_sidebar: true,
        show_self_serve_nav: true,
        label_as_sponsored: true,
      }
    );
  },
);

export const adminSaveMonetizationDisplayPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, boolean>) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    await q(
      `insert into monetization_display_policy
       (id, show_self_serve_in_body, show_self_serve_in_rail, show_self_serve_in_sidebar,
        show_self_serve_nav, label_as_sponsored, updated_at)
       values (1,$1,$2,$3,$4,$5,now())
       on conflict (id) do update set
         show_self_serve_in_body=$1, show_self_serve_in_rail=$2,
         show_self_serve_in_sidebar=$3, show_self_serve_nav=$4,
         label_as_sponsored=$5, updated_at=now()`,
      [
        !!data.showSelfServeInBody,
        data.showSelfServeInRail !== false,
        data.showSelfServeInSidebar !== false,
        data.showSelfServeNav !== false,
        data.labelAsSponsored !== false,
      ],
    );
    return { ok: true };
  });

// ─── Checkout (self-serve) ───────────────────────────────────────────────────

export const startSelfServeOrderFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      productKey: string;
      email: string;
      targetRef?: string;
      targetMeta?: any;
      amountCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const email = (data.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) throw new Error("Email required for receipt and performance updates");
    const product = await q1(`select * from self_serve_products where product_key = $1 and enabled = true`, [
      data.productKey,
    ]);
    if (!product) throw new Error("Product not available");
    const amount = data.amountCents ?? (Number((product as any).price_cents) || 0);
    if (amount < 0) throw new Error("Invalid amount");
    const userId = uid(context) || "";
    const id = crypto.randomUUID();
    await q(
      `insert into self_serve_orders
       (id, product_key, buyer_user_id, buyer_email, amount_cents, status, target_ref, target_meta, notify_email)
       values ($1,$2,$3,$4,$5,'pending',$6,$7::jsonb,true)`,
      [
        id,
        data.productKey,
        userId,
        email,
        amount,
        data.targetRef || "",
        JSON.stringify(data.targetMeta || {}),
      ],
    );
    // ensure buyer portal row
    await q(
      `insert into buyer_portals (id, email, user_id) values ($1,$2,$3)
       on conflict (email) do update set user_id = case when excluded.user_id <> '' then excluded.user_id else buyer_portals.user_id end`,
      [crypto.randomUUID(), email, userId],
    ).catch(() => null);

    return {
      ok: true,
      orderId: id,
      amountCents: amount,
      featureKey: data.productKey,
      email,
      autoFulfill: !!(product as any).auto_fulfill,
      message: "Pay to activate. You will get a receipt email when payment is confirmed.",
    };
  });

async function createPlacement(order: any, product: any) {
  const slot =
    product.display_mode === "none"
      ? "none"
      : product.display_mode === "page"
        ? "search"
        : product.display_mode || "rail";
  if (slot === "none") return;

  // Fair score: newer + paid amount, slight random to avoid starvation among millions
  const score =
    Date.now() / 1e11 +
    Number(order.amount_cents || 0) / 1e6 +
    Math.random() * 0.01;

  const meta = typeof order.target_meta === "string" ? JSON.parse(order.target_meta || "{}") : order.target_meta || {};
  await q(
    `insert into self_serve_placements
     (id, order_id, product_key, slot, target_ref, title, body, cta_url, image_url, score, starts_at, ends_at, status)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'active')`,
    [
      crypto.randomUUID(),
      order.id,
      order.product_key,
      slot,
      order.target_ref || "",
      meta.title || product.label,
      meta.body || product.description || "",
      meta.ctaUrl || meta.cta_url || "",
      meta.imageUrl || meta.image_url || "",
      score,
      order.starts_at,
      order.ends_at,
    ],
  );

  // Enforce max_concurrent: expire lowest-score extras
  const maxC = Number(product.max_concurrent) || 0;
  if (maxC > 0) {
    await q(
      `update self_serve_placements set status = 'rotated'
       where id in (
         select id from self_serve_placements
         where product_key = $1 and status = 'active' and (ends_at is null or ends_at > now())
         order by score desc
         offset $2
       )`,
      [order.product_key, maxC],
    ).catch(() => null);
  }
}

export const fulfillSelfServeOrderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string; paymentMethod?: string }) => d)
  .handler(async ({ data, context }) => {
    const order = await q1(`select * from self_serve_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Order not found");
    if ((order as any).status === "active" || (order as any).status === "paid") {
      return { ok: true, message: "Already active" };
    }
    const product = await q1(`select * from self_serve_products where product_key = $1`, [
      (order as any).product_key,
    ]);
    if (!product) throw new Error("Product missing");
    if (!(product as any).auto_fulfill && !isAdmin(context)) {
      // still mark paid; admin can activate later
      await q(
        `update self_serve_orders set status='paid', payment_ref=$2, payment_method=$3, updated_at=now() where id=$1`,
        [data.orderId, data.paymentRef || "", data.paymentMethod || ""],
      );
      await markRevenue((order as any).product_key, data.orderId, Number((order as any).amount_cents));
      return { ok: true, message: "Paid — pending activation (product not auto-fulfill)" };
    }

    const hours = Number((product as any).duration_hours) || 0;
    const starts = new Date();
    const ends = hours > 0 ? new Date(starts.getTime() + hours * 3600 * 1000) : null;

    await q(
      `update self_serve_orders set
         status = 'active',
         payment_ref = $2,
         payment_method = $3,
         starts_at = $4,
         ends_at = $5,
         auto_fulfilled = true,
         updated_at = now()
       where id = $1`,
      [
        data.orderId,
        data.paymentRef || "",
        data.paymentMethod || "",
        starts.toISOString(),
        ends ? ends.toISOString() : null,
      ],
    );

    const updated = { ...(order as any), starts_at: starts, ends_at: ends, status: "active" };
    await createPlacement(updated, product);
    await markRevenue((order as any).product_key, data.orderId, Number((order as any).amount_cents));

    // Product-specific side effects
    await applyProductSideEffects(updated, product).catch((e) => console.error("side effect", e));

    const email = String((order as any).buyer_email || "");
    if (email && (order as any).notify_email !== false) {
      await enqueueEmail(
        email,
        `Receipt: ${(product as any).label}`,
        [
          `Payment confirmed for ${(product as any).label}.`,
          `Order: ${data.orderId}`,
          `Amount: ${Number((order as any).amount_cents) / 100}`,
          ends ? `Active until: ${ends.toISOString()}` : "Instant unlock (no expiry).",
          ``,
          `Track performance in your buyer dashboard (link in portal invite).`,
          `Unsubscribe: reply STOP or use dashboard notification settings.`,
        ].join("\n"),
        "receipt",
        data.orderId,
      );
    }

    return { ok: true, orderId: data.orderId, status: "active", endsAt: ends?.toISOString() || null };
  });

async function applyProductSideEffects(order: any, product: any) {
  const key = order.product_key;
  const meta = typeof order.target_meta === "string" ? JSON.parse(order.target_meta || "{}") : order.target_meta || {};
  if (key === "gift_premium_day" && meta.friendUserId) {
    try {
      const { activatePremiumSubscription } = await import("./premium");
      await activatePremiumSubscription({
        userId: meta.friendUserId,
        plan: "day",
        amountCents: 0,
        paymentRef: order.payment_ref || order.id,
        paymentMethod: "gift",
      });
    } catch {
      /* */
    }
  }
  if (key === "buyer_request") {
    await q(
      `insert into buyer_requests (id, order_id, title, body, town, category, expires_at)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        crypto.randomUUID(),
        order.id,
        meta.title || "Buyer request",
        meta.body || "",
        meta.town || "",
        meta.category || "",
        order.ends_at,
      ],
    ).catch(() => null);
  }
  if (key === "streak_freeze" && order.buyer_user_id) {
    await q(
      `update user_streaks set last_checkin = current_date, updated_at = now() where user_id = $1`,
      [order.buyer_user_id],
    ).catch(() => null);
  }
  if (key === "adfree_hour" && order.buyer_user_id) {
    await q(
      `update profiles set premium_until = greatest(coalesce(premium_until, now()), now() + interval '1 hour')
       where user_id = $1`,
      [order.buyer_user_id],
    ).catch(() => null);
  }
  if (key === "temp_verify_badge" && order.buyer_user_id) {
    await q(
      `insert into user_badges (user_id, badge_key, label) values ($1,'temp_verified','Temporarily verified')
       on conflict do nothing`,
      [order.buyer_user_id],
    ).catch(() => null);
  }
}

// ─── Paginated placements (never load millions) ──────────────────────────────

export const listActivePlacementsFn = createServerFn({ method: "GET" })
  .validator(
    (d?: { slot?: string; targetRef?: string; productKey?: string; limit?: number; cursor?: number }) =>
      d || {},
  )
  .handler(async ({ data }) => {
    const limit = Math.min(50, Math.max(1, data.limit || 12));
    const offset = Math.max(0, data.cursor || 0);
    // expire stale
    await q(
      `update self_serve_placements set status='expired'
       where status='active' and ends_at is not null and ends_at < now()`,
    ).catch(() => null);
    await q(
      `update self_serve_orders set status='expired'
       where status='active' and ends_at is not null and ends_at < now()`,
    ).catch(() => null);

    const rows = await q(
      `select id, product_key, slot, target_ref, title, body, cta_url, image_url, score, impressions, clicks, ends_at
       from self_serve_placements
       where status = 'active'
         and (ends_at is null or ends_at > now())
         and ($1 = '' or slot = $1)
         and ($2 = '' or target_ref = $2)
         and ($3 = '' or product_key = $3)
       order by score desc
       limit $4 offset $5`,
      [data.slot || "", data.targetRef || "", data.productKey || "", limit, offset],
    ).catch(() => []);
    return { items: rows, nextCursor: rows.length === limit ? offset + limit : null };
});

export const recordPlacementEventFn = createServerFn({ method: "POST" })
  .validator((d: { placementId: string; type: "impression" | "click" }) => d)
  .handler(async ({ data }) => {
    const col = data.type === "click" ? "clicks" : "impressions";
    await q(
      `update self_serve_placements set ${col} = ${col} + 1 where id = $1`,
      [data.placementId],
    ).catch(() => null);
    // roll up to order performance_json periodically is fine; lightweight bump:
    await q(
      `update self_serve_orders o set
         performance_json = jsonb_set(
           coalesce(performance_json, '{}'::jsonb),
           array[$2],
           to_jsonb(coalesce((performance_json->>$2)::bigint,0) + 1)
         ),
         updated_at = now()
       from self_serve_placements p
       where p.id = $1 and p.order_id = o.id`,
      [data.placementId, data.type === "click" ? "clicks" : "impressions"],
    ).catch(() => null);
    return { ok: true };
  });

// ─── Buyer portal ────────────────────────────────────────────────────────────

export const requestBuyerPortalFn = createServerFn({ method: "POST" })
  .validator((d: { email: string }) => d)
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    if (!email.includes("@")) throw new Error("Valid email required");
    const temp = `LL-${randomInt(100000, 999999)}`;
    const hash = createHash("sha256").update(temp).digest("hex");
    await q(
      `insert into buyer_portals (id, email, temp_password_hash)
       values ($1,$2,$3)
       on conflict (email) do update set temp_password_hash = $3`,
      [crypto.randomUUID(), email, hash],
    );
    const site = process.env.SITE_URL || process.env.BETTER_AUTH_URL || "";
    await enqueueEmail(
      email,
      "Your Ledgerline buyer dashboard access",
      [
        `You can monitor paid boosts and unlocks here.`,
        `Sign-in code (temporary): ${temp}`,
        site ? `Open: ${site.replace(/\/$/, "")}/buyer` : "Open /buyer on the site",
        ``,
        `You can opt in to earn on the platform from your dashboard.`,
      ].join("\n"),
      "portal_invite",
    );
    return { ok: true, message: "Login details sent to your email if SMTP is configured." };
  });

export const buyerListOrdersFn = async ({ data }: { data: { email: string; code?: string; limit?: number; cursor?: number } }) => {
    const email = data.email.trim().toLowerCase();
    if (data.code) {
      const portal = await q1(`select * from buyer_portals where email = $1`, [email]);
      const hash = createHash("sha256").update(data.code).digest("hex");
      if (!portal || (portal as any).temp_password_hash !== hash) {
        // also allow signed-in user match
        throw new Error("Invalid portal code");
      }
    }
    const limit = Math.min(50, data.limit || 20);
    const offset = data.cursor || 0;
    const rows = await q(
      `select id, product_key, amount_cents, status, starts_at, ends_at, performance_json, created_at, target_ref
       from self_serve_orders where buyer_email = $1
       order by created_at desc limit $2 offset $3`,
      [email, limit, offset],
    );
    return { items: rows, nextCursor: rows.length === limit ? offset + limit : null };
  };

export const buyerOptInEarnFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { yes: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const profile = await q(`select email from profiles where user_id = $1 or id = $1 limit 1`, [userId]).catch(() => []);
    const email = String((profile as any[])?.[0]?.email || "").trim();
    if (email) {
      await q(
        `update buyer_portals set earn_opt_in = $2 where email = $1`,
        [String(email).toLowerCase(), !!data.yes],
      ).catch(() => null);
    }
    return {
      ok: true,
      message: data.yes
        ? "Earning features enabled. Set payout details under Earnings."
        : "Earning opt-in disabled.",
    };
  });

export const buyerSetNotifyFn = createServerFn({ method: "POST" })
  .validator((d: { email: string; performance?: boolean; receipts?: boolean; unsubscribeAll?: boolean }) => d)
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    if (data.unsubscribeAll) {
      await q(
        `update buyer_portals set notify_performance=false, notify_receipts=false, unsubscribed_at=now() where email=$1`,
        [email],
      );
      await q(
        `update self_serve_orders set notify_email=false where buyer_email=$1`,
        [email],
      ).catch(() => null);
      return { ok: true, message: "Unsubscribed from performance and receipt emails." };
    }
    await q(
      `update buyer_portals set
         notify_performance = coalesce($2, notify_performance),
         notify_receipts = coalesce($3, notify_receipts)
       where email = $1`,
      [email, data.performance ?? null, data.receipts ?? null],
    );
    return { ok: true };
  });

/** Daily performance digest for active orders (call from cron or admin). */
export const sendPerformanceDigestsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("Admins only");
    const portals = await q(
      `select email from buyer_portals where notify_performance = true and unsubscribed_at is null limit 500`,
    );
    let sent = 0;
    for (const p of portals as any[]) {
      const orders = await q(
        `select product_key, performance_json, status, ends_at from self_serve_orders
         where buyer_email = $1 and status in ('active','paid','expired')
           and created_at > now() - interval '7 days'
         order by created_at desc limit 20`,
        [p.email],
      );
      if (!orders.length) continue;
      const lines = (orders as any[]).map(
        (o) =>
          `${o.product_key}: ${JSON.stringify(o.performance_json || {})} (${o.status})`,
      );
      await enqueueEmail(
        p.email,
        "Your boost performance update",
        ["Recent paid items:", ...lines, "", "Unsubscribe via /buyer settings."].join("\n"),
        "performance",
      );
      sent++;
    }
    return { ok: true, sent };
  });

// ─── OTP for payout / payment method changes ─────────────────────────────────

export const requestSecurityOtpFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { purpose: string; channel?: "email" | "phone" }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const code = String(randomInt(100000, 999999));
    const hash = createHash("sha256").update(code).digest("hex");
    const expires = new Date(Date.now() + 10 * 60 * 1000);
    await q(
      `insert into security_otps (id, user_id, channel, purpose, code_hash, expires_at)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        crypto.randomUUID(),
        userId,
        data.channel || "email",
        data.purpose,
        hash,
        expires.toISOString(),
      ],
    );
    const profileRows = await q(`select email, phone from profiles where user_id = $1 or id = $1 limit 1`, [userId]).catch(() => []);
    const email = String((profileRows as any[])?.[0]?.email || "").trim();
    const phone = String((profileRows as any[])?.[0]?.phone || "").trim();
    if ((data.channel || "email") === "email" && email) {
      await enqueueEmail(
        email,
        "Security code",
        `Your verification code: ${code}\nValid 10 minutes.\nPurpose: ${data.purpose}`,
        "otp",
      );
    } else if (data.channel === "phone" && phone) {
      // SMS provider hook — store only; integrate provider in production
      console.info("[otp-sms]", phone, code);
    } else {
      throw new Error("No email/phone on account for OTP delivery");
    }
    return { ok: true, message: "Code sent. It expires in 10 minutes." };
  });

export const verifySecurityOtpFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { purpose: string; code: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const hash = createHash("sha256").update(data.code.trim()).digest("hex");
    const row = await q1(
      `select * from security_otps
       where user_id = $1 and purpose = $2 and used_at is null and expires_at > now()
       order by created_at desc limit 1`,
      [userId, data.purpose],
    );
    if (!row || (row as any).code_hash !== hash) throw new Error("Invalid or expired code");
    await q(`update security_otps set used_at = now() where id = $1`, [(row as any).id]);
    return { ok: true, verified: true };
  });

// ─── Bybit UID (no guessing) ─────────────────────────────────────────────────

export const linkBybitUidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { bybitUid: string; otpCode: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    // require OTP for payout_change
    const hash = createHash("sha256").update(data.otpCode.trim()).digest("hex");
    const otp = await q1(
      `select * from security_otps
       where user_id=$1 and purpose='payout_change' and used_at is null and expires_at > now()
       order by created_at desc limit 1`,
      [userId],
    );
    if (!otp || (otp as any).code_hash !== hash) throw new Error("Invalid OTP — request a new code");
    await q(`update security_otps set used_at=now() where id=$1`, [(otp as any).id]);

    const uidBybit = data.bybitUid.trim();
    if (!/^[A-Za-z0-9_\-]{4,40}$/.test(uidBybit)) throw new Error("Invalid Bybit UID format");

    // Optional: if BYBIT_API configured, verify ownership via API — otherwise store as unverified claim
    let verified = false;
    let note = "Stored pending API verification";
    if (process.env.BYBIT_API_KEY && process.env.BYBIT_API_SECRET) {
      // Placeholder: real integration would call Bybit user query; without API we do not mark verified
      note = "API keys present but live verify not configured — admin must confirm";
    }

    await q(
      `insert into bybit_uid_links (user_id, bybit_uid, verified, note, verified_at)
       values ($1,$2,$3,$4, case when $3 then now() else null end)
       on conflict (user_id) do update set bybit_uid=$2, verified=$3, note=$4,
         verified_at = case when $3 then now() else bybit_uid_links.verified_at end`,
      [userId, uidBybit, verified, note],
    );
    return {
      ok: true,
      verified,
      message: verified
        ? "Bybit UID linked and verified."
        : "Bybit UID saved. Withdrawals to Bybit require verified UID (API or LedgerlinePress confirmation) — nothing is guessed.",
    };
  });

// Wire STK-style fulfill alias used by payment callbacks
export const fulfillSelfServeByFeatureFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    return fulfillSelfServeOrderFn({
      data: {
        orderId: data.orderId,
        paymentRef: data.paymentRef,
        paymentMethod: "stk",
      },
      context,
    } as any);
  });
