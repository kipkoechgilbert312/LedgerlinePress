import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CODE_ALPHABET, normalizeTicketCode, ticketCodeFromBytes } from "./ticket-codes.ts";
import { qrDarkCells, qrMatrix } from "./ticket-qr.ts";

describe("ticket codes", () => {
  it("makes a grouped code of 16 characters from the safe alphabet", () => {
    const code = ticketCodeFromBytes(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    assert.match(code, /^LL-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    for (const ch of code.replace(/[LL-]/g, "")) assert.ok(CODE_ALPHABET.includes(ch) || ch === "-", ch);
  });
  it("uses all 80 bits: a change in the last byte changes the code", () => {
    const a = ticketCodeFromBytes(new Uint8Array(10));
    const b = ticketCodeFromBytes(new Uint8Array([...new Array(9).fill(0), 1]));
    assert.notEqual(a, b);
  });
  it("refuses too few random bytes", () => {
    assert.throws(() => ticketCodeFromBytes(new Uint8Array(4)));
  });
  it("normalises a typed code with or without hyphens, spaces or lower case", () => {
    assert.equal(normalizeTicketCode("ll-abcd2345efgh6789"), "LL-ABCD-2345-EFGH-6789");
    assert.equal(normalizeTicketCode(" LL ABCD 2345 EFGH 6789 "), "LL-ABCD-2345-EFGH-6789");
  });
  it("still accepts the older 10-character codes", () => {
    assert.equal(normalizeTicketCode("ll-1a2b3c4d5e"), "LL-1A2B3C4D5E");
  });
  it("rejects anything that is not a ticket code", () => {
    assert.equal(normalizeTicketCode("0000-0000"), null);
    assert.equal(normalizeTicketCode("LL-ABCD-0000-EFGH-6789"), null);
    assert.equal(normalizeTicketCode(42), null);
  });
});

describe("ticket QR codes", () => {
  it("produces a square matrix with the finder pattern in three corners", () => {
    const m = qrMatrix("LL-ABCD-2345-EFGH-6789");
    assert.equal(m.length, m[0].length);
    assert.equal((m.length - 17) % 4, 0, "QR sizes are 21, 25, 29, ...");
    for (const [r, c] of [[0, 0], [0, m.length - 7], [m.length - 7, 0]] as const) assert.equal(m[r][c], true, `finder at ${r},${c}`);
  });
  it("is deterministic for the same code", () => {
    assert.deepEqual(qrMatrix("LL-ABCD-2345-EFGH-6789"), qrMatrix("LL-ABCD-2345-EFGH-6789"));
  });
  it("adds the quiet zone when drawing", () => {
    const d = qrDarkCells("LL-ABCD-2345-EFGH-6789");
    assert.equal(d.size, qrMatrix("LL-ABCD-2345-EFGH-6789").length + 8);
    assert.ok(d.cells.length > 0 && d.cells.every(([x, y]) => x >= 4 && y >= 4));
  });
  it("refuses empty or oversize content", () => {
    assert.throws(() => qrMatrix(""));
    assert.throws(() => qrMatrix("x".repeat(200)));
  });
});

import { sanitizeQuestions, validateAnswers } from "./booking-questions.ts";
describe("booking questions", () => {
  const qs = sanitizeQuestions([
    { label: "Dietary needs", type: "text", required: true },
    { label: "T-shirt size", type: "choice", options: ["S", "M", "L", "M"], required: false },
    { label: "Broken choice", type: "choice", options: ["only one"] },
    { label: "" },
  ]);
  it("keeps valid questions, drops broken ones, and makes ids unique", () => {
    assert.equal(qs.length, 2);
    assert.deepEqual(qs.map((q) => q.id), ["dietary-needs", "t-shirt-size"]);
    assert.deepEqual(qs[1].options, ["S", "M", "L"]);
  });
  it("caps the number of questions", () => {
    assert.equal(sanitizeQuestions(Array.from({ length: 20 }, (_, i) => ({ label: `Q${i}` }))).length, 8);
  });
  it("requires a required answer, and only accepts a listed option for a choice", () => {
    const missing = validateAnswers(qs, {});
    assert.equal(missing.ok, false);
    assert.ok(!missing.ok && missing.errors["dietary-needs"]);
    const bad = validateAnswers(qs, { "dietary-needs": "none", "t-shirt-size": "XXL" });
    assert.ok(!bad.ok && bad.errors["t-shirt-size"]);
    const good = validateAnswers(qs, { "dietary-needs": "  none  ", "t-shirt-size": "L", extra: "ignored" });
    assert.deepEqual(good, { ok: true, clean: { "dietary-needs": "none", "t-shirt-size": "L" } });
  });
  it("refuses an over-long answer", () => {
    const r = validateAnswers(qs, { "dietary-needs": "x".repeat(301) });
    assert.ok(!r.ok);
  });
});
