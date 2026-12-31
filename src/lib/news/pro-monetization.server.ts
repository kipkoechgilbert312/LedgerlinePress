/**
 * Invoice tool, article tips, paid DMs, virtual shop, paid groups.
 */
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  collectPayment,
  newId,
  payoutSeller,
  recordPlatformSale,
  splitMarketplace,
} from "./marketplace-pay.server";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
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

const STAFF = new Set(["admin", "super_admin", "editor", "accountant"]);
async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

// ── Invoice tool ─────────────────────────────────────────────────

export const listInvoicePlansFn = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await q(
    `select * from freelancer_invoice_plans where active = true order by sort_order`,
  ).catch(() => []);
  return {
    plans: rows.map((r) => ({
      id: text(r.id),
      name: text(r.name),
      description: text(r.description),
      priceCents: num(r.price_cents),
      currency: text(r.currency) || "KES",
      durationDays: num(r.duration_days),
      maxInvoices: num(r.max_invoices_per_month),
    })),
  };
});

export const subscribeInvoicePlanFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { planId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const plans = await q(
      `select * from freelancer_invoice_plans where id = $1 and active = true`,
      [text(data.planId)],
    );
    if (!plans[0]) throw new Error("Plan not found");
    const plan = plans[0];
    const price = num(plan.price_cents);
    const subId = newId();
    const pay = await collectPayment({
      userId,
      amountCents: price,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `INV-${subId.slice(0, 8)}`,
      description: `Invoice ${text(plan.name)}`,
    });
    const starts = new Date();
    const ends = new Date(starts.getTime() + num(plan.duration_days) * 86400000);
    const status = pay.status === "paid" ? "active" : "pending";
    await q(
      `insert into freelancer_invoice_subs
         (id, user_id, plan_id, amount_cents, status, payment_method, payment_ref, starts_at, ends_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        subId,
        userId,
        text(plan.id),
        price,
        status,
        pay.payMethod,
        pay.checkoutRequestId || "",
        status === "active" ? starts.toISOString() : null,
        status === "active" ? ends.toISOString() : null,
      ],
    );
    if (status === "active") {
      await q(
        `update profiles set invoice_sub_until = $2, invoice_plan_id = $3 where user_id = $1 or id = $1`,
        [userId, ends.toISOString(), text(plan.id)],
      );
      await recordPlatformSale({
        userId,
        amountCents: price,
        sourceType: "invoice_sub",
        sourceId: subId,
        note: text(plan.name),
      });
    }
    return {
      subscriptionId: subId,
      status: pay.status,
      message: pay.message,
      payment: pay,
      endsAt: status === "active" ? ends.toISOString() : null,
    };
  });

export const createFreelancerInvoiceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      clientName: string;
      clientEmail?: string;
      clientPhone?: string;
      items: { description: string; qty: number; unitCents: number }[];
      taxCents?: number;
      notes?: string;
      dueAt?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const sub = await q(
      `select * from freelancer_invoice_subs
       where user_id = $1 and status = 'active' and ends_at > now()
       order by ends_at desc limit 1`,
      [userId],
    ).catch(() => []);
    const prof = await q(
      `select invoice_sub_until, invoice_plan_id from profiles where user_id = $1 or id = $1`,
      [userId],
    ).catch(() => []);
    const active =
      sub[0] ||
      (prof[0]?.invoice_sub_until && new Date(String(prof[0].invoice_sub_until)) > new Date()
        ? { plan_id: prof[0].invoice_plan_id, invoices_used: 0 }
        : null);
    if (!active) throw new Error("Subscribe to the Invoice tool to create invoices.");
    const plan = await q(`select max_invoices_per_month from freelancer_invoice_plans where id = $1`, [
      text(active.plan_id),
    ]).catch(() => []);
    const max = num(plan[0]?.max_invoices_per_month);
    if (max > 0 && num(active.invoices_used) >= max) {
      throw new Error("Monthly invoice limit reached. Upgrade your plan.");
    }
    const items = (data.items || []).slice(0, 50);
    let subtotal = 0;
    for (const it of items) {
      subtotal += Math.max(0, num(it.qty)) * Math.max(0, num(it.unitCents));
    }
    const tax = Math.max(0, num(data.taxCents));
    const total = subtotal + tax;
    const invId = newId();
    const number = `INV-${new Date().getFullYear()}-${invId.slice(0, 6).toUpperCase()}`;
    await q(
      `insert into freelancer_invoices
         (id, user_id, number, client_name, client_email, client_phone, line_items_json,
          subtotal_cents, tax_cents, total_cents, notes, status, due_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'draft',$12)`,
      [
        invId,
        userId,
        number,
        text(data.clientName).slice(0, 160),
        text(data.clientEmail).slice(0, 120),
        text(data.clientPhone).slice(0, 40),
        JSON.stringify(items),
        subtotal,
        tax,
        total,
        text(data.notes).slice(0, 1000),
        data.dueAt || null,
      ],
    );
    await q(
      `update freelancer_invoice_subs set invoices_used = invoices_used + 1
       where user_id = $1 and status = 'active' and ends_at > now()`,
      [userId],
    ).catch(() => null);
    return { id: invId, number, totalCents: total };
  });

export const myInvoicesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const rows = await q(
      `select id, number, client_name, total_cents, currency, status, due_at, created_at
       from freelancer_invoices where user_id = $1 order by created_at desc limit 50`,
      [userId],
    ).catch(() => []);
    const prof = await q(
      `select invoice_sub_until, invoice_plan_id from profiles where user_id = $1 or id = $1`,
      [userId],
    ).catch(() => []);
    return {
      subscriptionUntil: text(prof[0]?.invoice_sub_until),
      planId: text(prof[0]?.invoice_plan_id),
      invoices: rows.map((r) => ({
        id: text(r.id),
        number: text(r.number),
        clientName: text(r.client_name),
        totalCents: num(r.total_cents),
        status: text(r.status),
        dueAt: text(r.due_at),
        createdAt: text(r.created_at),
      })),
    };
  });

// ── Article tips ─────────────────────────────────────────────────

export const sendArticleTipFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      articleId: string;
      authorId: string;
      amountCents: number;
      message?: string;
      payMethod?: string;
      phone?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const amount = Math.max(100, Math.round(num(data.amountCents)));
    const authorId = text(data.authorId);
    if (!authorId) throw new Error("Author required");
    if (authorId === userId) throw new Error("You cannot tip yourself.");
    const tipId = newId();
    const pay = await collectPayment({
      userId,
      amountCents: amount,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `TIP-${tipId.slice(0, 8)}`,
      description: "Article tip",
    });
    const split = await splitMarketplace(amount);
    const status = pay.status === "paid" ? "paid" : "pending";
    await q(
      `insert into article_tips
         (id, article_id, author_id, from_user_id, amount_cents, platform_fee_cents, net_cents,
          payment_method, payment_ref, status, message)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        tipId,
        text(data.articleId),
        authorId,
        userId,
        amount,
        split.feeCents,
        split.netCents,
        pay.payMethod,
        pay.checkoutRequestId || "",
        status,
        text(data.message).slice(0, 300),
      ],
    );
    if (status === "paid") {
      await payoutSeller({
        sellerId: authorId,
        grossCents: amount,
        sourceType: "article_tip",
        sourceId: tipId,
        note: "Reader tip",
        kind: "tip",
      });
    }
    return { tipId, status: pay.status, message: pay.message, payment: pay, split };
  });

