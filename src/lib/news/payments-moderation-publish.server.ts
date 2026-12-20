/**
 * Payment/deposit/withdraw gates (global + per user),
 * UGC verification queue, moderation rules,
 * admin publish-as LedgerlinePress or selected user.
 */
import { createServerFn } from "@tanstack/react-start";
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

// ─── Payment gates ──────────────────────────────────────────────────────────

export const getPaymentGatesFn = createServerFn({ method: "GET" })
  .validator((d: { userId?: string } = {}) => d)
  .handler(async ({ data, context }) => {
    const global = await q1(
      `select payments_enabled, deposits_enabled, withdrawals_enabled from site_settings limit 1`,
    ).catch(() => ({ payments_enabled: true, deposits_enabled: true, withdrawals_enabled: true }));

    const userId = data?.userId || (context as any)?.user?.id;
    let user: any = null;
    if (userId) {
      user = await q1(`select * from user_payment_gates where user_id = $1`, [userId]).catch(
        () => null,
      );
    }

    const payments =
      user?.payments_enabled != null ? user.payments_enabled : global?.payments_enabled !== false;
    const deposits =
      user?.deposits_enabled != null ? user.deposits_enabled : global?.deposits_enabled !== false;
    const withdrawals =
      user?.withdrawals_enabled != null
        ? user.withdrawals_enabled
        : global?.withdrawals_enabled !== false;

    return {
      paymentsEnabled: !!payments,
      depositsEnabled: !!deposits && !!payments,
      withdrawalsEnabled: !!withdrawals && !!payments,
      global: {
        payments: global?.payments_enabled !== false,
        deposits: global?.deposits_enabled !== false,
        withdrawals: global?.withdrawals_enabled !== false,
      },
      userOverride: user,
    };
  });

export const adminSetGlobalPaymentGatesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    paymentsEnabled?: boolean;
    depositsEnabled?: boolean;
    withdrawalsEnabled?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    await q(
      `update site_settings set
        payments_enabled = coalesce($1, payments_enabled),
        deposits_enabled = coalesce($2, deposits_enabled),
        withdrawals_enabled = coalesce($3, withdrawals_enabled)`,
      [
        data.paymentsEnabled ?? null,
        data.depositsEnabled ?? null,
        data.withdrawalsEnabled ?? null,
      ],
    );
    return { ok: true };
  });

export const adminSetUserPaymentGatesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    userId: string;
    paymentsEnabled?: boolean | null;
    depositsEnabled?: boolean | null;
    withdrawalsEnabled?: boolean | null;
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into user_payment_gates (user_id, payments_enabled, deposits_enabled, withdrawals_enabled, note, updated_at)
       values ($1,$2,$3,$4,$5, now())
       on conflict (user_id) do update set
         payments_enabled = excluded.payments_enabled,
         deposits_enabled = excluded.deposits_enabled,
         withdrawals_enabled = excluded.withdrawals_enabled,
         note = coalesce(nullif(excluded.note,''), user_payment_gates.note),
         updated_at = now()`,
      [
        data.userId,
        data.paymentsEnabled ?? null,
        data.depositsEnabled ?? null,
        data.withdrawalsEnabled ?? null,
        data.note || "",
      ],
    );
    return { ok: true };
  });

export async function assertPaymentAllowed(
  kind: "payment" | "deposit" | "withdraw",
  userId?: string,
) {
  const g = await getPaymentGatesFn({ data: { userId } });
  if (kind === "payment" && !g.paymentsEnabled) throw new Error("Payments are currently disabled.");
  if (kind === "deposit" && !g.depositsEnabled)
    throw new Error("Deposits are currently disabled for this account or site-wide.");
  if (kind === "withdraw" && !g.withdrawalsEnabled)
    throw new Error("Withdrawals are currently disabled for this account or site-wide.");
}

// ─── Publish-as (LedgerlinePress or selected user) ──────────────────────────

export const resolvePublishAttributionFn = createServerFn({ method: "GET" })
  .validator((d: { publishAs?: string; actorUserId?: string } = {}) => d)
  .handler(async ({ data }) => {
    const mode = data?.publishAs || "ledgerlinepress";
    if (mode === "ledgerlinepress" || mode === "LedgerlinePress") {
      const brand = await q1(
        `select publisher_display_name, publisher_display_handle from site_settings limit 1`,
      ).catch(() => null);
      return {
        displayName: brand?.publisher_display_name || "LedgerlinePress",
        handle: brand?.publisher_display_handle || "ledgerlinepress",
        userId: "",
        mode: "ledgerlinepress",
      };
    }
    if (mode.startsWith("user:")) {
      const uid = mode.slice(5);
      const p = await q1(
        `select user_id, display_name, handle from profiles where user_id = $1 or id = $1 or handle = $1 limit 1`,
        [uid],
      );
      if (p) {
        return {
          displayName: p.display_name || p.handle,
          handle: p.handle,
          userId: p.user_id || uid,
          mode: "user",
        };
      }
    }
    if (mode === "self" && data?.actorUserId) {
      const p = await q1(
        `select user_id, display_name, handle from profiles where user_id = $1 or id = $1 limit 1`,
        [data.actorUserId],
      );
      return {
        displayName: p?.display_name || "Staff",
        handle: p?.handle || "staff",
        userId: data.actorUserId,
        mode: "self",
      };
    }
    return {
      displayName: "LedgerlinePress",
      handle: "ledgerlinepress",
      userId: "",
      mode: "ledgerlinepress",
    };
  });

export const adminSetDefaultPublishAsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { defaultPublishAs: string }) => d)
  .handler(async ({ data }) => {
    await q(`update site_settings set default_publish_as = $1`, [data.defaultPublishAs]);
    return { ok: true };
  });

// ─── Moderation rules ───────────────────────────────────────────────────────

export const listModerationRulesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const rules = await q(
      `select * from content_moderation_rules where enabled = true order by sort_order`,
    );
    const terms = await q(
      `select term, severity from content_blocked_terms where enabled = true`,
    );
    const settings = await q1(
      `select ugc_verification_enabled, ugc_auto_approve from site_settings limit 1`,
    );
    return {
      rules,
      blockedTerms: terms,
      ugcVerificationEnabled: settings?.ugc_verification_enabled !== false,
      ugcAutoApprove: settings?.ugc_auto_approve === true,
    };
  } catch {
    return { rules: [], blockedTerms: [], ugcVerificationEnabled: true, ugcAutoApprove: false };
  }
});

export const adminSaveModerationRuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    ruleKey: string;
    title: string;
    description?: string;
    severity: string;
    enabled?: boolean;
    examples?: string;
  }) => d)
  .handler(async ({ data }) => {
    if (data.id) {
      await q(
        `update content_moderation_rules set title=$2, description=$3, severity=$4, enabled=$5, examples=$6
         where id=$1`,
        [
          data.id,
          data.title,
          data.description || "",
          data.severity,
          data.enabled !== false,
          data.examples || "",
        ],
      );
    } else {
      await q(
        `insert into content_moderation_rules (id, rule_key, title, description, severity, enabled, examples)
         values ($1,$2,$3,$4,$5,$6,$7)
         on conflict (rule_key) do update set
           title = excluded.title,
           description = excluded.description,
           severity = excluded.severity,
           enabled = excluded.enabled,
           examples = excluded.examples`,
        [
          crypto.randomUUID(),
          data.ruleKey,
          data.title,
          data.description || "",
          data.severity,
          data.enabled !== false,
          data.examples || "",
        ],
      );
    }
    return { ok: true };
  });

export const adminSetUgcVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled?: boolean; autoApprove?: boolean }) => d)
  .handler(async ({ data }) => {
    await q(
      `update site_settings set
        ugc_verification_enabled = coalesce($1, ugc_verification_enabled),
        ugc_auto_approve = coalesce($2, ugc_auto_approve)`,
      [data.enabled ?? null, data.autoApprove ?? null],
    );
    return { ok: true };
  });

export const adminAddBlockedTermFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { term: string; severity?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into content_blocked_terms (id, term, severity)
       values ($1,$2,$3)
       on conflict (term) do update set severity = excluded.severity, enabled = true`,
      [crypto.randomUUID(), data.term.toLowerCase().trim(), data.severity || "block"],
    );
    return { ok: true };
  });

/** Scan text against rules/terms; returns flags and whether content must be held */
export async function scanContentForModeration(text: string): Promise<{
  flags: string[];
  block: boolean;
  review: boolean;
}> {
  const flags: string[] = [];
  let block = false;
  let review = false;
  const lower = text.toLowerCase();

  try {
    const terms = await q(`select term, severity from content_blocked_terms where enabled = true`);
    for (const t of terms) {
      if (t.term && lower.includes(String(t.term).toLowerCase())) {
        flags.push(`term:${t.term}`);
        if (t.severity === "block") block = true;
        else review = true;
      }
    }
    const rules = await q(
      `select rule_key, severity from content_moderation_rules where enabled = true`,
    );
    // Lightweight keyword hints per rule (admin description is policy; terms drive hard blocks)
    for (const r of rules) {
      if (r.rule_key === "full_nudity" && /fully nude|full nude|explicit nude/i.test(text)) {
        flags.push(r.rule_key);
        if (r.severity === "block") block = true;
        else review = true;
      }
      if (r.rule_key === "spam" && /\b(crypto giveaway|double your money|whatsapp me now)\b/i.test(text)) {
        flags.push(r.rule_key);
        if (r.severity === "block") block = true;
        else review = true;
      }
    }
  } catch {
    /* */
  }
  return { flags, block, review };
}

