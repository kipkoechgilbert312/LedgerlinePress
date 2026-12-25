import { a as getSql } from "./db-CnqLOFf8.js";
//#region src/lib/news/author-daily-limit.server.ts
/**
* Admin-configured daily article submission limit for authors.
* 0 or null = unlimited. Staff (admin/editor) are never limited.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
var STAFF = /* @__PURE__ */ new Set([
	"admin",
	"super_admin",
	"editor",
	"moderator"
]);
async function ensureAuthorDailyLimitColumn() {
	const sql = await getSql();
	try {
		await sql`
      alter table site_settings
      add column if not exists author_daily_article_limit int not null default 0
    `;
	} catch {
		try {
			await sql.unsafe?.("alter table site_settings add column if not exists author_daily_article_limit int not null default 0");
		} catch {}
	}
}
async function getAuthorDailyArticleLimit() {
	try {
		await ensureAuthorDailyLimitColumn();
		const n = num((await (await getSql())`
      select author_daily_article_limit from site_settings where id = 1 limit 1
    `)?.[0]?.author_daily_article_limit);
		return n < 0 ? 0 : Math.floor(n);
	} catch {
		return 0;
	}
}
/**
* Count author's article submissions created today (UTC date boundary is fine for ops;
* uses server DB `current_date`).
*/
async function countAuthorArticlesToday(userId) {
	const sql = await getSql();
	try {
		return num((await sql`
      select count(*)::int as n from articles
      where author_id = ${userId}
        and created_at::date = current_date
        and coalesce(status, '') <> 'deleted'
    `)?.[0]?.n);
	} catch {
		try {
			return num((await sql`
        select count(*)::int as n from articles
        where author_id = ${userId}
          and created_at >= date_trunc('day', now())
      `)?.[0]?.n);
		} catch {
			return 0;
		}
	}
}
async function assertAuthorDailyLimit(userId) {
	const sql = await getSql();
	let role = "author";
	try {
		role = text((await sql`select role from profiles where user_id = ${userId} limit 1`)?.[0]?.role).toLowerCase() || "author";
	} catch {}
	if (STAFF.has(role)) return {
		limit: 0,
		used: 0,
		remaining: null
	};
	const limit = await getAuthorDailyArticleLimit();
	if (!limit || limit <= 0) return {
		limit: 0,
		used: 0,
		remaining: null
	};
	const used = await countAuthorArticlesToday(userId);
	if (used >= limit) throw new Error(`Daily article limit reached (${limit} per day). You have submitted ${used} today. Try again tomorrow, or ask the desk to raise the limit.`);
	return {
		limit,
		used,
		remaining: Math.max(0, limit - used)
	};
}
//#endregion
export { assertAuthorDailyLimit, countAuthorArticlesToday, ensureAuthorDailyLimitColumn, getAuthorDailyArticleLimit };

//# sourceMappingURL=author-daily-limit.server-B4ntlnps.js.map