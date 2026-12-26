import { a as getSql } from "./db-dKBOLXm0.js";
import { t as getSecuritySettings } from "./settings.server-Ci4G30YW.js";
import { createHash } from "node:crypto";
//#region src/lib/news/rate-limit.server.ts
/**
* Simple DB-backed rate limiter for peak traffic protection.
* Key by IP hash or user id; returns remaining quota.
*/
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function bucketHash(kind, id) {
	return createHash("sha256").update(`${kind}:${id}`).digest("hex").slice(0, 40);
}
async function checkRateLimit(opts) {
	const sql = await getSql();
	let enabled = true;
	let windowSec = 60;
	let maxReq = 120;
	const limits = await getSecuritySettings();
	try {
		const r = (await sql`
      select rate_limit_enabled, rate_limit_window_sec, rate_limit_max_requests,
             rate_limit_search_max, rate_limit_api_max
      from site_settings limit 1
    `)[0];
		if (r) {
			enabled = r.rate_limit_enabled == null ? true : flag(r.rate_limit_enabled);
			windowSec = Math.max(10, num(r.rate_limit_window_sec) || 60);
			maxReq = Math.max(10, num(r.rate_limit_max_requests) || 120);
			if (opts.kind === "search") maxReq = Math.max(5, num(r.rate_limit_search_max) || 40);
			if (opts.kind === "api") maxReq = Math.max(5, num(r.rate_limit_api_max) || 60);
			if (opts.kind === "auth") maxReq = Math.max(3, limits.authMax);
			if (opts.kind === "upload") maxReq = Math.max(3, limits.uploadMax);
			if (opts.kind === "comment") maxReq = Math.max(5, limits.commentMax);
		}
	} catch {}
	if (!enabled) return {
		allowed: true,
		remaining: maxReq,
		limit: maxReq,
		retryAfterSec: 0
	};
	const key = bucketHash(opts.kind, opts.identity || "anon");
	try {
		const rows = await sql`
      insert into rate_limit_buckets as b (bucket_key, window_start, hit_count)
      values (${key}, now(), 1)
      on conflict (bucket_key) do update set
        hit_count = case when b.window_start < now() - make_interval(secs => ${windowSec})
          then 1 else b.hit_count + 1 end,
        window_start = case when b.window_start < now() - make_interval(secs => ${windowSec})
          then now() else b.window_start end
      returning hit_count, window_start
    `;
		const hits = num(rows[0]?.hit_count);
		const elapsed = (Date.now() - new Date(String(rows[0]?.window_start)).getTime()) / 1e3;
		return {
			allowed: hits <= maxReq,
			remaining: Math.max(0, maxReq - hits),
			limit: maxReq,
			retryAfterSec: hits <= maxReq ? 0 : Math.max(1, Math.ceil(windowSec - elapsed))
		};
	} catch {
		return {
			allowed: true,
			remaining: maxReq,
			limit: maxReq,
			retryAfterSec: 0
		};
	}
}
async function assertRateLimit(kind, identity) {
	const r = await checkRateLimit({
		kind,
		identity
	});
	if (!r.allowed) throw new Error(`Too many requests. Try again in ${r.retryAfterSec}s.`);
	return r;
}
//#endregion
export { checkRateLimit as n, assertRateLimit as t };

//# sourceMappingURL=rate-limit.server-BqUkNDuP.js.map