/**
 * Regression: Course and EventHub certificate server fns must not collide.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

describe("certificate function isolation", () => {
  it("course-learning exports issueCertificateFn", () => {
    const src = read("src/lib/news/course-learning-function.ts");
    assert.match(src, /export const issueCertificateFn\s*=/);
    assert.doesNotMatch(src, /issueEventHubCertificateFn/);
  });

  it("eventshub exports issueEventHubCertificateFn only", () => {
    const src = read("src/lib/news/eventshub-function.ts");
    assert.match(src, /export const issueEventHubCertificateFn\s*=/);
    assert.doesNotMatch(src, /export const issueCertificateFn\s*=/);
  });

  it("api-functions re-exports both under distinct names", () => {
    const src = read("src/lib/news/api-functions.ts");
    assert.match(src, /issueCertificateFn/);
    assert.match(src, /issueEventHubCertificateFn/);
    // The eventshub re-export block must use the renamed symbol
    assert.match(src, /issueEventHubCertificateFn/);
  });

  it("events dashboard uses EventHub-named function", () => {
    const src = read("src/routes/events.dashboard.tsx");
    assert.match(src, /issueEventHubCertificateFn/);
    assert.doesNotMatch(src, /[^a-zA-Z]issueCertificateFn[^a-zA-Z]/);
  });

  it("course learn route uses course issueCertificateFn", () => {
    const src = read("src/routes/courses/$slug.learn.tsx");
    assert.match(src, /issueCertificateFn/);
  });
});
