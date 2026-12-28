import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PLATFORM_CARDS, platformOrder } from "./platform-order.ts";

describe("platform card order", () => {
  it("keeps every card for every role, exactly once", () => {
    for (const role of ["", "employer", "career_seeker", "author", "unknown-role", "community_reporter"]) {
      const order = platformOrder(role);
      assert.equal(order.length, PLATFORM_CARDS.length, role);
      assert.deepEqual([...order].sort(), [...PLATFORM_CARDS].sort(), role);
    }
  });
  it("an author who is also a job seeker still sees the careers card", () => {
    assert.ok(platformOrder("author").includes("career"));
  });
  it("an employer sees business first, and careers is still there", () => {
    assert.equal(platformOrder("employer")[0], "biz");
    assert.ok(platformOrder("employer").includes("career"));
  });
  it("gives the default order to signed-out visitors", () => {
    assert.deepEqual(platformOrder(null), ["career", "biz", "tech"]);
  });
});
