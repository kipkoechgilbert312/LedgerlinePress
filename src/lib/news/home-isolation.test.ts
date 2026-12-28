/**
 * Privacy and cache-isolation guards (strategy sections 10, 14 and 16). These read
 * the source and fail the build if a personal path is added to the shared cache,
 * or if a per-user server function skips the verified-user middleware.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

describe("shared homepage cache stays public", () => {
  it("the shared homepage data never reads a user or personal preferences", () => {
    for (const f of ["src/lib/news/home-function.ts", "src/lib/news/home-cache.server.ts", "src/lib/news/store.server.ts"]) {
      const src = read(f);
      assert.ok(!/home-prefs|use-home-prefs|my-contributions|contributions/.test(src), `${f} must not reference personal modules`);
    }
  });
});

describe("every per-user server function is authenticated", () => {
  const files = [
    "src/lib/news/home-prefs-function.ts",
    "src/lib/news/my-contributions-function.ts",
    "src/lib/news/homepage-preview-function.ts",
  ];
  for (const f of files) {
    it(`${f}: each createServerFn uses authMiddleware`, () => {
      const blocks = read(f).split("createServerFn(").slice(1);
      assert.ok(blocks.length > 0, "expected server functions");
      for (const b of blocks) {
        assert.ok(b.slice(0, 200).includes("authMiddleware"), `a server function in ${f} skips authMiddleware`);
      }
    });
  }
});

describe("every per-user query is scoped to the caller", () => {
  it("home-prefs.server.ts: each query filters by user_id", () => {
    const src = read("src/lib/news/home-prefs.server.ts");
    const queries = src.split("sql`").slice(1);
    assert.ok(queries.length >= 5);
    for (const q of queries) {
      const body = q.slice(0, q.indexOf("`"));
      // Reads and deletes filter on user_id; inserts write the owner's id into the row.
      const scoped = /user_id\s*=\s*\$\{userId\}/.test(body) || (/^\s*insert into/.test(body) && body.includes("${userId}"));
      assert.ok(scoped, `query without user scope: ${body.slice(0, 80)}`);
    }
  });
  it("my-contributions.server.ts: each query is scoped to the caller", () => {
    const src = read("src/lib/news/my-contributions.server.ts");
    const queries = src.split("sql`").slice(1);
    assert.ok(queries.length >= 3);
    for (const q of queries) {
      const body = q.slice(0, q.indexOf("`"));
      assert.ok(/(user_id|author_id)\s*=\s*\$\{userId\}/.test(body), `query without owner scope: ${body.slice(0, 80)}`);
    }
  });
  it("the admin preview never writes", () => {
    const src = read("src/lib/news/homepage-preview.server.ts");
    assert.ok(!/insert into|update |delete from/i.test(src), "admin preview must be read-only");
  });
});

describe("the preview and personal modules never touch the cache", () => {
  it("preferences are not stored in the page cache", () => {
    const src = read("src/lib/news/home-prefs.server.ts");
    assert.ok(!/cached\(|page-cache|home-cache/.test(src));
  });
});
