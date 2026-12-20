#!/usr/bin/env node
/**
 * Release gate. Run before every commit that goes to production:
 *   node scripts/release-gate.mjs
 * It stops at the first failing step and says which one. Nothing is committed or deployed here.
 */
import { execSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const failures = [];
const step = (name) => console.log(`\n== ${name}`);
const fail = (msg) => { failures.push(msg); console.log(`  FAIL: ${msg}`); };
const ok = (msg) => console.log(`  ok: ${msg}`);

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

step("1. Backup and leftover files under src/");
const leftovers = walk(join(root, "src")).filter((p) => /\.(bak|orig|rej)(\.|-|$)|\.bak/.test(p));
leftovers.length ? leftovers.forEach((p) => fail(`leftover file: ${relative(root, p)}`)) : ok("none");

step("2. Route files (TanStack route tree inputs)");
const routesDir = join(root, "src", "routes");
const declared = new Map();
for (const p of walk(routesDir).filter((x) => /\.(ts|tsx)$/.test(x))) {
  const src = readFileSync(p, "utf8");
  const m = src.match(/createFileRoute\(\s*"([^"]+)"\s*\)/);
  if (src.includes("createFileRoute") && !m) fail(`createFileRoute with a non-literal path: ${relative(root, p)}`);
  if (m) {
    if (!/export const Route\b/.test(src)) fail(`no 'export const Route': ${relative(root, p)}`);
    if (declared.has(m[1])) fail(`duplicate route path ${m[1]}: ${relative(root, declared.get(m[1]))} and ${relative(root, p)}`);
    else declared.set(m[1], p);
  }
}
if (!failures.some((f) => f.includes("route") || f.includes("Route"))) ok(`${declared.size} route paths, no duplicates`);

function run(label, cmd, args) {
  step(label);
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) { fail(`${label} exited with ${r.status}`); return false; }
  ok("passed");
  return true;
}

const gates = [
  ["3. Type check", "npm", ["run", "typecheck"]],
  ["4. Auth invariant", "npm", ["run", "check:auth"]],
  ["5. Tests", "npm", ["test"]],
  ["6. Production build", "npm", ["run", "build"]],
];
for (const [label, cmd, args] of gates) {
  if (!run(label, cmd, args)) break;
}

step("7. Git state");
try {
  const status = execSync("git status --porcelain", { cwd: root, encoding: "utf8" });
  const lines = status.split("\n").filter(Boolean);
  const unwanted = lines.filter((l) => /\.bak|routeTree\.gen|\.bin$|\.env|\.dev\.vars|node_modules/.test(l));
  unwanted.forEach((l) => fail(`should not be committed: ${l}`));
  console.log(`  ${lines.length} changed or untracked path(s). Review them before committing.`);
} catch {
  console.log("  (not a git checkout here; run the git steps on your machine)");
}

console.log("\n==============================");
if (failures.length) {
  console.log(`RELEASE GATE: FAILED (${failures.length} problem${failures.length === 1 ? "" : "s"})`);
  process.exit(1);
}
console.log("RELEASE GATE: PASSED. Next: git add, commit, push, then npm run deploy.");
