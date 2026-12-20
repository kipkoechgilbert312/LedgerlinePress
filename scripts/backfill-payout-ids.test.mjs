import { describe, it } from "node:test";
import assert from "node:assert/strict";

/** Mirror of strict labelled-only extractor */
function extractCandidates(detail) {
  const text = String(detail || "");
  const conversationIds = new Set();
  const originatorIds = new Set();
  const txIds = new Set();
  for (const m of text.matchAll(/(?:ConversationID|conversation[_ ]?id)\s*[:=]\s*([A-Za-z0-9_\-]{8,80})/gi)) {
    if (m[1]) conversationIds.add(m[1].trim());
  }
  for (const m of text.matchAll(/(?:OriginatorConversationID|originator[_ ]?(?:conversation[_ ]?)?id)\s*[:=]\s*([A-Za-z0-9_\-]{8,80})/gi)) {
    if (m[1]) originatorIds.add(m[1].trim());
  }
  for (const m of text.matchAll(/(?:TransactionID|MpesaReceipt|M-?Pesa[_ ]?Receipt|provider[_ ]?(?:tx|ref)|ReceiptNumber)\s*[:=]\s*([A-Za-z0-9_\-]{8,40})/gi)) {
    if (m[1]) txIds.add(m[1].trim());
  }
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
  if (conversationIds.length > 1 || originatorIds.length > 1 || txIds.length > 1) {
    return { action: "ambiguous" };
  }
  const candConv = conversationIds[0] || "";
  const candOrig = originatorIds[0] || "";
  const candTx = txIds[0] || "";
  if (existingConv && candConv && existingConv !== candConv) return { action: "conflict" };
  if (existingOrig && candOrig && existingOrig !== candOrig) return { action: "conflict" };
  if (existingTx && candTx && existingTx !== candTx) return { action: "conflict" };
  const updates = {};
  let fill = 0;
  if (!existingConv && candConv) { updates.conversation_id = candConv; fill++; }
  if (!existingOrig && candOrig) { updates.originator_conversation_id = candOrig; fill++; }
  if (!existingTx && candTx) { updates.provider_tx_id = candTx; fill++; }
  if (fill === 0) {
    if (existingConv || existingOrig || existingTx) return { action: "already_structured" };
    return { action: "no_identifiers" };
  }
  return { action: "backfill", updates };
}

describe("strict extractCandidates", () => {
  it("parses labelled ConversationID and TransactionID", () => {
    const d =
      "B2C OK ConversationID: AG_20241201_abc123xyz OriginatorConversationID: WS_20241201_def456 TransactionID: QGH7X9K2M1";
    const c = extractCandidates(d);
    assert.ok(c.conversationIds.includes("AG_20241201_abc123xyz"));
    assert.ok(c.originatorIds.includes("WS_20241201_def456"));
    assert.ok(c.txIds.includes("QGH7X9K2M1"));
  });

  it("returns empty for missing identifiers / free text", () => {
    const c = extractCandidates("manual payout note only AG_something");
    assert.equal(c.conversationIds.length, 0);
    assert.equal(c.txIds.length, 0);
  });

  it("does not invent from bare UUIDs", () => {
    const c = extractCandidates("ref 550e8400-e29b-41d4-a716-446655440000 done");
    assert.equal(c.conversationIds.length, 0);
  });

  it("flags multiple labelled candidates", () => {
    const d =
      "ConversationID: AG_111111111111 ConversationID: AG_222222222222";
    const c = extractCandidates(d);
    assert.ok(c.conversationIds.length >= 2);
  });
});

describe("partial structure and conflicts", () => {
  it("already structured when fields present and no new candidates", () => {
    const d = decide(
      { conversation_id: "AG_EXISTING", originator_conversation_id: "", provider_tx_id: "" },
      { conversationIds: [], originatorIds: [], txIds: [] },
    );
    assert.equal(d.action, "already_structured");
  });

  it("backfills only missing fields", () => {
    const d = decide(
      { conversation_id: "AG_EXISTING", originator_conversation_id: "", provider_tx_id: "" },
      {
        conversationIds: ["AG_EXISTING"],
        originatorIds: ["WS_NEW"],
        txIds: [],
      },
    );
    assert.equal(d.action, "backfill");
    assert.equal(d.updates.originator_conversation_id, "WS_NEW");
    assert.equal(d.updates.conversation_id, undefined);
  });

  it("detects conflict when extracted differs from existing", () => {
    const d = decide(
      { conversation_id: "AG_A", originator_conversation_id: "", provider_tx_id: "" },
      { conversationIds: ["AG_B"], originatorIds: [], txIds: [] },
    );
    assert.equal(d.action, "conflict");
  });

  it("no_identifiers when nothing labelled", () => {
    const d = decide(
      { conversation_id: "", originator_conversation_id: "", provider_tx_id: "" },
      { conversationIds: [], originatorIds: [], txIds: [] },
    );
    assert.equal(d.action, "no_identifiers");
  });
});
