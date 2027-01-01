/**
 * The system context is what lets the M-Pesa callback fulfil paid orders without a
 * signed-in user. It must be visible across awaits, and must never leak outside the scope.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { inSystemContext, runAsSystem } from "./system-context.server.ts";

test("no system context outside runAsSystem", () => {
  assert.equal(inSystemContext(), false);
});

test("system context holds across awaits inside runAsSystem", async () => {
  const seen = await runAsSystem(async () => {
    await new Promise((r) => setTimeout(r, 5));
    return inSystemContext();
  });
  assert.equal(seen, true);
});

test("system context does not leak to concurrent work outside the scope", async () => {
  const inside = runAsSystem(async () => {
    await new Promise((r) => setTimeout(r, 20));
    return inSystemContext();
  });
  const outside = (async () => {
    await new Promise((r) => setTimeout(r, 5));
    return inSystemContext();
  })();
  assert.equal(await inside, true);
  assert.equal(await outside, false);
});