export const confirmArticleTipFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { tipId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const rows = await q(`select * from article_tips where id = $1`, [text(data.tipId)]);
    if (!rows[0]) throw new Error("Tip not found");
    if (text(rows[0].status) === "paid") return { ok: true };
    if (text(rows[0].from_user_id) !== userId) await requireStaff(userId);
    await q(`update article_tips set status = 'paid' where id = $1`, [text(data.tipId)]);
    await payoutSeller({
      sellerId: text(rows[0].author_id),
      grossCents: num(rows[0].amount_cents),
      sourceType: "article_tip",
      sourceId: text(data.tipId),
      note: "Reader tip",
      kind: "tip",
    });
    return { ok: true };
  });

// ── Paid DMs ─────────────────────────────────────────────────────

export const setPaidDmSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled: boolean; priceCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await q(
      `update profiles set paid_dm_enabled = $2, paid_dm_price_cents = coalesce($3, paid_dm_price_cents)
       where user_id = $1 or id = $1`,
      [userId, !!data.enabled, data.priceCents != null ? Math.max(0, num(data.priceCents)) : null],
    );
    return { ok: true };
  });

export const unlockPaidDmFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { toUserId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const toUserId = text(data.toUserId);
    if (toUserId === userId) throw new Error("Invalid recipient");
    const existing = await q(
      `select 1 from paid_dm_unlocks where from_user_id = $1 and to_user_id = $2 and status = 'paid'`,
      [userId, toUserId],
    );
    if (existing[0]) return { unlocked: true, already: true };
    const prof = await q(
      `select coalesce(paid_dm_enabled,false) as en, coalesce(paid_dm_price_cents,10000) as price
       from profiles where user_id = $1 or id = $1 limit 1`,
      [toUserId],
    );
    if (!flag(prof[0]?.en)) throw new Error("This creator does not require paid DMs.");
    const amount = Math.max(100, num(prof[0]?.price));
    const unlockId = newId();
    const pay = await collectPayment({
      userId,
      amountCents: amount,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `DM-${unlockId.slice(0, 8)}`,
      description: "Unlock messages",
    });
    const split = await splitMarketplace(amount);
    const status = pay.status === "paid" ? "paid" : "pending";
    await q(
      `insert into paid_dm_unlocks
         (id, from_user_id, to_user_id, amount_cents, platform_fee_cents, net_cents, payment_method, payment_ref, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        unlockId,
        userId,
        toUserId,
        amount,
        split.feeCents,
        split.netCents,
        pay.payMethod,
        pay.checkoutRequestId || "",
        status,
      ],
    );
    if (status === "paid") {
      await payoutSeller({
        sellerId: toUserId,
        grossCents: amount,
        sourceType: "paid_dm",
        sourceId: unlockId,
        note: "Paid DM unlock",
        kind: "paid_dm",
      });
    }
    return {
      unlockId,
      status: pay.status,
      message: pay.message,
      payment: pay,
      unlocked: status === "paid",
    };
  });

export const canMessageUserFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { toUserId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const toUserId = text(data.toUserId);
    const prof = await q(
      `select coalesce(paid_dm_enabled,false) as en, coalesce(paid_dm_price_cents,10000) as price,
              display_name, handle
       from profiles where user_id = $1 or id = $1 limit 1`,
      [toUserId],
    );
    if (!flag(prof[0]?.en)) return { required: false, unlocked: true };
    const unlock = await q(
      `select 1 from paid_dm_unlocks where from_user_id = $1 and to_user_id = $2 and status = 'paid'`,
      [userId, toUserId],
    );
    return {
      required: true,
      unlocked: Boolean(unlock[0]),
      priceCents: num(prof[0]?.price),
      name: text(prof[0]?.display_name) || text(prof[0]?.handle),
    };
  });

// ── Virtual shop ─────────────────────────────────────────────────

export const listVirtualGoodsFn = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await q(
    `select * from virtual_goods where active = true order by sort_order, price_cents`,
  ).catch(() => []);
  return {
    goods: rows.map((r) => ({
      id: text(r.id),
      kind: text(r.kind),
      name: text(r.name),
      description: text(r.description),
      icon: text(r.icon),
      imageUrl: text(r.image_url),
      priceCents: num(r.price_cents),
      currency: text(r.currency) || "KES",
    })),
  };
});

export const buyVirtualGoodFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { goodId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const goods = await q(`select * from virtual_goods where id = $1 and active = true`, [
      text(data.goodId),
    ]);
    if (!goods[0]) throw new Error("Item not found");
    const g = goods[0];
    const price = num(g.price_cents);
    const orderId = newId();
    const pay = await collectPayment({
      userId,
      amountCents: price,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `SHOP-${orderId.slice(0, 8)}`,
      description: text(g.name).slice(0, 13),
    });
    const status = pay.status === "paid" ? "paid" : "pending";
    await q(
      `insert into virtual_goods_orders (id, user_id, good_id, amount_cents, payment_method, payment_ref, status)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [orderId, userId, text(g.id), price, pay.payMethod, pay.checkoutRequestId || "", status],
    );
    if (status === "paid") {
      await q(
        `insert into user_inventory (user_id, good_id, qty, equipped)
         values ($1,$2,1,false)
         on conflict (user_id, good_id) do update set qty = user_inventory.qty + 1`,
        [userId, text(g.id)],
      );
      await recordPlatformSale({
        userId,
        amountCents: price,
        sourceType: "virtual_shop",
        sourceId: orderId,
        note: text(g.name),
      });
    }
    return { orderId, status: pay.status, message: pay.message, payment: pay };
  });

