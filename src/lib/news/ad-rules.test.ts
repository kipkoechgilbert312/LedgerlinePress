import { test } from "node:test";
import assert from "node:assert";
import { isBot, deviceOf, nairobiDay } from "./ad-rules.ts";
test("delivery rules", () => {
  assert(isBot("") && isBot("Googlebot/2.1"));
  assert(!isBot("Mozilla/5.0 (Windows NT 10.0) Chrome/130"));
  assert.equal(deviceOf("Mozilla/5.0 (iPhone)"), "mobile");
  assert.equal(nairobiDay(Date.parse("2026-12-31T22:00:00Z")), "2027-01-01");
});
