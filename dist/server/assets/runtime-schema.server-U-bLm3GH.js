import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { a as getSql } from "./db-dGiGG_k4.js";
//#region src/lib/news/runtime-schema.server.ts
/**
* Self-applying schema for features that depend on newer columns and tables.
* Runs once per server process, before the first use. Every statement is idempotent,
* so it is safe whether or not the migrations have already been applied.
*
* The navbar pages are seeded ONCE (flag `nav_v2`). After that, anything an admin
* deletes or disables stays that way.
*/
var runtime_schema_server_exports = /* @__PURE__ */ __exportAll({ ensureRuntimeSchema: () => ensureRuntimeSchema });
var NAV_V2 = [
	[
		"For you",
		"/",
		1
	],
	[
		"Discover",
		"/discover",
		2
	],
	[
		"Community Reporters",
		"/reporters",
		3
	],
	[
		"Open Feed",
		"/open-feed",
		4
	],
	[
		"News",
		"/headlines",
		5
	],
	[
		"Business",
		"/business",
		6
	],
	[
		"Pulse",
		"/quiz",
		7
	],
	[
		"Events",
		"/events",
		8
	],
	[
		"BizConnect",
		"/directory",
		9
	],
	[
		"Hope Stories",
		"/hope",
		10
	],
	[
		"CV & Services",
		"/services",
		11
	],
	[
		"Career Advice",
		"/career-resources",
		12
	],
	[
		"Jobs",
		"/jobs",
		13
	],
	[
		"Predictions",
		"/predictions",
		14
	],
	[
		"Courses",
		"/courses",
		15
	],
	[
		"Recipes",
		"/recipes",
		16
	],
	[
		"Entertainment",
		"/entertainment",
		17
	],
	[
		"HeartBridge",
		"/heartbridge",
		18
	]
];
var ready = null;
function ensureRuntimeSchema() {
	ready ??= run().catch((err) => {
		ready = null;
		throw err;
	});
	return ready;
}
async function run() {
	const sql = await getSql();
	await sql.query(`alter table premium_services add column if not exists allow_attachments boolean not null default true`);
	await sql.query(`create table if not exists registration_gates (key text primary key, enabled boolean not null default true, updated_at timestamptz not null default now())`);
	await sql.query(`create table if not exists app_flags (key text primary key, applied_at timestamptz not null default now())`);
	await sql.query(`alter table site_nav_links add column if not exists group_key text not null default ''`);
	await sql.query(`alter table site_nav_links add column if not exists icon text not null default ''`);
	if (!(await sql.query(`select key from app_flags where key = $1`, ["nav_v3"])).length) {
		for (const [i, [label, href]] of [
			["For you", "/"],
			["Discover", "/discover"],
			["Community Reporters", "/reporters"],
			["BizConnect", "/directory"],
			["CV Builder", "/services/cv-builder"],
			["Career Advice", "/career-resources"],
			["Recipes", "/recipes"],
			["More", "/more"]
		].entries()) {
			await sql.query(`insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
         select $1, $2, $3, 'top', true, $4, 'product'
         where not exists (select 1 from site_nav_links s where s.href = $3 and s.location in ('top','both'))
         on conflict (id) do nothing`, [
				`top3-${i}`,
				label,
				href,
				i + 1
			]);
			await sql.query(`update site_nav_links set enabled = true, sort_order = $2 where href = $1 and location in ('top','both')`, [href, i + 1]);
		}
		try {
			await sql.query(`update site_chrome_settings set top_nav_enabled = true where id = 1`);
		} catch {}
		await sql.query(`insert into app_flags (key) values ($1) on conflict (key) do nothing`, ["nav_v3"]);
	}
	await sql.query(`alter table site_settings add column if not exists reader_inviter_share_percent int not null default 10`);
	await sql.query(`alter table site_settings add column if not exists reader_daily_budget_cents int not null default 0`);
	await sql.query(`alter table site_settings add column if not exists reader_pool_funded_cents bigint not null default 0`);
	await sql.query(`alter table site_settings add column if not exists reader_pool_paid_cents bigint not null default 0`);
	await sql.query(`alter table site_settings add column if not exists reader_monthly_budget_cents bigint not null default 0`);
	await sql.query(`create table if not exists reward_pool_ledger (id text primary key, kind text not null, amount_cents bigint not null, note text not null default '', created_at timestamptz not null default now())`);
	await sql.query(`alter table site_settings add column if not exists reader_rate_comment_cents int not null default 20`);
	await sql.query(`alter table site_settings add column if not exists reader_pool_share_percent int not null default 80`);
	await sql.query(`alter table site_settings add column if not exists reader_ad_revenue_percent int not null default 20`);
	await sql.query(`alter table site_settings add column if not exists reader_max_credits_per_hour int not null default 30`);
	await sql.query(`alter table site_settings add column if not exists author_pool_funded_cents bigint not null default 0`);
	await sql.query(`alter table site_settings add column if not exists author_pool_paid_cents bigint not null default 0`);
	await sql.query(`create table if not exists reward_flags (id text primary key, user_id text not null, reason text not null, status text not null default 'open', created_at timestamptz not null default now())`);
	if (!(await sql.query(`select key from app_flags where key = $1`, ["nav_v2"])).length) {
		await sql.query(`delete from site_nav_links where location = 'top' and (href in ('/more', '/account') or lower(label) = 'more')`);
		for (const [label, href, order] of NAV_V2) await sql.query(`insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
         select $1, $2, $3, 'top', true, $4, 'product'
         where not exists (select 1 from site_nav_links s where s.href = $3 and s.location = 'top')
         on conflict (id) do nothing`, [
			`top-${href.replace(/[^a-z0-9]+/gi, "-") || "root"}`,
			label,
			href,
			order
		]);
		await sql.query(`insert into app_flags (key) values ($1) on conflict (key) do nothing`, ["nav_v2"]);
	}
}
//#endregion
export { runtime_schema_server_exports as n, ensureRuntimeSchema as t };

//# sourceMappingURL=runtime-schema.server-U-bLm3GH.js.map