export const myInventoryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const rows = await q(
      `select i.*, g.name, g.icon, g.kind from user_inventory i
       join virtual_goods g on g.id = i.good_id
       where i.user_id = $1`,
      [userId],
    ).catch(() => []);
    return {
      items: rows.map((r) => ({
        goodId: text(r.good_id),
        name: text(r.name),
        icon: text(r.icon),
        kind: text(r.kind),
        qty: num(r.qty),
        equipped: flag(r.equipped),
      })),
    };
  });

export const equipVirtualGoodFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { goodId: string; equipped: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    if (data.equipped) {
      // unequip same kind first
      await q(
        `update user_inventory i set equipped = false
         from virtual_goods g
         where i.good_id = g.id and i.user_id = $1
           and g.kind = (select kind from virtual_goods where id = $2)`,
        [userId, text(data.goodId)],
      ).catch(() => null);
    }
    await q(
      `update user_inventory set equipped = $3 where user_id = $1 and good_id = $2`,
      [userId, text(data.goodId), !!data.equipped],
    );
    return { ok: true };
  });

// ── Paid groups ──────────────────────────────────────────────────

export const setGroupPricingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      groupId: string;
      isPaid: boolean;
      priceCents?: number;
      billingPeriod?: "month" | "once";
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const g = await q(`select owner_id from social_groups where id = $1`, [text(data.groupId)]);
    if (!g[0] || text(g[0].owner_id) !== userId) throw new Error("Only the group owner can set pricing.");
    await q(
      `update social_groups set
         is_paid = $2,
         price_cents = coalesce($3, price_cents),
         billing_period = coalesce($4, billing_period)
       where id = $1`,
      [
        text(data.groupId),
        !!data.isPaid,
        data.priceCents != null ? Math.max(0, num(data.priceCents)) : null,
        data.billingPeriod || null,
      ],
    );
    return { ok: true };
  });

