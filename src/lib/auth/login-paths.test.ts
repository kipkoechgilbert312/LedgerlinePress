import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { LOGIN_PATH_BY_KIND, loginPathFor } from "./login-paths.ts";

/** Maps a /login path to the route file that serves it. */
function routeFileFor(path: string): string {
  if (path === "/login") return "src/routes/login.tsx";
  return `src/routes/login/${path.replace("/login/", "")}.tsx`;
}

describe("login paths", () => {
  it("every account type maps to a login page that exists", () => {
    for (const [kind, path] of Object.entries(LOGIN_PATH_BY_KIND)) {
      assert.ok(existsSync(routeFileFor(path)), `${kind} -> ${path} has no route file`);
    }
  });
  it("covers the account types offered at registration, including the three that were missing", () => {
    for (const kind of ["open_feed", "entertainment", "event_organizer"]) {
      assert.notEqual(loginPathFor(kind), "/login", `${kind} should have its own page`);
    }
  });
  it("falls back to the main sign-in page for unknown or missing types, never to undefined", () => {
    assert.equal(loginPathFor("not-a-kind"), "/login");
    assert.equal(loginPathFor(undefined), "/login");
    assert.equal(loginPathFor(""), "/login");
    assert.equal(loginPathFor("toString"), "/login");
  });
});
