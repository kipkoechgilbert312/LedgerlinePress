/**
 * Simple DB-backed rate limiter for peak traffic protection.
 * Key by IP hash or user id; returns remaining quota.
 */
import { getSql } from "@/lib/db";
import { createHash } from "node:crypto";

function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  limit: number;
  retryAfterSec: number;
};

function bucketHash(kind: string, id: string) {
  return createHash("sha256").update(`${kind}:${id}`).digest("hex").slice(0, 40);
}

export async function checkRateLimit(opts: {
  kind: "global" | "search" | "api" | "auth" | "upload" | "comment";
  identity: string; // ip or user id
}): Promise<RateLimitResult> {
  const sql = await getSql();
  let enabled = true;
  let windowSec = 60;
  let maxReq = 120;
  try {
    const rows = await sql`
      select rate_limit_enabled, rate_limit_window_sec, rate_limit_max_requests,
             rate_limit_search_max, rate_limit_api_max
      from site_settings limit 1
    `;
    const r = rows[0] as any;
    if (r) {
      enabled = r.rate_limit_enabled == null ? true : flag(r.rate_limit_enabled);
      windowSec = Math.max(10, num(r.rate_limit_window_sec) || 60);
      maxReq = Math.max(10, num(r.rate_limit_max_requests) || 120);
      if (opts.kind === "search") maxReq = Math.max(5, num(r.rate_limit_search_max) || 40);
      if (opts.kind === "api") maxReq = Math.max(5, num(r.rate_limit_api_max) || 60);
      if (opts.kind === "auth") maxReq = Math.max(3, Math.min(maxReq, 20));
      if (opts.kind === "upload") maxReq = Math.max(3, Math.min(maxReq, 30));
      if (opts.kind === "comment") maxReq = Math.max(5, Math.min(maxReq, 40));
    }
  } catch {
    /* defaults */
  }
  if (!enabled) {
    return { allowed: true, remaining: maxReq, limit: maxReq, retryAfterSec: 0 };
  }

  const key = bucketHash(opts.kind, opts.identity || "anon");
  try {
    const existing = await sql`
      select window_start, hit_count from rate_limit_buckets where bucket_key = ${key}
    `;
    const now = Date.now();
    if (!existing[0]) {
      await sql`
        insert into rate_limit_buckets (bucket_key, window_start, hit_count)
        values (${key}, now(), 1)
        on conflict (bucket_key) do update set hit_count = 1, window_start = now()
      `;
      return { allowed: true, remaining: maxReq - 1, limit: maxReq, retryAfterSec: 0 };
    }
    const start = new Date(String(existing[0].window_start)).getTime();
    const elapsed = (now - start) / 1000;
    if (elapsed > windowSec) {
      await sql`
        update rate_limit_buckets set window_start = now(), hit_count = 1 where bucket_key = ${key}
      `;
      return { allowed: true, remaining: maxReq - 1, limit: maxReq, retryAfterSec: 0 };
    }
    const hits = num(existing[0].hit_count) + 1;
    if (hits > maxReq) {
      return {
        allowed: false,
        remaining: 0,
        limit: maxReq,
        retryAfterSec: Math.max(1, Math.ceil(windowSec - elapsed)),
      };
    }
    await sql`update rate_limit_buckets set hit_count = ${hits} where bucket_key = ${key}`;
    return { allowed: true, remaining: Math.max(0, maxReq - hits), limit: maxReq, retryAfterSec: 0 };
  } catch {
    // Fail open if table missing
    return { allowed: true, remaining: maxReq, limit: maxReq, retryAfterSec: 0 };
  }
}

export async function assertRateLimit(kind: "global" | "search" | "api", identity: string) {
  const r = await checkRateLimit({ kind, identity });
  if (!r.allowed) {
    throw new Error(`Too many requests. Try again in ${r.retryAfterSec}s.`);
  }
  return r;
}
