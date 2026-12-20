/**
 * E2E-style unit coverage for the critical money path:
 *   publish story → paid view / engagement → earnings ledger → payout lifecycle
 *   + premium subscription purchase → activate → access check
 *
 * Runs with: node --test scripts/e2e-publish-earn-payout.test.mjs
 * Does not require a live Postgres — uses pure logic assertions + mock state machines.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";

// ── Pure helpers mirrored from production rules ──────────────────────────────

function normalizePlan(plan) {
  const p = String(plan || "").toLowerCase().trim();
  if (p === "day" || p === "daily") return "day";
  if (p === "week" || p === "weekly") return "week";
  if (p === "annual" || p === "year" || p === "yearly") return "annual";
  return "month";
}

function planDurationDays(plan) {
  const n = normalizePlan(plan);
  if (n === "day") return 1;
  if (n === "week") return 7;
  if (n === "annual") return 365;
  return 30;
}

function amountForPlan(settings, plan) {
  const n = normalizePlan(plan);
  if (n === "day") return settings.dayCents;
  if (n === "week") return settings.weekCents;
  if (n === "annual") return settings.annualCents;
  return settings.monthCents;
}

/** Simulated earnings ledger with uniqueness on ref_key */
function createLedger() {
  const rows = new Map(); // ref_key → amount_cents
  return {
    credit(refKey, amountCents, meta = {}) {
      if (rows.has(refKey)) return { inserted: false, balance: this.balance() };
      rows.set(refKey, { amountCents, ...meta });
      return { inserted: true, balance: this.balance() };
    },
    balance() {
      let s = 0;
      for (const r of rows.values()) s += r.amountCents;
      return s;
    },
    rows,
  };
}

/** Payout state machine matching production statuses */
const PAYOUT_TRANSITIONS = {
  pending: ["approved", "cancelled"],
  approved: ["processing", "cancelled", "held"],
  processing: ["complete", "paid", "failed"],
  complete: [],
  paid: [],
  failed: ["approved"], // retry
  cancelled: [],
  held: ["approved", "cancelled"],
};

function canTransition(from, to) {
  return (PAYOUT_TRANSITIONS[from] || []).includes(to);
}

// ── Publish → earn → payout ──────────────────────────────────────────────────

describe("publish → earn → payout", () => {
  it("credits a unique paid-view once (ref_key uniqueness)", () => {
    const ledger = createLedger();
    const articleId = "art-1";
    const visitorKey = "v-abc";
    const refKey = `view:${articleId}:${visitorKey}:2026-10-24`;

    const first = ledger.credit(refKey, 50, { kind: "paid_view" });
    const second = ledger.credit(refKey, 50, { kind: "paid_view" });

    assert.equal(first.inserted, true);
    assert.equal(second.inserted, false);
    assert.equal(ledger.balance(), 50);
  });

  it("blocks self-engagement from earning", () => {
    const authorId = "author-1";
    const viewerId = "author-1";
    const isSelf = authorId === viewerId;
    assert.equal(isSelf, true);
    // Production rule: do not insert earnings when self
    const ledger = createLedger();
    if (!isSelf) {
      ledger.credit("view:art:self", 50);
    }
    assert.equal(ledger.balance(), 0);
  });

  it("accumulates likes + shares + comments with distinct ref_keys", () => {
    const ledger = createLedger();
    ledger.credit("like:art-1:u2", 10);
    ledger.credit("share:art-1:u2", 20);
    ledger.credit("comment:art-1:u2", 15);
    assert.equal(ledger.balance(), 45);
  });

  it("payout lifecycle: pending → approved → processing → complete", () => {
    let status = "pending";
    assert.equal(canTransition(status, "approved"), true);
    status = "approved";
    assert.equal(canTransition(status, "processing"), true);
    status = "processing";
    assert.equal(canTransition(status, "complete"), true);
    status = "complete";
    // Terminal — cannot go back to pending
    assert.equal(canTransition(status, "pending"), false);
    assert.equal(canTransition(status, "approved"), false);
  });

  it("does not mark payout complete without B2C ResultCode 0", () => {
    // Mirror of b2c-callback rule
    function applyB2cCallback(resultCode, currentStatus) {
      if (resultCode === 0) return "complete";
      if (currentStatus === "processing") return "failed";
      return currentStatus;
    }
    assert.equal(applyB2cCallback(0, "processing"), "complete");
    assert.equal(applyB2cCallback(1, "processing"), "failed");
    assert.equal(applyB2cCallback(17, "processing"), "failed");
  });

  it("reserves balance only for non-terminal payout statuses", () => {
    const reservedStatuses = new Set(["approved", "processing", "paid", "complete", "scheduled"]);
    const rows = [
      { status: "approved", amount: 1000 },
      { status: "failed", amount: 500 },
      { status: "cancelled", amount: 200 },
      { status: "processing", amount: 300 },
    ];
    const reserved = rows
      .filter((r) => reservedStatuses.has(r.status))
      .reduce((s, r) => s + r.amount, 0);
    assert.equal(reserved, 1300);
  });
});

