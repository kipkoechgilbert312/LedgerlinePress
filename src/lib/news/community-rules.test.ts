import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { publishDecision, validateSection, isSectionLive, sectionHasEnough, type SectionInput } from "./community-rules.ts";

const base: SectionInput = { title: "What You Need to Know", slot: "centre", layout: "feature", ranking: "featured", itemCount: 4, minItems: 2, categoryIds: ["c1"] };

describe("publishing decisions", () => {
  it("staff publish directly", () => {
    assert.equal(publishDecision({ policy: "review", isStaff: true, isVerifiedReporter: false, isVerifiedUser: false }), "publish");
  });
  it("ordinary submissions always enter moderation, never auto-publish", () => {
    for (const policy of ["open", "review"] as const) {
      assert.equal(publishDecision({ policy, isStaff: false, isVerifiedReporter: false, isVerifiedUser: false }), "review");
    }
  });
  it("verified reporters get priority review", () => {
    assert.equal(publishDecision({ policy: "review", isStaff: false, isVerifiedReporter: true, isVerifiedUser: false }), "priority_review");
  });
  it("verified-only categories reject unverified users outright", () => {
    assert.equal(publishDecision({ policy: "verified_only", isStaff: false, isVerifiedReporter: false, isVerifiedUser: false }), "reject");
    assert.equal(publishDecision({ policy: "verified_only", isStaff: false, isVerifiedReporter: false, isVerifiedUser: true }), "review");
  });
});

describe("section validation", () => {
  it("accepts a complete definition", () => {
    assert.deepEqual(validateSection(base), []);
  });
  it("reports every problem at once", () => {
    const errs = validateSection({ ...base, title: "x", itemCount: 0, minItems: 5, categoryIds: [], ranking: "most_shared" });
    assert.ok(errs.length >= 4);
  });
  it("needs categories unless ranked by featured or nearby", () => {
    assert.ok(validateSection({ ...base, ranking: "most_shared", categoryIds: [] }).length > 0);
    assert.deepEqual(validateSection({ ...base, ranking: "featured", categoryIds: [] }), []);
  });
  it("rejects an end time before the start time", () => {
    assert.ok(validateSection({ ...base, publishAt: "2026-06-10T00:00:00Z", unpublishAt: "2026-06-09T00:00:00Z" }).length > 0);
  });
});

describe("scheduling", () => {
  const now = Date.parse("2026-06-15T12:00:00Z");
  it("drafts and hidden sections are never live", () => {
    assert.equal(isSectionLive({ status: "draft" }, now), false);
    assert.equal(isSectionLive({ status: "hidden" }, now), false);
  });
  it("a scheduled section goes live at its start time", () => {
    assert.equal(isSectionLive({ status: "scheduled", publishAt: "2026-06-16T00:00:00Z" }, now), false);
    assert.equal(isSectionLive({ status: "scheduled", publishAt: "2026-06-14T00:00:00Z" }, now), true);
  });
  it("a published section stops at its end time", () => {
    assert.equal(isSectionLive({ status: "published", unpublishAt: "2026-06-14T00:00:00Z" }, now), false);
    assert.equal(isSectionLive({ status: "published", unpublishAt: "2026-06-20T00:00:00Z" }, now), true);
  });
});

describe("minimum items", () => {
  it("hides a section that has fewer items than its minimum", () => {
    assert.equal(sectionHasEnough([1], 2), false);
    assert.equal(sectionHasEnough([1, 2], 2), true);
  });
});

import { rankItems, type RankItem } from "./community-rules.ts";

const it1 = (id: string, o: Partial<RankItem> = {}): RankItem => ({
  id, createdAtMs: 1_000, featuredAtMs: null, comments: 0, shares: 0, recentViews: 0, nearby: false, ...o,
});

describe("ranking", () => {
  it("most discussed orders by comments and drops items with none", () => {
    const r = rankItems([it1("a", { comments: 2 }), it1("b", { comments: 9 }), it1("c")], "most_discussed", 5);
    assert.deepEqual(r.map((x) => x.id), ["b", "a"]);
  });
  it("most shared orders by shares only", () => {
    const r = rankItems([it1("a", { shares: 1, comments: 50 }), it1("b", { shares: 4 })], "most_shared", 5);
    assert.deepEqual(r.map((x) => x.id), ["b", "a"]);
  });
  it("rising uses views in the last 24 hours, not lifetime views", () => {
    const r = rankItems([it1("old", { recentViews: 0 }), it1("hot", { recentViews: 30 })], "rising", 5);
    assert.deepEqual(r.map((x) => x.id), ["hot"]);
  });
  it("nearby is empty without a chosen location", () => {
    assert.deepEqual(rankItems([it1("a"), it1("b")], "nearby", 5), []);
    assert.deepEqual(rankItems([it1("a", { nearby: true })], "nearby", 5).map((x) => x.id), ["a"]);
  });
  it("featured orders by when the editor featured it", () => {
    const r = rankItems([it1("a", { featuredAtMs: 10 }), it1("b", { featuredAtMs: 20 }), it1("c")], "featured", 5);
    assert.deepEqual(r.map((x) => x.id), ["b", "a"]);
  });
  it("respects the item count", () => {
    assert.equal(rankItems([it1("a"), it1("b"), it1("c")], "newest", 2).length, 2);
  });
});

import { EDITORIAL_LABELS } from "./community-rules.ts";

describe("editorial sections", () => {
  it("an editorial section must name one editor label", () => {
    assert.ok(validateSection({ ...base, ranking: "editorial", categoryIds: [], labelKey: null }).length > 0);
    assert.deepEqual(validateSection({ ...base, ranking: "editorial", categoryIds: [], labelKey: "good_news" }), []);
  });
  it("only editor-controlled labels exist", () => {
    assert.ok(EDITORIAL_LABELS.includes("good_news"));
    assert.equal((EDITORIAL_LABELS as readonly string[]).includes("auto_suggested"), false);
  });
});
