#!/usr/bin/env node
/**
 * Safe, idempotent backfill of structured provider IDs from legacy payouts.detail.
 *
 * Usage:
 *   DATABASE_URL=... node scripts/backfill-payout-structured-ids.mjs --dry-run   # default, SELECT only
 *   DATABASE_URL=... node scripts/backfill-payout-structured-ids.mjs --apply     # writes after schema exists
 *
 * Rules:
 * - Dry-run is SELECT-only. No ALTER/CREATE/UPDATE/INSERT/DELETE.
 * - Schema changes live only in migrations/0206_*.sql
 * - Extract only confidently labelled identifiers (ConversationID / OriginatorConversationID / TransactionID / MpesaReceipt).
 * - Never invent IDs; never change status/amounts/balances; never rewrite detail.
 * - Never overwrite existing non-empty structured fields.
 * - Conflicts / ambiguous → needs_review + durable reconciliation queue row.
 */
const DRY = !process.argv.includes("--apply");
const APPLY = process.argv.includes("--apply");
const DATABASE_URL = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || "";
if (!DATABASE_URL) {
  console.error("DATABASE_URL (or NEON_DATABASE_URL) required");
  process.exit(1);
}

const { neon } = await import("@neondatabase/serverless").catch(() => ({ neon: null }));
if (!neon) {
  console.error("@neondatabase/serverless required");
  process.exit(1);
}
const sql = neon(DATABASE_URL);

/** Only labelled extractions — no free-form UUID / AG_ / WS_ guessing. */
function extractCandidates(detail) {
  const text = String(detail || "");
  const conversationIds = new Set();
  const originatorIds = new Set();
  const txIds = new Set();

  const labelledConv = [
    ...text.matchAll(/(?:ConversationID|conversation[_ ]?id)\s*[:=]\s*([A-Za-z0-9_\-]{8,80})/gi),
  ];
  const labelledOrig = [
    ...text.matchAll(
      /(?:OriginatorConversationID|originator[_ ]?(?:conversation[_ ]?)?id)\s*[:=]\s*([A-Za-z0-9_\-]{8,80})/gi,
    ),
  ];
  const labelledTx = [
    ...text.matchAll(
      /(?:TransactionID|MpesaReceipt|M-?Pesa[_ ]?Receipt|provider[_ ]?(?:tx|ref)|ReceiptNumber)\s*[:=]\s*([A-Za-z0-9_\-]{8,40})/gi,
    ),
  ];

  for (const m of labelledConv) if (m[1]) conversationIds.add(m[1].trim());
  for (const m of labelledOrig) if (m[1]) originatorIds.add(m[1].trim());
  for (const m of labelledTx) if (m[1]) txIds.add(m[1].trim());

  return {
    conversationIds: [...conversationIds],
    originatorIds: [...originatorIds],
    txIds: [...txIds],
  };
}

function decide(row, candidates) {
  const existingConv = (row.conversation_id || "").trim();
  const existingOrig = (row.originator_conversation_id || "").trim();
  const existingTx = (row.provider_tx_id || "").trim();

  const { conversationIds, originatorIds, txIds } = candidates;

  // Ambiguous: multiple distinct values for same field
  if (conversationIds.length > 1 || originatorIds.length > 1 || txIds.length > 1) {
    return { action: "ambiguous", status: "ambiguous", candidates };
  }

  const candConv = conversationIds[0] || "";
  const candOrig = originatorIds[0] || "";
  const candTx = txIds[0] || "";

  // Conflict: extracted differs from existing non-empty
  const conflicts = [];
  if (existingConv && candConv && existingConv !== candConv) conflicts.push("conversation_id");
  if (existingOrig && candOrig && existingOrig !== candOrig) conflicts.push("originator_conversation_id");
  if (existingTx && candTx && existingTx !== candTx) conflicts.push("provider_tx_id");
  if (conflicts.length) {
    return { action: "conflict", status: "needs_review", conflicts, candidates };
  }

  // What can we fill (only empty fields, only if we have a candidate)?
  const updates = {};
  let fillCount = 0;
  if (!existingConv && candConv) {
    updates.conversation_id = candConv;
    fillCount++;
  }
  if (!existingOrig && candOrig) {
    updates.originator_conversation_id = candOrig;
    fillCount++;
  }
  if (!existingTx && candTx) {
    updates.provider_tx_id = candTx;
    fillCount++;
  }

  if (fillCount === 0) {
    if (existingConv || existingOrig || existingTx) {
      return { action: "already_structured" };
    }
    return { action: "no_identifiers", status: "needs_review" };
  }

  updates.correlation_status = "backfilled";
  // Do NOT invent provider = 'mpesa' without trusted metadata
  return { action: "backfill", updates, candidates };
}