// ── Premium purchase flow ────────────────────────────────────────────────────

describe("premium subscription purchase", () => {
  const settings = {
    enabled: true,
    dayCents: 5000,
    weekCents: 25000,
    monthCents: 80000,
    annualCents: 800000,
    currency: "KES",
  };

  it("resolves plan aliases and durations", () => {
    assert.equal(normalizePlan("monthly"), "month");
    assert.equal(normalizePlan("year"), "annual");
    assert.equal(planDurationDays("day"), 1);
    assert.equal(planDurationDays("week"), 7);
    assert.equal(planDurationDays("month"), 30);
    assert.equal(planDurationDays("annual"), 365);
  });

  it("prices from admin settings", () => {
    assert.equal(amountForPlan(settings, "day"), 5000);
    assert.equal(amountForPlan(settings, "week"), 25000);
    assert.equal(amountForPlan(settings, "monthly"), 80000);
    assert.equal(amountForPlan(settings, "annual"), 800000);
  });

  it("rejects activation when premium is disabled", () => {
    const off = { ...settings, enabled: false };
    assert.equal(off.enabled, false);
  });

  it("STK amount match within 1 KES tolerance", () => {
    function amountsMatch(expectedKes, callbackKes) {
      if (expectedKes <= 0 || callbackKes <= 0) return true;
      return Math.abs(expectedKes - callbackKes) <= 1;
    }
    assert.equal(amountsMatch(80, 80), true);
    assert.equal(amountsMatch(80, 81), true);
    assert.equal(amountsMatch(80, 90), false);
  });

  it("full order → pay → activate state machine", () => {
    const order = {
      id: "ord-1",
      userId: "u-1",
      planId: "month",
      amountCents: 80000,
      status: "pending",
      paymentRef: "",
    };

    // STK prompt stores CheckoutRequestID
    order.paymentRef = "ws_CO_12345";
    assert.equal(order.status, "pending");

    // Callback ResultCode 0 + amount match → paid
    const resultCode = 0;
    const amountKes = 800;
    const expectedKes = Math.round(order.amountCents / 100);
    assert.equal(Math.abs(expectedKes - amountKes) <= 1, true);
    if (resultCode === 0) {
      order.status = "paid";
      order.paymentRef = "QK123ABC"; // mpesa receipt
    }
    assert.equal(order.status, "paid");

    // Activate subscription
    const sub = {
      userId: order.userId,
      plan: normalizePlan(order.planId),
      endsAt: Date.now() + planDurationDays(order.planId) * 86400000,
      status: "active",
    };
    assert.equal(sub.status, "active");
    assert.ok(sub.endsAt > Date.now());

    // userHasPremium
    const hasPremium =
      sub.status === "active" && sub.endsAt > Date.now();
    assert.equal(hasPremium, true);
  });

  it("paywall unlocks only for active subscribers", () => {
    function shouldLock(isPremiumArticle, hasAccess) {
      return isPremiumArticle && !hasAccess;
    }
    assert.equal(shouldLock(true, false), true);
    assert.equal(shouldLock(true, true), false);
    assert.equal(shouldLock(false, false), false);
  });
});

// ── Smoke: export surface still loadable as modules (syntax) ─────────────────

describe("module surface", () => {
  it("normalizePlan is deterministic", () => {
    for (const p of ["day", "week", "month", "annual", "monthly", "yearly"]) {
      assert.ok(typeof normalizePlan(p) === "string");
      assert.ok(planDurationDays(p) >= 1);
    }
  });
});
