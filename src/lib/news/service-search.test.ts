import test from "node:test";
import assert from "node:assert/strict";
import { applyServiceMeta, searchServices, type ServiceEntry } from "./service-directory.ts";

const list = [{ label: "Jobs", href: "/jobs" }, { label: "Events", href: "/events" }, { label: "Recipes", href: "/recipes" }]
  .map((e) => ({ ...e, category: "Services" })) as unknown as ServiceEntry[];
const found = (q: string) => searchServices(list, q).map((e) => e.label);

test("direct, synonym, typo and no-match searches", () => {
  assert.deepEqual(found("job"), ["Jobs"]);
  assert.deepEqual(found("vacancies career"), []);
  assert.deepEqual(found("careers"), ["Jobs"]);
  assert.deepEqual(found("recpies"), ["Recipes"]);
  assert.deepEqual(found("tickets"), ["Events"]);
  assert.deepEqual(found("zzzz"), []);
});

test("admin search words, status and retired services", () => {
  const out = applyServiceMeta(list, [
    { href: "/jobs", status: "paused", keywords: "gigs" },
    { href: "/events", status: "retired", keywords: "" },
  ]);
  assert.deepEqual(searchServices(out, "gigs").map((e) => [e.label, e.status]), [["Jobs", "paused"]]);
  assert.equal(out.length, 2);
});
