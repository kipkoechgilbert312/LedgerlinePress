import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CAREER_PROMPTS, careerState, matchPrompt, type CareerFacts } from "./career-state.ts";

const base: CareerFacts = { signedIn: true, role: "subscriber", cvCount: 1, cvOrderStatuses: [], careerInterests: ["ict"], matchCount: 0 };

describe("career next-step card state", () => {
  it("shows the general prompt to anonymous visitors and claims no profile", () => {
    assert.equal(careerState({ ...base, signedIn: false, cvCount: 0 }), "anonymous");
    assert.ok(!/your profile|your cv is|your cv order/i.test(CAREER_PROMPTS.anonymous.text));
  });
  it("gives employers employer actions, never job-seeker prompts", () => {
    assert.equal(careerState({ ...base, role: "employer", cvCount: 0 }), "employer");
    assert.match(CAREER_PROMPTS.employer.href, /employer/);
  });
  it("prompts a reader with no CV to create one", () => {
    assert.equal(careerState({ ...base, cvCount: 0 }), "no_cv");
  });
  it("shows a pending CV order before anything else", () => {
    assert.equal(careerState({ ...base, cvCount: 0, cvOrderStatuses: ["paid"] }), "cv_order_pending");
    assert.equal(careerState({ ...base, cvOrderStatuses: ["in_progress"] }), "cv_order_pending");
  });
  it("points to matching jobs once the CV is completed", () => {
    assert.equal(careerState({ ...base, cvOrderStatuses: ["delivered"] }), "cv_completed");
  });
  it("asks for career interests when there are none", () => {
    assert.equal(careerState({ ...base, careerInterests: [] }), "no_career_prefs");
  });
  it("shows matches when there are some, and improve otherwise", () => {
    assert.equal(careerState({ ...base, matchCount: 4 }), "matches");
    assert.equal(careerState({ ...base, matchCount: 0 }), "cv_improve");
  });
  it("uses singular and plural counts correctly", () => {
    assert.equal(matchPrompt(1), "1 job matches your interests.");
    assert.equal(matchPrompt(3), "3 jobs match your interests.");
  });
});
