import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normaliseChannel, shouldCount, MAX_COUNTED_PER_VISITOR_ARTICLE_DAY } from "./share-tracking.ts";

describe("channels", () => {
  it("accepts only known channels, case-insensitively", () => {
    assert.equal(normaliseChannel("WhatsApp"), "whatsapp");
    assert.equal(normaliseChannel("myspace"), null);
    assert.equal(normaliseChannel(""), null);
  });
});

describe("daily cap", () => {
  it("counts shares until the daily limit, then stops", () => {
    assert.equal(shouldCount(0), true);
    assert.equal(shouldCount(MAX_COUNTED_PER_VISITOR_ARTICLE_DAY - 1), true);
    assert.equal(shouldCount(MAX_COUNTED_PER_VISITOR_ARTICLE_DAY), false);
  });
});
