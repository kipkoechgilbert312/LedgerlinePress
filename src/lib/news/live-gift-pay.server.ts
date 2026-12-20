/**
 * TikTok-style LIVE gifts with payment prompt:
 * select gift → choose pay method (points / wallet / M-Pesa) → confirm → deliver.
 */
import { randomBytes } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function id() {
  return randomBytes(12).toString("hex");
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function requireUser(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

function normalizePhone(phone: string) {
  let p = phone.replace(/\D/g, "");
  if (p.startsWith("0")) p = "254" + p.slice(1);
  if (p.length === 9 && p.startsWith("7")) p = "254" + p;
  return p;
}

async function getGift(giftId: string) {
  const rows = await q(
    `select id, name, icon,
            coalesce(points_cost, 0) as points_cost,
            coalesce(host_points, 0) as host_points,
            coalesce(price_cents, 0) as price_cents,
            coalesce(category, 'flowers') as category
     from live_gift_catalog where id = $1 and active = true`,
    [giftId],
  );
  if (!rows[0]) throw new Error("Gift not found.");
  return {
    id: text(rows[0].id),
    name: text(rows[0].name),
    icon: text(rows[0].icon),
    pointsCost: num(rows[0].points_cost),
    hostPoints: num(rows[0].host_points),
    priceCents: num(rows[0].price_cents),
    category: text(rows[0].category),
  };
}

/** Deliver gift after payment confirmed */
async function deliverGift(order: {
  id: string;
  postId: string;
  fromUserId: string;
  toUserId: string;
  giftId: string;
  pointsCost: number;
  priceCents: number;
}) {
  const gift = await getGift(order.giftId);
  const hostPts = gift.hostPoints;
  const giftRowId = id();
  await q(
    `insert into live_gifts_sent (id, post_id, from_user_id, to_host_id, to_user_id, gift_id, points_spent, host_points)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      giftRowId,
      order.postId,
      order.fromUserId,
      order.toUserId,
      order.toUserId,
      order.giftId,
      order.pointsCost,
      hostPts,
    ],
  ).catch(async () => {
    // older schema without to_user_id
    await q(
      `insert into live_gifts_sent (id, post_id, from_user_id, to_host_id, gift_id, points_spent, host_points)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        giftRowId,
        order.postId,
        order.fromUserId,
        order.toUserId,
        order.giftId,
        order.pointsCost,
        hostPts,
      ],
    );
  });

  // Credit recipient NET after platform fee + tax (LedgerlinePress rates)
  const earnCents = order.priceCents > 0 ? order.priceCents : hostPts;
  let split = {
    grossCents: earnCents,
    feeCents: 0,
    taxCents: 0,
    netCents: earnCents,
    feeBps: 0,
    taxBps: 0,
  };
  if (earnCents > 0) {
    const { creditCreatorNet } = await import("./platform-fee-tax.server");
    split = await creditCreatorNet({
      userId: order.toUserId,
      grossCents: earnCents,
      kind: "live_gift",
      refKey: `lg:${giftRowId}`,
      note: `${gift.icon} ${gift.name} gift`,
      sourceType: "gift",
      sourceId: giftRowId,
      mode: "gift",
    });
  }

  await q(
    `update live_gifts_sent set gross_cents = $2, platform_fee_cents = $3, tax_cents = $4, net_cents = $5
     where id = $1`,
    [giftRowId, split.grossCents, split.feeCents, split.taxCents, split.netCents],
  ).catch(() => null);

  await q(
    `update live_gift_orders set status = 'paid', paid_at = now(), gift_sent_id = $2,
       platform_fee_cents = $3, tax_cents = $4, net_to_creator_cents = $5
     where id = $1`,
    [order.id, giftRowId, split.feeCents, split.taxCents, split.netCents],
  ).catch(async () => {
    await q(
      `update live_gift_orders set status = 'paid', paid_at = now(), gift_sent_id = $2 where id = $1`,
      [order.id, giftRowId],
    );
  });
  return { giftRowId, gift, split };
}

export const listLiveGiftsCatalogRichFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const rows = await q(
      `select id, name, icon, points_cost, host_points, price_cents, category, sort_order
       from live_gift_catalog where active = true
       order by sort_order, points_cost`,
    );
    return {
      gifts: rows.map((r) => ({
        id: text(r.id),
        name: text(r.name),
        icon: text(r.icon),
        pointsCost: num(r.points_cost),
        hostPoints: num(r.host_points),
        priceCents: num(r.price_cents),
        category: text(r.category) || "flowers",
      })),
    };
  } catch {
    return {
      gifts: [
        { id: "rose", name: "Rose", icon: "🌹", pointsCost: 10, hostPoints: 5, priceCents: 50, category: "flowers" },
        { id: "bouquet", name: "Bouquet", icon: "💐", pointsCost: 50, hostPoints: 25, priceCents: 200, category: "flowers" },
        { id: "heart", name: "Heart", icon: "❤️", pointsCost: 20, hostPoints: 10, priceCents: 80, category: "hearts" },
        { id: "diamond", name: "Diamond", icon: "💎", pointsCost: 200, hostPoints: 100, priceCents: 1000, category: "luxury" },
      ],
    };
  }
});

/**
 * Start gift checkout — returns order + payment options.
 * Does not deliver until pay confirmed (except points/wallet which settle immediately).
 */
