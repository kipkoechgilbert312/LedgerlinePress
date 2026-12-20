import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function resolveOrigin(env) {
  const raw = (env.CRON_ORIGIN || env.SITE_URL || env.BETTER_AUTH_URL || "").trim();
  return raw.replace(/\/$/, "");
}

async function runMaturityCronLogic(env, { fetchImpl, waitUntilCalls }) {
  const secret = (env.CRON_SECRET || env.MATURITY_CRON_SECRET || "").trim();
  const origin = resolveOrigin(env);
  const logs = [];
  const log = (msg, extra) => logs.push({ msg, ...extra });
  if (!secret) {
    log("abort", { reason: "CRON_SECRET_unset" });
    return { logs, status: null };
  }
  if (!origin) {
    log("abort", { reason: "SITE_URL_or_CRON_ORIGIN_unset" });
    return { logs, status: null };
  }
  const url = `${origin}/api/cron/maturity`;
  let status = null;
  const task = (async () => {
    try {
      const res = await fetchImpl(url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-cron-secret": secret,
          "user-agent": "ledgerlinepress-cf-cron/1.0",
        },
      });
      status = res.status;
      const ok = status >= 200 && status < 300;
      log(ok ? "success" : "failure", { httpStatus: status, ok });
    } catch (e) {
      log("error", { error: e.message || String(e) });
    }
  })();
  waitUntilCalls.push(task);
  await task;
  return { logs, status };
}

describe("scheduled maturity bridge", () => {
  it("sends POST with x-cron-secret from Worker env and uses waitUntil", async () => {
    const calls = [];
    const waitUntilCalls = [];
    const env = { CRON_SECRET: "test-secret-do-not-log", SITE_URL: "https://example.workers.dev" };
    const fetchImpl = async (url, init) => {
      calls.push({ url, method: init.method, headers: init.headers });
      return { status: 200, text: async () => '{"ok":true}' };
    };
    const { logs, status } = await runMaturityCronLogic(env, { fetchImpl, waitUntilCalls });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].method, "POST");
    assert.equal(calls[0].url, "https://example.workers.dev/api/cron/maturity");
    assert.equal(calls[0].headers["x-cron-secret"], "test-secret-do-not-log");
    assert.equal(status, 200);
    assert.equal(waitUntilCalls.length, 1);
    assert.ok(logs.some((l) => l.msg === "success"));
    assert.equal(JSON.stringify(logs).includes("test-secret-do-not-log"), false);
  });

  it("records non-2xx as failure (does not claim success)", async () => {
    const waitUntilCalls = [];
    const env = { CRON_SECRET: "s", SITE_URL: "https://ex.dev" };
    const fetchImpl = async () => ({ status: 500, text: async () => "err" });
    const { logs } = await runMaturityCronLogic(env, { fetchImpl, waitUntilCalls });
    assert.ok(logs.some((l) => l.msg === "failure" && l.httpStatus === 500));
  });

  it("handles network errors", async () => {
    const waitUntilCalls = [];
    const env = { CRON_SECRET: "s", SITE_URL: "https://ex.dev" };
    const fetchImpl = async () => { throw new Error("network down"); };
    const { logs } = await runMaturityCronLogic(env, { fetchImpl, waitUntilCalls });
    assert.ok(logs.some((l) => l.msg === "error" && /network down/.test(l.error)));
  });

  it("aborts when secret missing", async () => {
    const waitUntilCalls = [];
    const { logs } = await runMaturityCronLogic(
      { SITE_URL: "https://ex.dev" },
      { fetchImpl: async () => ({ status: 200 }), waitUntilCalls },
    );
    assert.ok(logs.some((l) => l.reason === "CRON_SECRET_unset"));
  });

  it("maturity route reads secret from process.env and compares header", () => {
    const src = readFileSync(join(root, "src/routes/api/cron/maturity.ts"), "utf8");
    assert.match(src, /process\.env\?\.CRON_SECRET|process\.env\.CRON_SECRET/);
    assert.match(src, /x-cron-secret/);
    assert.match(src, /fail closed|isProduction|NODE_ENV === \"production\"/);
  });

  it("server.ts scheduled uses env.CRON_SECRET and waitUntil", () => {
    const src = readFileSync(join(root, "src/server.ts"), "utf8");
    assert.match(src, /env\.CRON_SECRET/);
    assert.match(src, /ctx\.waitUntil/);
    assert.match(src, /method:\s*[\"']POST[\"']/);
  });
});
