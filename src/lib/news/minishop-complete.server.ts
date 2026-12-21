/**
 * Mini-shop escrow: verification, seller dashboard analytics, products,
 * LedgerlinePress collects payment → fee → seller payout details,
 * delivery tracking, buyer ack, invoices.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { brandEmailFrom, brandSubject, brandBody, BRAND_NAME } from "./ledgerlinepress-branding";
import { applyEarningsDeduction } from "./classifieds-complete.server";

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
  return ["admin", "super_admin"].includes(String(ctx?.user?.role || ""));
}
function orderNo() {
  return "LP" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

async function sendMail(to: string, subject: string, body: string) {
  if (!to || !to.includes("@")) return;
  try {
    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (!host || !user) return;
    const nodemailer = await import("nodemailer");
    const t = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      auth: { user, pass },
    });
    await t.sendMail({
      from: brandEmailFrom(process.env.SMTP_FROM || user),
      to,
      subject: brandSubject(subject),
      text: brandBody(body),
    });
  } catch (e) {
    console.error("[minishop mail]", e);
  }
}

async function compliance() {
  return (
    (await q1(`select * from market_compliance_settings where id = 1`)) || {
      require_kra_pin: true,
      require_business_reg: true,
      require_id_document: true,
      tracking_enabled: true,
      require_tracking_before_ship: true,
      buyer_ack_enabled: true,
      sale_fee_bps: 1000,
      terms_md: "",
      terms_version: "1",
      require_terms_accept: true,
    }
  );
}

async function logEvent(orderId: string, kind: string, message: string) {
  await q(
    `insert into market_order_events (id, order_id, kind, message) values ($1,$2,$3,$4)`,
    [crypto.randomUUID(), orderId, kind, message],
  ).catch(() => null);
}

// ─── Public terms ────────────────────────────────────────────────────────────

export const getMiniShopTermsFn = createServerFn({ method: "GET" }).handler(async () => {
  const c = await compliance();
  return {
    termsMd: (c as any).terms_md,
    termsVersion: (c as any).terms_version,
    requireAccept: (c as any).require_terms_accept !== false,
  };
});

export const adminSaveMiniShopComplianceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `update market_compliance_settings set
         require_kra_pin = coalesce($1, require_kra_pin),
         require_business_reg = coalesce($2, require_business_reg),
         require_id_document = coalesce($3, require_id_document),
         require_business_location = coalesce($4, require_business_location),
         tracking_enabled = coalesce($5, tracking_enabled),
         require_tracking_before_ship = coalesce($6, require_tracking_before_ship),
         buyer_ack_enabled = coalesce($7, buyer_ack_enabled),
         sale_fee_bps = coalesce($8, sale_fee_bps),
         terms_md = coalesce($9, terms_md),
         terms_version = coalesce($10, terms_version),
         require_terms_accept = coalesce($11, require_terms_accept),
         updated_at = now()
       where id = 1`,
      [
        data.requireKraPin ?? null,
        data.requireBusinessReg ?? null,
        data.requireIdDocument ?? null,
        data.requireBusinessLocation ?? null,
        data.trackingEnabled ?? null,
        data.requireTrackingBeforeShip ?? null,
        data.buyerAckEnabled ?? null,
        data.saleFeeBps ?? null,
        data.termsMd ?? null,
        data.termsVersion ?? null,
        data.requireTermsAccept ?? null,
      ],
    );
    return { ok: true };
  });

// ─── Seller verification ─────────────────────────────────────────────────────

export const submitSellerVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      fullName: string;
      businessName: string;
      kraPin?: string;
      businessRegNo?: string;
      businessLocation?: string;
      phone?: string;
      email?: string;
      idFrontUrl?: string;
      idBackUrl?: string;
      proofNote?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const banned = await q1(
      `select market_banned from profiles where user_id = $1 or id = $1`,
      [userId],
    );
    if ((banned as any)?.market_banned) throw new Error("This account is banned from selling.");
    const c = await compliance();
    if ((c as any).require_kra_pin && !data.kraPin?.trim()) {
      throw new Error("KRA PIN is required by LedgerlinePress.");
    }
    if ((c as any).require_business_reg && !data.businessRegNo?.trim()) {
      throw new Error("Business registration number is required.");
    }
    if ((c as any).require_id_document && !data.idFrontUrl?.trim()) {
      throw new Error("ID document upload is required.");
    }
    if ((c as any).require_business_location && !data.businessLocation?.trim()) {
      throw new Error("Business location is required.");
    }
    const id = crypto.randomUUID();
    await q(
      `insert into market_verification_requests
       (id, user_id, full_name, business_name, kra_pin, business_reg_no, business_location,
        phone, email, id_document_front_url, id_document_back_url, proof_note, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending')`,
      [
        id,
        userId,
        data.fullName,
        data.businessName,
        data.kraPin || "",
        data.businessRegNo || "",
        data.businessLocation || "",
        data.phone || "",
        data.email || "",
        data.idFrontUrl || "",
        data.idBackUrl || "",
        data.proofNote || "",
      ],
    ).catch(async () => {
      // fallback older schema
      await q(
        `insert into market_verification_requests (id, user_id, full_name, business_name, proof_note, status)
         values ($1,$2,$3,$4,$5,'pending')`,
        [id, userId, data.fullName, data.businessName, data.proofNote || ""],
      );
    });
    return {
      ok: true,
      id,
      message: "Verification submitted. LedgerlinePress will review before you can list products.",
    };
  });

export const adminReviewSellerVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; approve: boolean; note?: string }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    const row = await q1(`select * from market_verification_requests where id = $1`, [data.id]);
    if (!row) throw new Error("Not found");
    const status = data.approve ? "approved" : "rejected";
    await q(
      `update market_verification_requests set status=$2, admin_note=coalesce($3,''), reviewed_at=now() where id=$1`,
      [data.id, status, data.note ?? ""],
    );
    if (data.approve) {
      await q(
        `update profiles set market_verified=true, market_verified_at=now(), market_shop_name=coalesce(nullif(market_shop_name,''), $2)
         where user_id=$1`,
        [(row as any).user_id, (row as any).business_name || "Shop"],
      );
    }
    return { ok: true };
  });

// ─── Seller payout profile (where LedgerlinePress credits seller — not buyer pay-to) ─

export const saveSellerPayoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      method: string; // mpesa_phone | till | paybill
      phone?: string;
      till?: string;
      paybill?: string;
      account?: string;
      shopName?: string;
      shopBio?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    await q(
      `update profiles set
         market_pay_method = $2,
         market_pay_phone = coalesce($3, market_pay_phone),
         market_pay_till = coalesce($4, market_pay_till),
         market_pay_bank = coalesce($5, market_pay_bank),
         market_pay_account = coalesce($6, market_pay_account),
         market_shop_name = coalesce($7, market_shop_name),
         market_shop_bio = coalesce($8, market_shop_bio)
       where user_id = $1 or id = $1`,
      [
        userId,
        data.method,
        data.phone ?? null,
        data.till ?? null,
        data.paybill ?? null,
        data.account ?? null,
        data.shopName ?? null,
        data.shopBio ?? null,
      ],
    );
    return { ok: true, message: "Payout details saved. Buyers pay LedgerlinePress; we credit this account after fees." };
  });

// ─── Products ────────────────────────────────────────────────────────────────

export const sellerSaveProductFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      title: string;
      description?: string;
      priceCents: number;
      discountPercent?: number;
      imagesJson?: string;
      categoryId?: string;
      deliveryMode?: string;
      deliveryFeeCents?: number;
      deliveryNote?: string;
      stock?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const p = await q1(
      `select market_verified, market_banned from profiles where user_id=$1 or id=$1`,
      [userId],
    );
    if ((p as any)?.market_banned) throw new Error("Banned from selling.");
    if (!(p as any)?.market_verified && !isAdmin(context)) {
      throw new Error("Complete seller verification before listing products.");
    }
    const disc = Math.min(90, Math.max(0, data.discountPercent || 0));
    const compare = data.priceCents;
    const sale = Math.round(data.priceCents * (1 - disc / 100));
    const id = data.id || crypto.randomUUID();
    const slug =
      data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 60) +
      "-" +
      id.slice(0, 6);
    if (data.id) {
      await q(
        `update market_listings set
           title=$2, description=coalesce($3,description), price_cents=$4,
           discount_percent=$5, compare_at_cents=$6,
           images=coalesce($7::jsonb, images), category_id=coalesce($8,category_id),
           delivery_mode=$9, delivery_fee_cents=$10, delivery_note=$11, stock=coalesce($12,stock),
           updated_at=now()
         where id=$1 and seller_id=$13`,
        [
          data.id,
          data.title,
          data.description ?? null,
          sale,
          disc,
          compare,
          data.imagesJson || null,
          data.categoryId ?? null,
          data.deliveryMode || "none",
          data.deliveryFeeCents || 0,
          data.deliveryNote || "",
          data.stock ?? null,
          userId,
        ],
      ).catch(async () => {
        await q(
          `update market_listings set title=$2, description=$3, price_cents=$4 where id=$1 and seller_id=$5`,
          [data.id, data.title, data.description || "", sale, userId],
        );
      });
      return { ok: true, id: data.id };
    }
    await q(
      `insert into market_listings
       (id, seller_id, title, slug, description, price_cents, discount_percent, compare_at_cents,
        images, category_id, delivery_mode, delivery_fee_cents, delivery_note, stock, status, is_featured)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13,$14,'active',false)`,
      [
        id,
        userId,
        data.title,
        slug,
        data.description || "",
        sale,
        disc,
        compare,
        data.imagesJson || "[]",
        data.categoryId || "",
        data.deliveryMode || "none",
        data.deliveryFeeCents || 0,
        data.deliveryNote || "",
        data.stock ?? 100,
      ],
    ).catch(async () => {
      await q(
        `insert into market_listings (id, seller_id, title, slug, description, price_cents, status)
         values ($1,$2,$3,$4,$5,$6,'active')`,
        [id, userId, data.title, slug, data.description || "", sale],
      );
    });
    return { ok: true, id, slug };
  });

export const trackProductEventFn = createServerFn({ method: "POST" })
  .validator((d: { listingId: string; kind: "click" | "share" }) => d)
  .handler(async ({ data }) => {
    if (data.kind === "click") {
      await q(`update market_listings set clicks = clicks + 1 where id = $1`, [data.listingId]).catch(
        () => null,
      );
    } else {
      await q(`update market_listings set shares = shares + 1 where id = $1`, [data.listingId]).catch(
        () => null,
      );
    }
    return { ok: true };
  });

// ─── Checkout (buyer pays LedgerlinePress) ───────────────────────────────────

export const createMarketOrderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      listingId: string;
      quantity?: number;
      fullName: string;
      phone: string;
      email: string;
      county?: string;
      city?: string;
      addressLine: string;
      landmark?: string;
      termsVersion?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const buyerId = uid(context);
    if (!buyerId) throw new Error("Register and sign in to buy.");
    const c = await compliance();
    if ((c as any).require_terms_accept && data.termsVersion !== (c as any).terms_version) {
      throw new Error("Accept the Mini Shop terms and conditions to continue.");
    }
    const listing = await q1(
      `select l.*, p.market_banned as seller_banned from market_listings l
       join profiles p on p.user_id = l.seller_id
       where l.id = $1 and l.status = 'active'`,
      [data.listingId],
    );
    if (!listing) throw new Error("Product not available.");
    if ((listing as any).seller_banned) throw new Error("Seller unavailable.");
    if ((listing as any).seller_id === buyerId) throw new Error("You cannot buy your own product.");

    const qty = Math.max(1, data.quantity || 1);
    const unit = Number((listing as any).price_cents) || 0;
    const sub = unit * qty;
    let delivery = 0;
    const dmode = String((listing as any).delivery_mode || "none");
    if (dmode === "paid") delivery = Number((listing as any).delivery_fee_cents) || 0;
    const feeBps = Number((c as any).sale_fee_bps) || 1000;
    const platformFee = Math.floor((sub * feeBps) / 10000);
    // Delivery fee also collected by platform then included in settlement rules
    const total = sub + delivery;
    const sellerNet = sub - platformFee; // delivery held/settled with platform ops
    const id = crypto.randomUUID();
    const onum = orderNo();
    const ack = crypto.randomUUID().replace(/-/g, "");

    await q(
      `insert into market_orders
       (id, order_number, buyer_id, seller_id, listing_id, quantity, unit_price_cents, delivery_fee_cents,
        subtotal_cents, platform_fee_cents, seller_net_cents, total_cents, status,
        terms_version, buyer_name, buyer_phone, buyer_email, ship_county, ship_city, ship_address, ship_landmark,
        buyer_ack_token)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending_payment',$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
      [
        id,
        onum,
        buyerId,
        (listing as any).seller_id,
        data.listingId,
        qty,
        unit,
        delivery,
        sub,
        platformFee,
        sellerNet,
        total,
        data.termsVersion || (c as any).terms_version,
        data.fullName,
        data.phone,
        data.email,
        data.county || "",
        data.city || "",
        data.addressLine,
        data.landmark || "",
        ack,
      ],
    );
    await q(
      `insert into market_buyer_addresses (id, user_id, full_name, phone, email, county, city, address_line, landmark)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        crypto.randomUUID(),
        buyerId,
        data.fullName,
        data.phone,
        data.email,
        data.county || "",
        data.city || "",
        data.addressLine,
        data.landmark || "",
      ],
    ).catch(() => null);
    await logEvent(id, "created", "Order created — pay LedgerlinePress to confirm.");
    return {
      ok: true,
      orderId: id,
      orderNumber: onum,
      totalCents: total,
      platformFeeCents: platformFee,
      featureKey: "market_order",
      message: "Pay LedgerlinePress to confirm. Seller is paid after fees — not directly by you.",
    };
  });

/** Called after STK/payment success — funds held by LedgerlinePress */
export const fulfillMarketOrderPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string; method?: string }) => d)
  .handler(async ({ data, context }) => {
    const order = await q1(`select * from market_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Order not found");
    if (
      String((order as any).buyer_id) !== uid(context) &&
      !isAdmin(context)
    ) {
      // allow STK system fulfill as admin-like
      if (!isAdmin(context)) throw new Error("Not allowed");
    }
    if ((order as any).status !== "pending_payment" && (order as any).status !== "paid_held") {
      return { ok: true, already: true };
    }
    await q(
      `update market_orders set
         status = 'paid_held',
         payment_ref = $2,
         payment_method = coalesce($3, payment_method),
         updated_at = now()
       where id = $1`,
      [data.orderId, data.paymentRef || "", data.method || "mpesa_stk"],
    );
    await logEvent(data.orderId, "paid", "Payment received by LedgerlinePress (held).");

    // Platform revenue from fee
    await q(
      `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
       values ($1,'market_sale_fee',$2,$3,'SokoHub platform fee') on conflict do nothing`,
      [crypto.randomUUID(), data.orderId, Number((order as any).platform_fee_cents)],
    ).catch(() => null);

    // Invoice + notify
    const track = (order as any).tracking_number || (order as any).order_number;
    const invBody = `Invoice ${order.order_number}
Product order total: ${(Number((order as any).total_cents) / 100).toFixed(2)} KES
Platform fee (LedgerlinePress): ${(Number((order as any).platform_fee_cents) / 100).toFixed(2)} KES
Delivery fee: ${(Number((order as any).delivery_fee_cents) / 100).toFixed(2)} KES
Tracking / order number: ${track}
Status: Paid — seller is preparing shipment.

Ship to:
${(order as any).buyer_name}
${(order as any).ship_address}, ${(order as any).ship_city}
Phone: ${(order as any).buyer_phone}

— From LedgerlinePress`;
    await sendMail(String((order as any).buyer_email), `Invoice ${order.order_number}`, invBody);
    await q(`update market_orders set invoice_sent_at = now() where id = $1`, [data.orderId]).catch(
      () => null,
    );

    const seller = await q1(
      `select email, company_email, display_name from profiles where user_id = $1`,
      [(order as any).seller_id],
    );
    const sEmail = String((seller as any)?.email || (seller as any)?.company_email || "");
    await sendMail(
      sEmail,
      `New order ${order.order_number} — ship product`,
      `A buyer paid via LedgerlinePress for your product.\nOrder: ${order.order_number}\nShip to: ${(order as any).buyer_name}, ${(order as any).ship_address}, ${(order as any).buyer_phone}\n\nFill tracking details in your seller dashboard before handover.\nYou will be credited ${(Number((order as any).seller_net_cents) / 100).toFixed(2)} KES (after platform fee) to your registered payout method.`,
    );

    await q(
      `update market_orders set status = 'preparing', updated_at = now() where id = $1`,
      [data.orderId],
    );
    await logEvent(data.orderId, "preparing", "Seller notified to prepare shipment.");
    return { ok: true };
  });

// ─── Tracking (seller) ───────────────────────────────────────────────────────

export const sellerSetTrackingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      orderId: string;
      courierName?: string;
      courierPhone?: string;
      driverName?: string;
      driverPhone?: string;
      vehicleReg?: string;
      trackingNumber?: string;
      note?: string;
      markInTransit?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    const order = await q1(`select * from market_orders where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    if (String((order as any).seller_id) !== userId && !isAdmin(context)) {
      throw new Error("Not allowed");
    }
    const c = await compliance();
    if ((c as any).tracking_enabled && (c as any).require_tracking_before_ship) {
      if (!data.trackingNumber && !data.courierPhone && !data.driverPhone && !data.vehicleReg) {
        throw new Error("Provide courier/driver/vehicle/tracking details before handover.");
      }
    }
    await q(
      `update market_orders set
         courier_name = coalesce($2, courier_name),
         courier_phone = coalesce($3, courier_phone),
         driver_name = coalesce($4, driver_name),
         driver_phone = coalesce($5, driver_phone),
         vehicle_reg = coalesce($6, vehicle_reg),
         tracking_number = coalesce($7, tracking_number),
         tracking_note = coalesce($8, tracking_note),
         tracking_filled_at = now(),
         status = case when $9 then 'in_transit' else status end,
         shipped_at = case when $9 then now() else shipped_at end,
         updated_at = now()
       where id = $1`,
      [
        data.orderId,
        data.courierName ?? null,
        data.courierPhone ?? null,
        data.driverName ?? null,
        data.driverPhone ?? null,
        data.vehicleReg ?? null,
        data.trackingNumber ?? null,
        data.note ?? null,
        data.markInTransit !== false,
      ],
    );
    await logEvent(data.orderId, "tracking", "Tracking details updated by seller.");
    const site = process.env.SITE_URL || process.env.BETTER_AUTH_URL || "https://www.ledgerlinepress.com";
    const ackUrl = `${site}/market/acknowledge?token=${(order as any).buyer_ack_token}`;
    await sendMail(
      String((order as any).buyer_email),
      `Your order ${(order as any).order_number} is on the way`,
      `Tracking number: ${data.trackingNumber || (order as any).order_number}
Courier: ${data.courierName || "—"} ${data.courierPhone || ""}
Driver: ${data.driverName || "—"} ${data.driverPhone || ""}
Vehicle: ${data.vehicleReg || "—"}

When you receive the parcel, please confirm:
${ackUrl}

— From LedgerlinePress`,
    );
    return { ok: true };
  });

export const buyerAcknowledgeFn = createServerFn({ method: "POST" })
  .validator((d: { token: string }) => d)
  .handler(async ({ data }) => {
    const order = await q1(
      `select * from market_orders where buyer_ack_token = $1`,
      [data.token],
    );
    if (!order) throw new Error("Invalid or expired acknowledgement link.");
    if ((order as any).buyer_ack_at) {
      return { ok: true, already: true, message: "Already acknowledged. Thank you." };
    }
    await q(
      `update market_orders set
         status = 'delivered',
         buyer_ack_at = now(),
         delivered_at = coalesce(delivered_at, now()),
         updated_at = now()
       where id = $1`,
      [(order as any).id],
    );
    await logEvent(String((order as any).id), "delivered", "Buyer acknowledged receipt.");
    // Queue seller payout (net)
    await q(
      `update market_orders set seller_payout_status = 'queued' where id = $1`,
      [(order as any).id],
    );
    try {
      await applyEarningsDeduction({
        userId: String((order as any).seller_id),
        sourceKey: "classified_sale",
        grossCents: Number((order as any).seller_net_cents),
        refKey: String((order as any).id),
      });
    } catch {
      /* net already fee-deducted; credit full seller_net */
      await q(
        `insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
         values ($1,$2,$3,'market_sale',$4,'available','SokoHub sale after LedgerlinePress fee')
         on conflict do nothing`,
        [
          crypto.randomUUID(),
          (order as any).seller_id,
          Number((order as any).seller_net_cents),
          (order as any).id,
        ],
      ).catch(() => null);
    }
    await sendMail(
      String((order as any).buyer_email),
      "Thank you for confirming delivery",
      `Thank you for believing in LedgerlinePress and our sellers. Order ${(order as any).order_number} is marked delivered.`,
    );
    return {
      ok: true,
      message: "Thank you for confirming receipt. We appreciate your trust in LedgerlinePress.",
    };
  });

// ─── Dashboards ──────────────────────────────────────────────────────────────

export const sellerMiniShopDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const products = await q(
      `select id, title, slug, price_cents, status, views, clicks, shares, stock, discount_percent, delivery_mode
       from market_listings where seller_id = $1 order by created_at desc limit 100`,
      [userId],
    ).catch(() => []);
    const orders = await q(
      `select * from market_orders where seller_id = $1 order by created_at desc limit 50`,
      [userId],
    ).catch(() => []);
    const stats = await q1(
      `select
         coalesce(sum(views),0)::int as views,
         coalesce(sum(clicks),0)::int as clicks,
         coalesce(sum(shares),0)::int as shares,
         count(*)::int as products
       from market_listings where seller_id = $1`,
      [userId],
    ).catch(() => ({}));
    const profile = await q1(
      `select market_verified, market_banned, market_shop_name, market_pay_method, market_pay_phone, market_pay_till, market_pay_account
       from profiles where user_id = $1 or id = $1`,
      [userId],
    );
    return { products, orders, stats, profile };
  });

export const buyerOrdersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    return q(
      `select o.*, l.title as product_title
       from market_orders o
       left join market_listings l on l.id = o.listing_id
       where o.buyer_id = $1 order by o.created_at desc limit 50`,
      [userId],
    ).catch(() => []);
  });

export const banSellerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; banned: boolean }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `update profiles set market_banned = $2, market_verified = case when $2 then false else market_verified end
       where user_id = $1`,
      [data.userId, data.banned],
    );
    if (data.banned) {
      await q(
        `update market_listings set status = 'suspended' where seller_id = $1`,
        [data.userId],
      ).catch(() => null);
    }
    return { ok: true };
  });