export const startLiveGiftCheckoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      postId: string;
      giftId: string;
      toUserId?: string; // default = host
      quantity?: number;
      payMethod?: "points" | "wallet" | "mpesa" | "paypal" | "other";
      phone?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const giftId = text(data.giftId);
    const qty = Math.min(99, Math.max(1, num(data.quantity) || 1));

    const sess = await q(
      `select host_id, status, coalesce(gifts_enabled, true) as gifts_enabled
       from social_live_sessions where post_id = $1`,
      [postId],
    );
    if (!sess[0] || text(sess[0].status) !== "live") throw new Error("Live is not active.");
    if (sess[0].gifts_enabled === false) throw new Error("Gifts are disabled on this live.");

    const hostId = text(sess[0].host_id);
    const toUserId = text(data.toUserId) || hostId;
    if (toUserId === userId) throw new Error("You cannot gift yourself.");

    // blocked?
    const blocked = await q(
      `select 1 from social_live_blocks where post_id = $1 and user_id = $2`,
      [postId, userId],
    ).catch(() => []);
    if (blocked[0]) throw new Error("You are blocked from this live.");

    const gift = await getGift(giftId);
    const pointsTotal = gift.pointsCost * qty;
    const priceTotal = gift.priceCents * qty;

    // Preferred payment from profile
    const prof = await q(
      `select payment_method, payment_phone, payment_account_name
       from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    const preferred = text(prof[0]?.payment_method) || "mpesa";
    const savedPhone = text(prof[0]?.payment_phone);

    // Balances
    await q(
      `insert into user_live_points (user_id, points) values ($1, 0) on conflict (user_id) do nothing`,
      [userId],
    ).catch(() => null);
    const pts = await q(`select points from user_live_points where user_id = $1`, [userId]);
    const pointsBal = num(pts[0]?.points);
    const w = await q(`select coalesce(available_cents,0) as a from user_wallets where user_id = $1`, [
      userId,
    ]).catch(() => []);
    const walletBal = num(w[0]?.a);

    const payMethod = text(data.payMethod) || (pointsBal >= pointsTotal ? "points" : preferred || "wallet");
    const orderId = id();

    await q(
      `insert into live_gift_orders
         (id, post_id, from_user_id, to_user_id, gift_id, quantity, points_cost, price_cents, pay_method, pay_phone, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending')`,
      [
        orderId,
        postId,
        userId,
        toUserId,
        giftId,
        qty,
        pointsTotal,
        priceTotal,
        payMethod,
        text(data.phone) || savedPhone,
      ],
    );

    // Immediate settlement for points / wallet
    if (payMethod === "points") {
      if (pointsBal < pointsTotal) {
        await q(`update live_gift_orders set status = 'failed' where id = $1`, [orderId]);
        throw new Error(
          `Not enough points (${pointsBal}). Need ${pointsTotal}. Pay with M-Pesa or wallet instead.`,
        );
      }
      await q(
        `update user_live_points set points = points - $2, updated_at = now() where user_id = $1`,
        [userId, pointsTotal],
      );
      const delivered = await deliverGift({
        id: orderId,
        postId,
        fromUserId: userId,
        toUserId,
        giftId,
        pointsCost: pointsTotal,
        priceCents: priceTotal,
      });
      return {
        status: "paid" as const,
        orderId,
        gift: delivered.gift,
        payMethod: "points",
        message: `Sent ${delivered.gift.icon} ${delivered.gift.name}!`,
        paymentPrompt: null,
      };
    }

    if (payMethod === "wallet") {
      if (priceTotal <= 0) {
        await q(`update live_gift_orders set status = 'failed' where id = $1`, [orderId]);
        throw new Error("This gift has no cash price. Use points.");
      }
      if (walletBal < priceTotal) {
        await q(`update live_gift_orders set status = 'failed' where id = $1`, [orderId]);
        throw new Error(
          `Wallet balance ${walletBal}¢ is less than ${priceTotal}¢. Top up or use M-Pesa.`,
        );
      }
      await q(
        `update user_wallets set available_cents = available_cents - $2, updated_at = now()
         where user_id = $1 and available_cents >= $2`,
        [userId, priceTotal],
      );
      const delivered = await deliverGift({
        id: orderId,
        postId,
        fromUserId: userId,
        toUserId,
        giftId,
        pointsCost: pointsTotal,
        priceCents: priceTotal,
      });
      return {
        status: "paid" as const,
        orderId,
        gift: delivered.gift,
        payMethod: "wallet",
        message: `Sent ${delivered.gift.icon} ${delivered.gift.name}!`,
        paymentPrompt: null,
      };
    }

    // M-Pesa STK prompt
    if (payMethod === "mpesa") {
      if (priceTotal <= 0) {
        await q(`update live_gift_orders set status = 'failed' where id = $1`, [orderId]);
        throw new Error("Gift price is zero — use points.");
      }
      const phone = normalizePhone(text(data.phone) || savedPhone);
      if (phone.length < 12) {
        return {
          status: "needs_phone" as const,
          orderId,
          gift,
          payMethod: "mpesa",
          message: "Enter your M-Pesa number to receive the payment prompt.",
          paymentPrompt: {
            method: "mpesa",
            amountCents: priceTotal,
            amountKes: Math.max(1, Math.round(priceTotal / 100)),
            phoneRequired: true,
          },
          balances: { points: pointsBal, walletCents: walletBal },
        };
      }

      let checkoutRequestId = "";
      let stkError = "";
      try {
        const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
        const cfg = await getMpesaConfigFromSettings();
        if (!cfg.enabled) throw new Error("M-Pesa is not enabled. Use points or wallet.");
        const site = await q(`select site_url from site_settings where id = 1`).catch(() => []);
        const base =
          text(site[0]?.site_url) ||
          process.env.SITE_URL ||
          process.env.BETTER_AUTH_URL ||
          "https://www.ledgerlinepress.com";
        const callbackUrl = `${String(base).replace(/\/$/, "")}/api/mpesa/stk-callback`;
        const amountKes = Math.max(1, Math.round(priceTotal / 100));
        const result = await stkPush(
          cfg,
          phone,
          amountKes,
          `gift-${orderId.slice(0, 8)}`,
          `${gift.icon} ${gift.name}`.slice(0, 13),
          callbackUrl,
        );
        checkoutRequestId = result.checkoutRequestId || "";
        await q(
          `update live_gift_orders set stk_checkout_id = $2, pay_phone = $3 where id = $1`,
          [orderId, checkoutRequestId, phone],
        );
        // Record STK intent for callback reconciliation if table exists
        await q(
          `insert into stk_payment_intents
             (id, user_id, feature_key, ref_id, amount_cents, phone, account_ref, description,
              checkout_request_id, status)
           values ($1,$2,'live_gift',$3,$4,$5,$6,$7,$8,'pending')`,
          [
            id(),
            userId,
            orderId,
            priceTotal,
            phone,
            `gift-${orderId.slice(0, 8)}`,
            `${gift.icon} ${gift.name}`,
            checkoutRequestId,
          ],
        ).catch(() => null);
      } catch (e) {
        stkError = e instanceof Error ? e.message : String(e);
      }

      return {
        status: checkoutRequestId ? ("pending_payment" as const) : ("failed" as const),
        orderId,
        gift,
        payMethod: "mpesa",
        message: checkoutRequestId
          ? `Check your phone — M-Pesa prompt for KES ${Math.max(1, Math.round(priceTotal / 100))} to send ${gift.icon} ${gift.name}.`
          : stkError || "Could not start M-Pesa prompt.",
        paymentPrompt: {
          method: "mpesa",
          amountCents: priceTotal,
          amountKes: Math.max(1, Math.round(priceTotal / 100)),
          phone,
          checkoutRequestId,
        },
        balances: { points: pointsBal, walletCents: walletBal },
      };
    }

    // Other methods — mark pending for admin / external
    return {
      status: "pending_payment" as const,
      orderId,
      gift,
      payMethod,
      message: `Complete payment (${payMethod}) for ${gift.icon} ${gift.name} (${priceTotal}¢), then confirm.`,
      paymentPrompt: {
        method: payMethod,
        amountCents: priceTotal,
        amountKes: Math.max(1, Math.round(priceTotal / 100)),
      },
      balances: { points: pointsBal, walletCents: walletBal },
    };
  });

