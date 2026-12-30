import test from "node:test";
import assert from "node:assert/strict";
import { nextReading } from "./reading-mode.ts";

test("home, refresh, home cycle", () => {
  let r = nextReading(false, { type: "arrive", path: "/" });
  assert.equal(r, false); // Home
  r = nextReading(r, { type: "touch" });
  assert.equal(r, true); // Refresh
  r = nextReading(r, { type: "refreshed" });
  assert.equal(r, false); // Home again
  assert.equal(nextReading(r, { type: "arrive", path: "/category/politics" }), true);
});
