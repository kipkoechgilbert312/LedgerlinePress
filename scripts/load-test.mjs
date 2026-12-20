/**
 * Lightweight load probe for peak readiness checks.
 * Usage: node scripts/load-test.mjs https://example.com 50 5
 *   args: baseUrl concurrency durationSec
 */
const base = process.argv[2] || "http://127.0.0.1:8080";
const concurrency = Number(process.argv[3] || 20);
const durationSec = Number(process.argv[4] || 10);
const paths = ["/", "/spaces", "/spaces/search?q=repair", "/community", "/referrals"];

const stats = { ok: 0, fail: 0, latencies: [] };
const end = Date.now() + durationSec * 1000;

async function one() {
  while (Date.now() < end) {
    const path = paths[Math.floor(Math.random() * paths.length)];
    const t0 = Date.now();
    try {
      const res = await fetch(base.replace(/\/$/, "") + path, {
        headers: { "User-Agent": "ledgerline-load-test/1.0" },
      });
      const ms = Date.now() - t0;
      stats.latencies.push(ms);
      if (res.ok || res.status === 304) stats.ok++;
      else stats.fail++;
    } catch {
      stats.fail++;
      stats.latencies.push(Date.now() - t0);
    }
  }
}

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
}

console.log(`Load test ${base} concurrency=${concurrency} duration=${durationSec}s`);
await Promise.all(Array.from({ length: concurrency }, () => one()));
const total = stats.ok + stats.fail;
console.log(JSON.stringify({
  total,
  ok: stats.ok,
  fail: stats.fail,
  rps: total / durationSec,
  p50_ms: percentile(stats.latencies, 50),
  p95_ms: percentile(stats.latencies, 95),
  p99_ms: percentile(stats.latencies, 99),
}, null, 2));
