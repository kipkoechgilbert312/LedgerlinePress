import test from "node:test";
import assert from "node:assert/strict";
import { redirectProblem, resolveRedirect, trimSlash } from "./seo-redirect-rules.ts";

const rules = [{ from_path: "/a", to_path: "/b" }, { from_path: "/b", to_path: "/c" }];

test("chains, loops, unsafe targets and slashes", () => {
  assert.equal(resolveRedirect("/a", rules), "/c");
  assert.equal(resolveRedirect("/c", rules), "");
  assert.match(redirectProblem("/c", "/a", rules), /loop/);
  assert.match(redirectProblem("/x", "//evil.com", rules), /paths on this site/);
  assert.match(redirectProblem("/desk/seo", "/a", rules), /cannot/);
  assert.equal(redirectProblem("/x", "/a", rules), "");
  assert.equal(trimSlash("/jobs/"), "/jobs");
  assert.equal(trimSlash("/"), "/");
});
