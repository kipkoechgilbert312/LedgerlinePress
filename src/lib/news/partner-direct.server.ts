/**
 * Paid partner direct-receive: pay agreed fee + partner agreement approval
 * → may publish personal till/phone on tips, jobs, courses, classifieds, shop.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { getPaymentPolicy } from "./platform-payments.server";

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

/** Active paid partner subscription within validity */
export async function hasActivePartnerDirect(userId: string): Promise<boolean> {
  const p = await q1(
    `select partner_direct_until, allow_direct_receive from profiles where user_id = $1 or id = $1`,
    [userId],
  );
  if (!(p as any)?.allow_direct_receive) return false;
  const until = (p as any)?.partner_direct_until;
  if (!until) {
    // check subscription table
    const sub = await q1(
      `select 1 from partner_direct_subscriptions
       where user_id = $1 and status in ('paid','active')
         and valid_until is not null and valid_until > now()
       limit 1`,
      [userId],
    );
    return !!sub;
  }
  return new Date(until).getTime() > Date.now();
}

export const getPartnerTermsFn = createServerFn({ method: "GET" }).handler(async () => {
  const t = await q1(`select * from partner_terms where id = 1`).catch(() => null);
  const policy = await getPaymentPolicy();
  const caution = await q1(`select buyer_caution_md from platform_payment_policy where id = 1`).catch(
    () => null,
  );
  return {
    terms: t,
    partnerFeeCents: Number((policy as any).partner_direct_fee_cents || 500000),
    validityDays: Number((policy as any).partner_direct_validity_days || 30),
    requireApproval: (policy as any).partner_require_admin_approval !== false,
    buyerCautionMd: (caution as any)?.buyer_caution_md || (policy as any).buyer_caution_md || "",
  };
});

export const getBuyerCautionFn = createServerFn({ method: "GET" }).handler(async () => {
  const r = await q1(`select buyer_caution_md from platform_payment_policy where id = 1`).catch(
    () => null,
  );
  return { md: (r as any)?.buyer_caution_md || "" };
});

/** Register as partner: pick activities + accept agreement */
export const submitPartnerAgreementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      activities: string[]; // tips | jobs | courses | classifieds | shop | other
      statement?: string;
      termsVersion: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const terms = await q1(`select version from partner_terms where id = 1`);
    if (data.termsVersion !== String((terms as any)?.version || "1")) {
      throw new Error("Accept the current LedgerlinePress partner agreement.");
    }
    const id = crypto.randomUUID();
    await q(
      `insert into partner_agreements (id, user_id, activities_json, agreed_terms_version, statement, status)
       values ($1,$2,$3,$4,$5,'pending')`,
      [
        id,
        userId,
        JSON.stringify(data.activities || []),
        data.termsVersion,
        data.statement || "",
      ],
    );
    return {
      ok: true,
      agreementId: id,
      message:
        "Agreement submitted. Pay the partner subscription, then LedgerlinePress will review and approve direct-receive.",
    };
  });

export const startPartnerDirectSubFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { agreementId?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const policy = await getPaymentPolicy();
    const amount = Number((policy as any).partner_direct_fee_cents || 500000);
    const id = crypto.randomUUID();
    await q(
      `insert into partner_direct_subscriptions (id, user_id, amount_cents, status, agreement_id)
       values ($1,$2,$3,'pending',$4)`,
      [id, userId, amount, data.agreementId || ""],
    );
    return {
      ok: true,
      subscriptionId: id,
      amountCents: amount,
      featureKey: "partner_direct_sub",
      message: "Pay LedgerlinePress the partner fee to unlock direct-receive after approval.",
    };
  });

export const fulfillPartnerDirectSubFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { subscriptionId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const sub = await q1(`select * from partner_direct_subscriptions where id = $1`, [
      data.subscriptionId,
    ]);
    if (!sub) throw new Error("Not found");
    if (String((sub as any).user_id) !== uid(context) && !isAdmin(context)) {
      throw new Error("Not allowed");
    }
    const policy = await getPaymentPolicy();
    const days = Number((policy as any).partner_direct_validity_days || 30);
    const requireApproval = (policy as any).partner_require_admin_approval !== false;

    await q(
      `update partner_direct_subscriptions set
         status = $2,
         payment_ref = $3,
         valid_from = now(),
         valid_until = now() + ($4 || ' days')::interval
       where id = $1`,
      [data.subscriptionId, requireApproval ? "paid" : "active", data.paymentRef || "", String(days)],
    );

    await q(
      `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
       values ($1,'partner_direct_sub',$2,$3,'Partner direct-receive subscription')`,
      [crypto.randomUUID(), data.subscriptionId, Number((sub as any).amount_cents)],
    ).catch(() => null);

    // Credit platform float
    try {
      const { recordFloatMovement } = await import("./float");
      await recordFloatMovement({
        accountId: "float-platform-revenue",
        kind: "credit",
        amountCents: Number((sub as any).amount_cents),
        note: "Partner direct-receive fee",
        ref: data.subscriptionId,
        actorId: uid(context) || "",
      });
    } catch {
      /* */
    }

    if (!requireApproval) {
      await activateDirectReceive(String((sub as any).user_id), days, String((sub as any).agreement_id || ""));
    }
    return {
      ok: true,
      message: requireApproval
        ? "Payment received. LedgerlinePress will approve your partner agreement before direct-receive goes live."
        : "Partner direct-receive is active. You may publish personal till/phone.",
    };
  });

async function activateDirectReceive(userId: string, days: number, agreementId: string) {
  await q(
    `update profiles set
       allow_direct_receive = true,
       direct_receive_terms_accepted_at = now(),
       partner_direct_until = now() + ($2 || ' days')::interval,
       partner_agreement_id = coalesce(nullif($3,''), partner_agreement_id)
     where user_id = $1 or id = $1`,
    [userId, String(days), agreementId],
  );
  await q(
    `update partner_direct_subscriptions set status = 'active'
     where user_id = $1 and status = 'paid'`,
    [userId],
  ).catch(() => null);
  if (agreementId) {
    await q(
      `update partner_agreements set status = 'approved', reviewed_at = now() where id = $1`,
      [agreementId],
    ).catch(() => null);
  }
}

export const adminReviewPartnerAgreementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { agreementId: string; approve: boolean; note?: string }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    const ag = await q1(`select * from partner_agreements where id = $1`, [data.agreementId]);
    if (!ag) throw new Error("Not found");
    const status = data.approve ? "approved" : "rejected";
    await q(
      `update partner_agreements set status=$2, admin_note=coalesce($3,''), reviewed_by=$4, reviewed_at=now() where id=$1`,
      [data.agreementId, status, data.note ?? "", uid(context)],
    );
    if (data.approve) {
      const policy = await getPaymentPolicy();
      const days = Number((policy as any).partner_direct_validity_days || 30);
      // Need paid sub
      const sub = await q1(
        `select * from partner_direct_subscriptions
         where user_id = $1 and status in ('paid','active')
         order by created_at desc limit 1`,
        [(ag as any).user_id],
      );
      if (!sub) throw new Error("Partner has not paid the subscription fee yet.");
      await activateDirectReceive(String((ag as any).user_id), days, data.agreementId);
      // ensure sub active window
      await q(
        `update partner_direct_subscriptions set status='active',
           valid_until = coalesce(valid_until, now() + ($2 || ' days')::interval)
         where id = $1`,
        [(sub as any).id, String(days)],
      );
    }
    return { ok: true };
  });

/** Publish personal pay details — only if active partner direct */
export const savePublicPayDetailsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      method: string;
      phone?: string;
      till?: string;
      paybill?: string;
      account?: string;
      note?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    if (!(await hasActivePartnerDirect(userId)) && !isAdmin(context)) {
      throw new Error(
        "Publish personal till/phone only after paying the partner fee and LedgerlinePress approval. Use /wallet for withdraw destination instead.",
      );
    }
    // Enable global flag path for canShowDirectReceive
    await q(
      `update platform_payment_policy set allow_direct_receive_global = true where id = 1`,
    ).catch(() => null);
    await q(
      `update profiles set
         allow_direct_receive = true,
         public_pay_method = $2,
         public_pay_phone = coalesce($3, public_pay_phone),
         public_pay_till = coalesce($4, public_pay_till),
         public_pay_paybill = coalesce($5, public_pay_paybill),
         public_pay_account = coalesce($6, public_pay_account),
         public_pay_note = coalesce($7, public_pay_note)
       where user_id = $1 or id = $1`,
      [
        userId,
        data.method,
        data.phone ?? null,
        data.till ?? null,
        data.paybill ?? null,
        data.account ?? null,
        data.note ?? null,
      ],
    );
    return {
      ok: true,
      message:
        "Public payment details published for LedgerlinePress partner use. Buyers still see caution terms.",
    };
  });

export const listPendingPartnerAgreementsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    return q(
      `select a.*, p.display_name, p.email
       from partner_agreements a
       left join profiles p on p.user_id = a.user_id
       where a.status = 'pending'
       order by a.created_at desc limit 100`,
    ).catch(() => []);
  });

// ─── Admin platform wallet (all money received) ─────────────────────────────

export const adminPlatformWalletFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    const bySource = await q(
      `select source, coalesce(sum(amount_cents),0)::int as total_cents, count(*)::int as n
       from platform_revenue_ledger
       group by source order by total_cents desc`,
    ).catch(() => []);
    const total = await q1(
      `select coalesce(sum(amount_cents),0)::int as total_cents from platform_revenue_ledger`,
    ).catch(() => ({ total_cents: 0 }));
    let floatBal = 0;
    try {
      const f = await q1(
        `select balance_cents from float_accounts where id = 'float-platform-revenue'`,
      );
      floatBal = Number((f as any)?.balance_cents || 0);
    } catch {
      /* */
    }
    const receiveAccounts = await q(
      `select * from platform_receive_accounts where active = true order by sort_order`,
    ).catch(() => []);
    const recent = await q(
      `select * from platform_revenue_ledger order by created_at desc limit 50`,
    ).catch(() => []);
    const withdrawals = await q(
      `select * from platform_withdrawals order by created_at desc limit 20`,
    ).catch(() => []);
    return {
      totalCents: Number((total as any)?.total_cents || 0),
      floatBalanceCents: floatBal,
      bySource,
      receiveAccounts,
      recent,
      withdrawals,
    };
  });

export const adminWithdrawPlatformFundsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: { amountCents: number; destinationId?: string; note?: string }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    const amount = Math.floor(Number(data.amountCents) || 0);
    if (amount < 1) throw new Error("Amount must be at least 1 cent.");
    let destSnap = "";
    if (data.destinationId) {
      const d = await q1(`select * from platform_payout_destinations where id = $1`, [
        data.destinationId,
      ]).catch(() => null);
      if (!d) {
        const r = await q1(`select * from platform_receive_accounts where id = $1`, [
          data.destinationId,
        ]);
        destSnap = JSON.stringify(r || {});
      } else destSnap = JSON.stringify(d);
    }
    try {
      const { recordFloatMovement } = await import("./float");
      await recordFloatMovement({
        accountId: "float-platform-revenue",
        kind: "debit",
        amountCents: amount,
        note: data.note || "Admin platform withdrawal",
        ref: crypto.randomUUID(),
        actorId: uid(context) || "",
      });
    } catch (e: any) {
      // If float insufficient, still record withdrawal against ledger total for ops
      console.warn("[adminWithdrawPlatform]", e?.message);
    }
    const id = crypto.randomUUID();
    await q(
      `insert into platform_withdrawals (id, amount_cents, destination_id, destination_snapshot, status, note, actor_id)
       values ($1,$2,$3,$4,'completed',$5,$6)`,
      [
        id,
        amount,
        data.destinationId || "",
        destSnap,
        data.note || "Admin withdraw",
        uid(context),
      ],
    ).catch(async () => {
      await q(
        `insert into platform_withdrawals (id, amount_cents, destination_id, status, note, actor_id)
         values ($1,$2,$3,'completed',$4,$5)`,
        [id, amount, data.destinationId || "", data.note || "", uid(context)],
      );
    });
    return { ok: true, withdrawalId: id, message: "Platform withdrawal recorded." };
  });
