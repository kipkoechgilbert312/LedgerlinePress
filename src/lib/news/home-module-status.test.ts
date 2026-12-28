import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { RETAINED_HOME_MODULES } from "./home-module-status.ts";

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

const ROOT = process.cwd();
const files = walk(join(ROOT, "src")).map((p) => relative(ROOT, p).split("\\").join("/"));

describe("retained homepage modules", () => {
  for (const m of RETAINED_HOME_MODULES) {
    it(`${m.file} exists`, () => {
      assert.ok(existsSync(join(ROOT, m.file)), `${m.file} is missing`);
    });
    it(`${m.file} is imported only by its recorded importers`, () => {
      const name = m.file.replace(/^src\//, "").replace(/\.tsx?$/, "");
      const re = new RegExp(`components/${name.replace("components/", "")}["']`);
      const importers = files.filter((f) => f !== m.file && re.test(readFileSync(join(ROOT, f), "utf8")));
      for (const imp of importers) {
        assert.ok(m.allowedImporters.includes(imp), `${imp} now imports ${m.file}. Record a decision in home-module-status.ts first.`);
      }
    });
  }
  it("every module has a recorded recommendation from section 13", () => {
    for (const m of RETAINED_HOME_MODULES) assert.ok(m.recommendation.length > 20, m.file);
    assert.equal(RETAINED_HOME_MODULES.length, 12);
  });
  it("the franchise rail is the only franchise rail on the page", () => {
    const home = readFileSync(join(ROOT, "src/routes/index.tsx"), "utf8");
    assert.ok(!/<HomeFranchises\b/.test(home), "HomeFranchises must not be rendered on the homepage");
    assert.equal((home.match(/<FranchiseRail\b/g) || []).length, 1);
  });
});
