// Run before deploying: npm run check:deploy
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SECRET = /(sk_live_[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|BEGIN [A-Z ]*PRIVATE KEY-----)/;
const leaks = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|mjs|json|sql|jsonc)$/.test(name) && SECRET.test(readFileSync(p, "utf8"))) leaks.push(p);
  }
};
["src", "server", "scripts", "migrations"].forEach(walk);

let failed = leaks.length > 0;
if (failed) console.error("Possible secrets in:", leaks);
for (const cmd of ["npm run typecheck", "npm test", "npm audit --omit=dev --audit-level=high", "npm run build"]) {
  try {
    execSync(cmd, { stdio: "inherit" });
  } catch {
    console.error(`FAILED: ${cmd}`);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
