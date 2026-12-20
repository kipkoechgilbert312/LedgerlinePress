/**
 * Admin reconciliation for legacy payout structured-ID backfill queue.
 * Does not settle, refund, or change balances — only review metadata.
 */
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}

async function requireFinanceAdmin(userId: string) {
  if (!userId) throw new Error("Sign in required.");
  const sql = await getSql();
  const rows = await sql`
    select role from profiles where user_id = ${userId} limit 1
  `;
  const role = text(rows[0]?.role).toLowerCase();
  if (!["admin", "super_admin", "finance", "staff"].includes(role)) {
    // also allow founding admin via email match is handled elsewhere; keep strict here
    const staff = await sql`
      select 1 from staff_roles where user_id = ${userId} and role in ('admin','finance','super_admin') limit 1
    `.catch(() => []);
    if (!staff.length) throw new Error("Finance admin required.");
  }
}

export async function listPayoutReconciliationQueue(input: {
  status?: string;
  limit?: number;
} = {}) {
  const sql = await getSql();
  const status = text(input.status || "open") || "open";
  const limit = Math.max(1, Math.min(200, Number(input.limit) || 50));
  try {
    const rows = await sql`
      select q.*, p.amount_cents, p.status as payout_status, p.user_id, p.method, p.detail as payout_detail,
             p.conversation_id, p.originator_conversation_id, p.provider_tx_id, p.correlation_status
      from payout_reconciliation_queue q
      left join payouts p on p.id = q.payout_id
      where (${status} = 'all' or q.status = ${status})
      order by q.created_at desc
      limit ${limit}
    `;
    return { ok: true, rows };
  } catch (e: any) {
    if (String(e?.message || e).includes("does not exist")) {
      return { ok: false, error: "payout_reconciliation_queue missing — apply migration 0206", rows: [] };
    }
    throw e;
  }
}

export async function resolvePayoutReconciliationItem(input: {
  queueId: string;
  adminUserId: string;
  resolution: "resolved" | "ignored";
  note?: string;
  /** Optional structured IDs to set on the payout when resolving */
  conversationId?: string;
  originatorConversationId?: string;
  providerTxId?: string;
}) {
  await requireFinanceAdmin(input.adminUserId);
  const sql = await getSql();
  const qid = text(input.queueId);
  if (!qid) throw new Error("queueId required");
  const resolution = input.resolution === "ignored" ? "ignored" : "resolved";

  const claimed = await sql`
    update payout_reconciliation_queue
    set status = ${resolution},
        resolved_by = ${input.adminUserId},
        resolved_at = now(),
        resolution_note = ${text(input.note).slice(0, 500)}
    where id = ${qid} and status = 'open'
    returning *
  `;
  if (!claimed[0]) throw new Error("Queue item not found or already resolved.");

  const payoutId = text(claimed[0].payout_id);
  const conv = text(input.conversationId).trim();
  const orig = text(input.originatorConversationId).trim();
  const tx = text(input.providerTxId).trim();

  if (resolution === "resolved" && (conv || orig || tx)) {
    // Only fill empty structured fields — never overwrite; never change status/amount
    await sql`
      update payouts set
        conversation_id = case when conversation_id = '' and ${conv} <> '' then ${conv} else conversation_id end,
        originator_conversation_id = case when originator_conversation_id = '' and ${orig} <> '' then ${orig} else originator_conversation_id end,
        provider_tx_id = case when provider_tx_id = '' and ${tx} <> '' then ${tx} else provider_tx_id end,
        correlation_status = 'structured'
      where id = ${payoutId}
    `;
  } else if (resolution === "resolved") {
    await sql`
      update payouts set correlation_status = 'structured'
      where id = ${payoutId} and correlation_status in ('needs_review','ambiguous','duplicate_conflict','unknown')
    `;
  }

  try {
    await sql`
      insert into security_events (id, event_type, detail, created_at)
      values (
        ${crypto.randomUUID()},
        ${"payout_reconciliation_resolve"},
        ${JSON.stringify({
          queueId: qid,
          payoutId,
          resolution,
          admin: input.adminUserId,
          note: text(input.note).slice(0, 200),
        }).slice(0, 2000)},
        now()
      )
    `;
  } catch {
    /* optional */
  }

  return { ok: true, queueId: qid, payoutId, resolution };
}
