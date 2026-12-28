import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mySpaceList, mySpaceTarget } from "./my-space.ts";

describe("My Space destinations", () => {
  it("sends a single-role reader straight to their saved items", () => {
    assert.equal(mySpaceTarget(["reader"]), "/bookmarks");
  });
  it("sends an employer straight to their employer dashboard", () => {
    assert.equal(mySpaceTarget(["reader", "employer"]), "/my-space");
    assert.equal(mySpaceTarget(["employer"]), "/employer/dashboard");
  });
  it("sends a multi-role account to one page listing every role", () => {
    const roles = ["reader", "author", "organiser"];
    assert.equal(mySpaceTarget(roles), "/my-space");
    assert.deepEqual(mySpaceList(roles).map((d) => d.role), ["reader", "author", "organiser"]);
  });
  it("sends a signed-out visitor (no roles) to the My Space page, which explains sign-in", () => {
    assert.equal(mySpaceTarget([]), "/my-space");
    assert.deepEqual(mySpaceList([]), []);
  });
  it("never includes a role the reader does not hold", () => {
    assert.ok(!mySpaceList(["reader"]).some((d) => d.role === "employer"));
  });
});
