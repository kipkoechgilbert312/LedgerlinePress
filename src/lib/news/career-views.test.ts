import test from "node:test";
import assert from "node:assert/strict";
import { cardViews } from "./career-views.ts";

test("views follow real roles", () => {
  assert.deepEqual(cardViews([]), ["seeker"]);
  assert.deepEqual(cardViews(["reader", "author"]), ["seeker"]);
  assert.deepEqual(cardViews(["reader", "employer"]), ["employer", "seeker"]);
  assert.deepEqual(cardViews(["reader", "employer", "organiser"]), ["employer", "seeker", "organiser"]);
});
