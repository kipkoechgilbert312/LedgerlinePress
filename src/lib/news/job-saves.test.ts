import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isJobId, MAX_SAVED_JOBS } from "./job-saves.ts";

describe("saved job ids", () => {
  it("accepts a plain job id", () => {
    assert.equal(isJobId("job-123_abc"), true);
  });
  it("rejects anything that is not a plain id", () => {
    assert.equal(isJobId("<script>"), false);
    assert.equal(isJobId("../etc"), false);
    assert.equal(isJobId(""), false);
    assert.equal(isJobId(42), false);
  });
  it("caps the number of saved jobs", () => {
    assert.equal(MAX_SAVED_JOBS, 300);
  });
});