export const joinPaidGroupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { groupId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const g = await q(
      `select id, owner_id, is_paid, price_cents, billing_period, name from social_groups where id = $1`,
      [text(data.groupId)],
    );
    if (!g[0]) throw new Error("Group not found");
    if (!flag(g[0].is_paid) || num(g[0].price_cents) <= 0) {
      throw new Error("This group is free — use the normal join.");
    }
    const amount = num(g[0].price_cents);
    const memId = newId();
    const pay = await collectPayment({
      userId,
      amountCents: amount,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `GRP-${memId.slice(0, 8)}`,
      description: `Group ${text(g[0].name)}`.slice(0, 13),
    });
    const split = await splitMarketplace(amount);
    const status = pay.status === "paid" ? "active" : "pending";
    const starts = new Date();
    let ends: Date | null = null;
    if (text(g[0].billing_period) === "month") {
      ends = new Date(starts.getTime() + 30 * 86400000);
    }
    await q(
      `insert into paid_group_memberships
         (id, group_id, user_id, amount_cents, platform_fee_cents, net_to_owner_cents,
          payment_method, payment_ref, status, starts_at, ends_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        memId,
        text(data.groupId),
        userId,
        amount,
        split.feeCents,
        split.netCents,
        pay.payMethod,
        pay.checkoutRequestId || "",
        status,
        status === "active" ? starts.toISOString() : null,
        status === "active" && ends ? ends.toISOString() : null,
      ],
    );
    if (status === "active") {
      await q(
        `insert into social_group_members (group_id, user_id, role, status)
         values ($1,$2,'member','active')
         on conflict do nothing`,
        [text(data.groupId), userId],
      ).catch(() => null);
      await q(
        `update social_groups set members = members + 1 where id = $1`,
        [text(data.groupId)],
      ).catch(() => null);
      await payoutSeller({
        sellerId: text(g[0].owner_id),
        grossCents: amount,
        sourceType: "paid_group",
        sourceId: memId,
        note: `Membership ${text(g[0].name)}`,
        kind: "paid_group",
      });
    }
    return { membershipId: memId, status: pay.status, message: pay.message, payment: pay };
  });

// ── Admin marketplace fee ────────────────────────────────────────

export const adminSetMarketplaceFeeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled?: boolean; bps?: number }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update site_settings set
         marketplace_fee_enabled = coalesce($1, marketplace_fee_enabled),
         marketplace_fee_bps = coalesce($2, marketplace_fee_bps)
       where id = 1`,
      [
        data.enabled ?? null,
        data.bps != null ? Math.min(9000, Math.max(0, Math.round(num(data.bps)))) : null,
      ],
    );
    return { ok: true };
  });