/** Confirm gift after external payment (M-Pesa callback or admin) */
export const confirmLiveGiftOrderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const orderId = text(data.orderId);
    const rows = await q(`select * from live_gift_orders where id = $1`, [orderId]);
    if (!rows[0]) throw new Error("Order not found");
    const o = rows[0];
    if (text(o.from_user_id) !== userId) {
      // allow staff
      const staff = await q(`select role from profiles where user_id = $1`, [userId]);
      const role = text(staff[0]?.role);
      if (!["admin", "super_admin", "accountant", "support"].includes(role)) {
        throw new Error("Not your order");
      }
    }
    if (text(o.status) === "paid") {
      return { status: "paid", message: "Already delivered" };
    }
    if (text(o.status) === "cancelled") throw new Error("Order cancelled");

    await q(
      `update live_gift_orders set payment_ref = coalesce(nullif($2,''), payment_ref) where id = $1`,
      [orderId, text(data.paymentRef)],
    );

    const delivered = await deliverGift({
      id: orderId,
      postId: text(o.post_id),
      fromUserId: text(o.from_user_id),
      toUserId: text(o.to_user_id),
      giftId: text(o.gift_id),
      pointsCost: num(o.points_cost),
      priceCents: num(o.price_cents),
    });
    return {
      status: "paid" as const,
      gift: delivered.gift,
      message: `Sent ${delivered.gift.icon} ${delivered.gift.name}!`,
    };
  });

export const getLiveGiftOrderStatusFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string }) => d)
  .handler(async ({ data, context }) => {
    requireUser(context);
    const rows = await q(`select id, status, gift_id, price_cents, pay_method, created_at, paid_at from live_gift_orders where id = $1`, [
      text(data.orderId),
    ]);
    if (!rows[0]) throw new Error("Order not found");
    return {
      orderId: text(rows[0].id),
      status: text(rows[0].status),
      giftId: text(rows[0].gift_id),
      priceCents: num(rows[0].price_cents),
      payMethod: text(rows[0].pay_method),
      paidAt: text(rows[0].paid_at),
    };
  });
