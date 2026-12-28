import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildServiceDirectory, categoriseService, groupServices, searchServices } from "./service-directory.ts";

describe("service directory", () => {
  it("lists each service once even when top and footer navs both carry it", () => {
    const dir = buildServiceDirectory([
      { href: "/jobs", label: "Jobs" },
      { href: "/jobs", label: "Jobs" },
    ]);
    assert.equal(dir.length, 1);
  });
  it("never lists the homepage or the More page as services", () => {
    const dir = buildServiceDirectory([
      { href: "/", label: "Home" },
      { href: "/more", label: "More" },
      { href: "/jobs", label: "Jobs" },
    ]);
    assert.deepEqual(dir.map((d) => d.href), ["/jobs"]);
  });
  it("skips links with no label or href", () => {
    assert.equal(buildServiceDirectory([{ href: "", label: "x" }, { href: "/a", label: "" }]).length, 0);
  });
  it("categorises known services and sends unknown ones to More services", () => {
    assert.equal(categoriseService("/jobs"), "Work and careers");
    assert.equal(categoriseService("/recipes"), "Lifestyle");
    assert.equal(categoriseService("/section/politics"), "News and discovery");
    assert.equal(categoriseService("/something-new"), "More services");
  });
  it("groups in fixed order and drops empty groups", () => {
    const dir = buildServiceDirectory([
      { href: "/recipes", label: "Recipes" },
      { href: "/jobs", label: "Jobs" },
    ]);
    assert.deepEqual(groupServices(dir).map((g) => g.category), ["Work and careers", "Lifestyle"]);
  });
  it("searches label, href and category case-insensitively", () => {
    const dir = buildServiceDirectory([
      { href: "/jobs", label: "Jobs" },
      { href: "/recipes", label: "Recipes" },
    ]);
    assert.deepEqual(searchServices(dir, "JOB").map((d) => d.href), ["/jobs"]);
    assert.equal(searchServices(dir, "").length, 2);
    assert.equal(searchServices(dir, "lifestyle").length, 1);
  });
});
