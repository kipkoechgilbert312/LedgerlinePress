import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EXPERIENCE_LEVELS, experienceMatch, isEmployment, isExperience, parseSkills } from "./job-signals.ts";

describe("CV skills", () => {
  it("splits a CV's skills into clean, unique, lowercase names", () => {
    assert.deepEqual(parseSkills("Excel, Customer Service;  Excel\nData analysis • "), ["excel", "customer service", "data analysis"]);
  });
  it("drops empty, one-letter and overlong entries and caps the list", () => {
    assert.deepEqual(parseSkills("a, , bb"), ["bb"]);
    assert.equal(parseSkills(Array.from({ length: 80 }, (_, i) => `skill${i}`).join(",")).length, 30);
  });
  it("returns nothing for missing text", () => {
    assert.deepEqual(parseSkills(null), []);
  });
});

describe("employment and experience choices", () => {
  it("accepts only catalogue values", () => {
    assert.equal(isEmployment("full_time"), true);
    assert.equal(isEmployment("forever"), false);
    assert.equal(isExperience("senior"), true);
    assert.equal(isExperience("god-level"), false);
  });
  it("finds an experience level from the job's own wording", () => {
    assert.equal(experienceMatch("Junior accountant, graduates welcome", ["entry"]), "entry");
    assert.equal(experienceMatch("Requires 5 years in logistics", ["senior"]), "senior");
    assert.equal(experienceMatch("Requires 5 years in logistics", ["entry"]), null);
  });
  it("has the three levels the brief needs", () => {
    assert.deepEqual(EXPERIENCE_LEVELS.map((e) => e.value), ["entry", "mid", "senior"]);
  });
});