/**
 * Submit UGC into verification queue when enabled.
 * Returns { status: 'live' | 'pending' | 'rejected' }
 */
export const submitForVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    contentType: string;
    contentId: string;
    title?: string;
    body?: string;
    isStaffPublisher?: boolean;
  }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id || "";
    // Staff-published content can skip queue when attributed to LedgerlinePress
    if (data.isStaffPublisher) {
      return { status: "live" as const, message: "Published under staff attribution." };
    }

    const settings = await q1(
      `select ugc_verification_enabled, ugc_auto_approve from site_settings limit 1`,
    ).catch(() => ({ ugc_verification_enabled: true, ugc_auto_approve: false }));

    if (settings?.ugc_verification_enabled === false) {
      return { status: "live" as const, message: "Verification disabled — live." };
    }

    const text = `${data.title || ""}\n${data.body || ""}`;
    const scan = await scanContentForModeration(text);
    if (scan.block) {
      await q(
        `insert into content_verification_queue
         (id, content_type, content_id, user_id, title, body_preview, status, flags)
         values ($1,$2,$3,$4,$5,$6,'rejected',$7)`,
        [
          crypto.randomUUID(),
          data.contentType,
          data.contentId,
          userId,
          data.title || "",
          (data.body || "").slice(0, 500),
          JSON.stringify(scan.flags),
        ],
      );
      return {
        status: "rejected" as const,
        message: "Content does not meet house rules and was not published.",
        flags: scan.flags,
      };
    }

    if (settings?.ugc_auto_approve && !scan.review) {
      await q(
        `insert into content_verification_queue
         (id, content_type, content_id, user_id, title, body_preview, status, flags)
         values ($1,$2,$3,$4,$5,$6,'auto_approved',$7)`,
        [
          crypto.randomUUID(),
          data.contentType,
          data.contentId,
          userId,
          data.title || "",
          (data.body || "").slice(0, 500),
          JSON.stringify(scan.flags),
        ],
      );
      return { status: "live" as const, message: "Auto-approved.", flags: scan.flags };
    }

    await q(
      `insert into content_verification_queue
       (id, content_type, content_id, user_id, title, body_preview, status, flags)
       values ($1,$2,$3,$4,$5,$6,'pending',$7)`,
      [
        crypto.randomUUID(),
        data.contentType,
        data.contentId,
        userId,
        data.title || "",
        (data.body || "").slice(0, 500),
        JSON.stringify(scan.flags),
      ],
    );
    return {
      status: "pending" as const,
      message: "Submitted for verification. It will appear after approval.",
      flags: scan.flags,
    };
  });

export const adminListVerificationQueueFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const items = await q(
      `select * from content_verification_queue where status = 'pending' order by created_at asc limit 100`,
    );
    return { items };
  });

export const adminResolveVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: "approved" | "rejected"; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const reviewer = (context as any)?.user?.id || "";
    await q(
      `update content_verification_queue set
        status = $2, review_note = coalesce($3, review_note), reviewer_id = $4, reviewed_at = now()
       where id = $1`,
      [data.id, data.status, data.note ?? null, reviewer],
    );
    const row = await q1(`select * from content_verification_queue where id = $1`, [data.id]);
    // Best-effort: mark related content live/rejected by type
    if (row && data.status === "approved") {
      if (row.content_type === "classified") {
        await q(`update classified_listings set status = 'live' where id = $1`, [
          row.content_id,
        ]).catch(() => null);
      }
      if (row.content_type === "story") {
        await q(`update stories set status = 'published' where id = $1`, [row.content_id]).catch(
          () => null,
        );
      }
      if (row.content_type === "job") {
        await q(`update jobs set status = 'live' where id = $1`, [row.content_id]).catch(() => null);
      }
    }
    if (row && data.status === "rejected") {
      if (row.content_type === "classified") {
        await q(`update classified_listings set status = 'rejected' where id = $1`, [
          row.content_id,
        ]).catch(() => null);
      }
    }
    return { ok: true };
  });
