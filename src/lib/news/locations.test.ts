import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KENYA_COUNTIES, detectLocation, isLocationSlug, locationName, locationSlug } from "./locations.ts";

describe("counties", () => {
  it("lists all 47 counties with unique slugs", () => {
    assert.equal(KENYA_COUNTIES.length, 47);
    assert.equal(new Set(KENYA_COUNTIES.map(locationSlug)).size, 47);
  });
  it("builds clean slugs, including apostrophes and spaces", () => {
    assert.equal(locationSlug("Murang'a"), "muranga");
    assert.equal(locationSlug("Trans Nzoia"), "trans-nzoia");
  });
  it("accepts only real county slugs", () => {
    assert.equal(isLocationSlug("nakuru"), true);
    assert.equal(isLocationSlug("atlantis"), false);
    assert.equal(locationName("kisumu"), "Kisumu");
    assert.equal(locationName("x"), null);
  });
});

describe("detectLocation", () => {
  it("finds a county named in the title", () => {
    assert.equal(detectLocation("Floods hit Nakuru town overnight"), "nakuru");
  });
  it("finds a county named in the dek or category", () => {
    assert.equal(detectLocation("Market news", "Traders in Machakos say prices rose"), "machakos");
  });
  it("matches whole words only", () => {
    assert.equal(detectLocation("Nakurus are a thing"), null);
  });
  it("matches multi-word and apostrophe names", () => {
    assert.equal(detectLocation("Trans Nzoia farmers"), "trans-nzoia");
    assert.equal(detectLocation("Murang'a schools reopen"), "muranga");
  });
  it("returns the county mentioned first when several are named", () => {
    assert.equal(detectLocation("Kisumu and Kakamega share a road"), "kisumu");
  });
  it("returns null when no county is named", () => {
    assert.equal(detectLocation("Global markets rally"), null);
    assert.equal(detectLocation(undefined, null, ""), null);
  });
});
