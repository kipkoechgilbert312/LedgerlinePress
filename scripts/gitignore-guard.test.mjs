// Guards against committing dependencies: node_modules must be ignored, and must not sit in the project folder.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

test(".gitignore ignores node_modules", () => {
  const rules = readFileSync(".gitignore", "utf8").split(/\r?\n/).map((l) => l.trim());
  assert.ok(rules.includes("node_modules/") || rules.includes("node_modules"), "add node_modules/ to .gitignore");
});

test(".gitignore keeps the lockfile and the env example trackable", () => {
  const rules = readFileSync(".gitignore", "utf8");
  assert.ok(!/^package-lock\.json$/m.test(rules), "the lockfile must be committed");
  assert.ok(rules.includes("!.env.example"), "the env example must be committed");
});

test("the project folder holds no installed dependencies", () => {
  assert.equal(existsSync("node_modules"), false, "run git rm -r --cached node_modules and delete the local folder before committing");
});
