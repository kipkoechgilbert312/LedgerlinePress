import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  communityEarningDecision, standingReasons, EARNINGS_RULES, withdrawalMessage, DEFAULT_EARNINGS_CONFIG,
  switchForKind, kindAllowed, holdAction, validateConfig, type EarningsConfig,
} from "./community-earnings-rules.ts";

const good = { active: true, banned: false, strikes: 0 };
const live = { isCommunityUpdate: true, status: "published", duplicateOf: null, openAppeals: 0 };
const cfg = (over: Partial<EarningsConfig> = {}): EarningsConfig => ({ ...DEFAULT_EARNINGS_CONFIG, ...over });

describe("eligibility", () => {
  it("allows a live, original update by a member in good standing", () => {
    assert.deepEqual(communityEarningDecision(live, good), { eligible: true, reasons: [] });
  });
  it("holds an update that is not live", () => {
    assert.equal(communityEarningDecision({ ...live, status: "pending" }, good).eligible, false);
    assert.equal(communityEarningDecision({ ...live, status: "scheduled" }, good).eligible, false);
  });
  it("holds a possible repeat and an update under appeal", () => {
    assert.equal(communityEarningDecision({ ...live, duplicateOf: "p9" }, good).eligible, false);
    assert.equal(communityEarningDecision({ ...live, openAppeals: 1 }, good).eligible, false);
  });
  it("is strict by default: one standing rejection pauses earnings", () => {
    assert.equal(EARNINGS_RULES.strikeLimit, 1);
    assert.equal(communityEarningDecision(live, { ...good, strikes: 0 }).eligible, true);
    assert.equal(communityEarningDecision(live, { ...good, strikes: 1 }).eligible, false);
  });
  it("uses an admin's strike limit when one is set", () => {
    assert.equal(communityEarningDecision(live, { ...good, strikes: 2 }, cfg({ strikeLimit: 3 })).eligible, true);
    assert.equal(communityEarningDecision(live, { ...good, strikes: 3 }, cfg({ strikeLimit: 3 })).eligible, false);
  });
  it("stops earning for inactive or restricted accounts", () => {
    assert.equal(communityEarningDecision(live, { ...good, active: false }).eligible, false);
    assert.equal(communityEarningDecision(live, { ...good, banned: true }).eligible, false);
  });
  it("leaves non-community content to the existing rules", () => {
    assert.equal(communityEarningDecision({ ...live, isCommunityUpdate: false, status: "draft" }, { ...good, banned: true }).eligible, true);
  });
  it("explains each reason, and quotes the configured window", () => {
    const reasons = standingReasons({ active: false, banned: true, strikes: 5 }, cfg({ strikeWindowDays: 45 }));
    assert.equal(reasons.length, 3);
    assert.ok(reasons[2].includes("45 days"));
  });
  it("says withdrawal needs a payment method, but earning does not", () => {
    assert.match(withdrawalMessage(false), /Add a payment method/);
    assert.match(withdrawalMessage(true), /payment method on file/);
  });
});

describe("earning switches", () => {
  it("maps credit kinds to admin switches", () => {
    assert.equal(switchForKind("view"), "views");
    assert.equal(switchForKind("social_like"), "likes");
    assert.equal(switchForKind("live_comment"), "comments");
    assert.equal(switchForKind("share"), "shares");
    assert.equal(switchForKind("social_engagement_unit"), "readership");
    assert.equal(switchForKind("reporter_approved"), null);
  });
  it("blocks a kind whose switch is off, and passes unknown kinds", () => {
    const off = cfg({ switches: { ...DEFAULT_EARNINGS_CONFIG.switches, likes: false } });
    assert.equal(kindAllowed(off, "like"), false);
    assert.equal(kindAllowed(off, "comment"), true);
    assert.equal(kindAllowed(off, "reporter_approved"), true);
  });
});

describe("held rewards", () => {
  it("forfeit never pays", () => {
    assert.equal(holdAction("forfeit", "cleared"), "forfeit");
    assert.equal(holdAction("forfeit", "overturned"), "forfeit");
  });
  it("release on overturn pays only when an appeal is overturned", () => {
    assert.equal(holdAction("release_on_overturn", "overturned"), "release");
    assert.equal(holdAction("release_on_overturn", "cleared"), "keep");
  });
  it("release when cleared pays once the update is cleared", () => {
    assert.equal(holdAction("release_when_cleared", "cleared"), "release");
    assert.equal(holdAction("release_when_cleared", "overturned"), "keep");
  });
  it("a deleted update forfeits under every policy", () => {
    for (const p of ["forfeit", "release_on_overturn", "release_when_cleared"] as const) {
      assert.equal(holdAction(p, "deleted"), "forfeit");
    }
  });
});

describe("admin settings validation", () => {
  it("accepts sensible settings and rejects bad ones", () => {
    assert.deepEqual(validateConfig(cfg()), []);
    assert.ok(validateConfig(cfg({ strikeLimit: 0 })).length > 0);
    assert.ok(validateConfig(cfg({ strikeWindowDays: 400 })).length > 0);
    assert.ok(validateConfig({ ...cfg(), heldPolicy: "pay_everyone" as any }).length > 0);
  });
});
