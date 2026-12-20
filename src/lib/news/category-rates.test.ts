import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyCategoryRate, rateFor, clampMultiplierBps, DEFAULT_MULTIPLIER_BPS } from "./category-rates.ts";

describe("applyCategoryRate", () => {
  it("1.0x leaves the amount unchanged", () => assert.equal(applyCategoryRate(250, 10000), 250));
  it("1.5x increases and rounds down", () => assert.equal(applyCategoryRate(101, 15000), 151));
  it("0x pays nothing", () => assert.equal(applyCategoryRate(500, 0), 0));
  it("never returns a negative or fractional amount", () => {
    assert.equal(applyCategoryRate(-50, 10000), 0);
    assert.equal(Number.isInteger(applyCategoryRate(3, 3333)), true);
  });
});

describe("rateFor", () => {
  const rates = [{ category: "food", multiplierBps: 20000, enabled: true }, { category: "news", multiplierBps: 5000, enabled: false }];
  it("uses the category rate when enabled", () => assert.equal(rateFor("food", rates), 20000));
  it("falls back to 1.0x for disabled or unknown categories", () => {
    assert.equal(rateFor("news", rates), DEFAULT_MULTIPLIER_BPS);
    assert.equal(rateFor("sport", rates), DEFAULT_MULTIPLIER_BPS);
  });
  it("clamps out-of-range values", () => {
    assert.equal(clampMultiplierBps(999999), 50000);
    assert.equal(clampMultiplierBps(-1), 0);
    assert.equal(clampMultiplierBps("abc"), DEFAULT_MULTIPLIER_BPS);
  });
});