async function requireSchema() {
  const cols = await sql`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'payouts'
      AND column_name IN (
        'conversation_id', 'originator_conversation_id', 'provider_tx_id',
        'provider', 'provider_reference', 'correlation_status', 'detail', 'id'
      )
  `;
  const names = new Set(cols.map((r) => r.column_name));
  const required = [
    "conversation_id",
    "originator_conversation_id",
    "provider_tx_id",
    "correlation_status",
    "detail",
    "id",
  ];
  const missing = required.filter((c) => !names.has(c));
  if (missing.length) {
    throw new Error(
      `Schema incomplete for backfill. Missing columns on payouts: ${missing.join(", ")}. ` +
        `Apply migrations/0206_payouts_structured_ids_backfill.sql first.`,
    );
  }
  // reconciliation queue optional for dry-run; required for apply
  if (APPLY) {
    const q = await sql`
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'payout_reconciliation_queue'
      LIMIT 1
    `;
    if (!q.length) {
      throw new Error(
        "payout_reconciliation_queue missing. Apply migrations/0206_payouts_structured_ids_backfill.sql first.",
      );
    }
  }
}

async function main() {
  console.log(JSON.stringify({ mode: DRY ? "dry-run" : "apply", at: new Date().toISOString() }));

  await requireSchema();

  const rows = await sql`
    SELECT id, detail, status,
           conversation_id, originator_conversation_id, provider_tx_id,
           correlation_status
    FROM payouts
    ORDER BY created_at ASC NULLS LAST, id ASC
  `;

  const summary = {
    total: rows.length,
    already_structured: 0,
    successfully_backfilled: 0,
    no_identifiers: 0,
    ambiguous: 0,
    conflicts: 0,
    needs_review: 0,
    errors: 0,
  };

  // Global duplicate detection among *candidates we would write*
  const wouldWriteConv = new Map();
  const wouldWriteOrig = new Map();
  const wouldWriteTx = new Map();
  const decisions = [];

  for (const row of rows) {
    const candidates = extractCandidates(row.detail);
    const decision = decide(row, candidates);
    decisions.push({ row, decision, candidates });
    if (decision.action === "backfill" && decision.updates) {
      const u = decision.updates;
      if (u.conversation_id) wouldWriteConv.set(u.conversation_id, (wouldWriteConv.get(u.conversation_id) || 0) + 1);
      if (u.originator_conversation_id)
        wouldWriteOrig.set(u.originator_conversation_id, (wouldWriteOrig.get(u.originator_conversation_id) || 0) + 1);
      if (u.provider_tx_id) wouldWriteTx.set(u.provider_tx_id, (wouldWriteTx.get(u.provider_tx_id) || 0) + 1);
    }
  }

  for (const { row, decision, candidates } of decisions) {
    let d = decision;
    if (d.action === "backfill" && d.updates) {
      const u = d.updates;
      const dup =
        (u.conversation_id && wouldWriteConv.get(u.conversation_id) > 1) ||
        (u.originator_conversation_id && wouldWriteOrig.get(u.originator_conversation_id) > 1) ||
        (u.provider_tx_id && wouldWriteTx.get(u.provider_tx_id) > 1);
      if (dup) {
        d = { action: "duplicate_conflict", status: "duplicate_conflict", candidates };
      }
    }

    const queueInsert = async (reason, status, cands) => {
      if (!APPLY) return;
      const id = crypto.randomUUID();
      // Prevent duplicate open entries for same payout+reason
      const existing = await sql`
        SELECT id FROM payout_reconciliation_queue
        WHERE payout_id = ${row.id} AND reason = ${reason} AND status = 'open'
        LIMIT 1
      `;
      if (existing.length) return;
      const res = await sql`
        INSERT INTO payout_reconciliation_queue
          (id, payout_id, reason, extracted_candidates, detail_snapshot, status)
        VALUES (
          ${id},
          ${row.id},
          ${reason},
          ${JSON.stringify(cands || {})},
          ${String(row.detail || "").slice(0, 2000)},
          'open'
        )
        RETURNING id
      `;
      if (!res.length) {
        throw new Error(`Failed to insert reconciliation queue for payout ${row.id}`);
      }
    };

    switch (d.action) {
      case "already_structured":
        summary.already_structured++;
        break;
      case "no_identifiers":
        summary.no_identifiers++;
        summary.needs_review++;
        if (APPLY) {
          const r = await sql`
            UPDATE payouts SET correlation_status = 'needs_review'
            WHERE id = ${row.id} AND (correlation_status IS NULL OR correlation_status IN ('unknown', ''))
            RETURNING id
          `;
          if (!r.length) {
            // already marked or concurrent — still ensure queue
          }
          await queueInsert("no_confident_identifiers", "needs_review", candidates);
        }
        break;
      case "ambiguous":
        summary.ambiguous++;
        summary.needs_review++;
        if (APPLY) {
          await sql`UPDATE payouts SET correlation_status = 'ambiguous' WHERE id = ${row.id}`;
          await queueInsert("multiple_candidates", "ambiguous", candidates);
        }
        break;
      case "conflict":
        summary.conflicts++;
        summary.needs_review++;
        if (APPLY) {
          await sql`UPDATE payouts SET correlation_status = 'needs_review' WHERE id = ${row.id}`;
          await queueInsert("existing_vs_extracted_conflict", "needs_review", {
            ...candidates,
            conflicts: d.conflicts,
          });
        }
        break;
      case "duplicate_conflict":
        summary.conflicts++;
        summary.needs_review++;
        if (APPLY) {
          await sql`UPDATE payouts SET correlation_status = 'duplicate_conflict' WHERE id = ${row.id}`;
          await queueInsert("duplicate_identifier_across_rows", "duplicate_conflict", candidates);
        }
        break;
      case "backfill":
        summary.successfully_backfilled++;
        if (APPLY && d.updates) {
          const u = d.updates;
          try {
            const r = await sql`
              UPDATE payouts SET
                conversation_id = CASE
                  WHEN (conversation_id IS NULL OR conversation_id = '') AND ${u.conversation_id || ""} <> ''
                  THEN ${u.conversation_id || ""}
                  ELSE conversation_id END,
                originator_conversation_id = CASE
                  WHEN (originator_conversation_id IS NULL OR originator_conversation_id = '') AND ${u.originator_conversation_id || ""} <> ''
                  THEN ${u.originator_conversation_id || ""}
                  ELSE originator_conversation_id END,
                provider_tx_id = CASE
                  WHEN (provider_tx_id IS NULL OR provider_tx_id = '') AND ${u.provider_tx_id || ""} <> ''
                  THEN ${u.provider_tx_id || ""}
                  ELSE provider_tx_id END,
                correlation_status = ${u.correlation_status || "backfilled"}
              WHERE id = ${row.id}
              RETURNING id
            `;
            if (!r.length) {
              summary.successfully_backfilled--;
              summary.errors++;
            }
          } catch (e) {
            summary.successfully_backfilled--;
            summary.conflicts++;
            summary.needs_review++;
            summary.errors++;
            console.error(`backfill failed for ${row.id}:`, String(e.message || e).slice(0, 200));
            await sql`UPDATE payouts SET correlation_status = 'duplicate_conflict' WHERE id = ${row.id}`.catch(() => {});
            await queueInsert("unique_violation_or_write_error", "duplicate_conflict", candidates).catch((err) => {
              console.error("queue insert failed:", err.message);
              throw err; // do not swallow
            });
          }
        }
        break;
      default:
        summary.errors++;
    }
  }

  console.log(JSON.stringify({ summary, dryRun: DRY }, null, 2));
  if (DRY) {
    console.log("\nDry-run complete (SELECT only). Apply migration 0206, review summary, then re-run with --apply.");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
