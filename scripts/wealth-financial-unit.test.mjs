/**
 * Pure unit tests for Wealth financial helpers (no DB).
 * Run: node --test scripts/wealth-financial-unit.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";

function computeMaturityInterest(principalCents, aprBps, lockMonths, interestType) {
  if (principalCents <= 0 || aprBps <= 0 || lockMonths <= 0) return 0;
  if (interestType === "none") return 0;
  return Math.round((principalCents * aprBps * lockMonths) / (10000 * 12));
}

function normalizeKePhone(raw) {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (d.startsWith("0") && d.length === 10) d = "254" + d.slice(1);
  if (d.startsWith("7") && d.length === 9) d = "254" + d;
  if (d.startsWith("2540")) d = "254" + d.slice(4);
  if (!/^2547\d{8}$/.test(d) && !/^2541\d{8}$/.test(d)) {
    throw new Error("invalid phone");
  }
  return d;
}

test("interest: 10000 KES at 8% for 12 months", () => {
  // 1_000_000 cents * 800 bps * 12 / 120000 = 80000 cents = 800 KES
  assert.equal(computeMaturityInterest(1_000_000, 800, 12, "simple"), 80_000);
});

test("interest: none type is zero", () => {
  assert.equal(computeMaturityInterest(1_000_000, 800, 12, "none"), 0);
});

test("interest: zero principal", () => {
  assert.equal(computeMaturityInterest(0, 800, 12, "simple"), 0);
});

test("phone normalize 07", () => {
  assert.equal(normalizeKePhone("0712345678"), "254712345678");
});

test("phone normalize 254", () => {
  assert.equal(normalizeKePhone("254712345678"), "254712345678");
});

test("phone reject invalid", () => {
  assert.throws(() => normalizeKePhone("123"));
});
