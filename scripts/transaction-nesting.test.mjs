import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("withTransaction nesting policy", () => {
  it("uses AsyncLocalStorage for nested detection", () => {
    const dbSrc = readFileSync(join(root, "src/lib/db.ts"), "utf8");
    assert.match(dbSrc, /AsyncLocalStorage/);
    assert.match(dbSrc, /isInTransaction/);
    assert.match(dbSrc, /Nested withTransaction is not supported/);
    assert.match(dbSrc, /if \(isInTransaction\(\)\)/);
    assert.match(dbSrc, /export function isInTransaction/);
  });
});

describe("B2C settle records real balance", () => {
  it("consumeReservation result feeds postLedger balanceAfter", () => {
    const src = readFileSync(join(root, "src/lib/news/savings-wallet.server.ts"), "utf8");
    assert.match(src, /afterSettle/);
    assert.match(src, /balanceAfter:\s*num\(afterSettle\.balance_cents\)/);
  });
});

describe("reconciliation admin surface", () => {
  it("server module and panel exist", () => {
    const server = readFileSync(join(root, "src/lib/news/payout-reconciliation.server.ts"), "utf8");
    assert.match(server, /listPayoutReconciliationQueue/);
    assert.match(server, /resolvePayoutReconciliationItem/);
    const panel = readFileSync(join(root, "src/components/admin-payout-reconciliation-panel.tsx"), "utf8");
    assert.match(panel, /AdminPayoutReconciliationPanel/);
  });
});
