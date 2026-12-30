import test from "node:test";
import assert from "node:assert/strict";
import { feedFor } from "./feed-rules.ts";

test("refresh works on every reading page, including new categories", () => {
  for (const p of ["/", "/jobs", "/jobs/driver", "/events", "/event/expo", "/eventshub", "/category/politics",
    "/category/entertainment", "/category/added-next-year", "/section/jobs", "/story/x", "/recipes", "/about", "/open-feed"])
    assert.equal(feedFor(p).canRefresh, true, p);
  for (const p of ["/desk/seo", "/login", "/events/dashboard", "/my-space", "/author/compose", "/reporters/new"])
    assert.equal(feedFor(p).canRefresh, false, p);
});

test("extra stories", () => {
  assert.equal(feedFor("/category/politics").category, "politics");
  assert.equal(feedFor("/story/x").endless, true);
  assert.equal(feedFor("/events").endless, false);
});
