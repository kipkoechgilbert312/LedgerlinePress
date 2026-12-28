/**
 * Client/server boundary guard. A client component or route must not import a
 * `.server` module directly, because the build blocks it ("Import denied in client
 * environment"). Imports used only inside createServerFn handlers are removed from the
 * browser bundle, so the existing ones below are accepted. Any NEW direct import fails
 * this test, so the problem is caught before the build.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.server\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

// Existing imports the build already accepts (used only inside server handlers).
const ALLOWED = new Set([
  "src/components/admin-ai-partners-panel.tsx|@/lib/news/ai-partners.server",
  "src/components/admin-integrations-panel.tsx|@/lib/news/hr-integrations.server",
  "src/components/admin-integrations-panel.tsx|@/lib/news/platform-payments.server",
  "src/components/admin-payments-bulk-panel.tsx|@/lib/news/engagement-payments-rewards.server",
  "src/components/admin-staff-assign-panel.tsx|@/lib/news/habit-staff.server",
  "src/components/article-tip-checkout.tsx|@/lib/news/phase2-completion.server",
  "src/components/course-checkout-panel.tsx|@/lib/news/phase2-completion.server",
  "src/components/newsletter-checkout-panel.tsx|@/lib/news/phase2-completion.server",
  "src/components/service-price-display.tsx|@/lib/news/service-offers.server",
]);

describe("client/server boundary", () => {
  it("the contributions module imports only the pure helper", () => {
    const src = readFileSync("src/components/contributions-module.tsx", "utf8");
    assert.ok(!/\.server["']/.test(src));
    assert.ok(src.includes('"@/lib/news/my-contributions"'));
  });

  it("no client component or route gains a new direct import of a server module", () => {
    const roots = ["src/components", "src/routes"].map((d) => walk(d)).flat();
    const found: string[] = [];
    for (const file of roots) {
      const rel = relative(process.cwd(), file).split("\\").join("/");
      // Server API routes run on the server only; they are not part of the browser bundle.
      if (rel.startsWith("src/routes/api/") || rel.startsWith("src/routes/go/")) continue;
      const src = readFileSync(file, "utf8");
      for (const m of src.matchAll(/^import\s+(?!type\s)[^;]*?from\s+["']([^"']*\.server[^"']*)["']/gm)) {
        found.push(`${rel}|${m[1]}`);
      }
    }
    const fresh = found.filter((f) => !ALLOWED.has(f));
    assert.deepEqual(fresh, [], `new direct server imports from client code: ${fresh.join(", ")}`);
  });
});
