import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/seo-manager.ts?tss-serverfn-split
async function q(text, params = []) {
	const { getSql } = await import("./db-BOmPPaE0.js").then((n) => n.t);
	const db = await getSql();
	return db.unsafe ? db.unsafe(text, params) : db.query(text, params);
}
async function admin(context) {
	const rows = await q(`select role from profiles where user_id = $1 limit 1`, [context.userId || ""]);
	if (!["admin", "super_admin"].includes(rows[0]?.role)) throw new Error("Admins only.");
}
var resolveSlugRedirectFn_createServerFn_handler = createServerRpc({
	id: "3892c76d92f8f2d4de9c2970c42e8c47621dd67f8f90ebbeecb7a710b71e04a8",
	name: "resolveSlugRedirectFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => resolveSlugRedirectFn.__executeServer(opts));
var resolveSlugRedirectFn = createServerFn({ method: "GET" }).validator((slug) => String(slug).slice(0, 200)).handler(resolveSlugRedirectFn_createServerFn_handler, async ({ data }) => {
	try {
		return (await q(`select a.slug from seo_slug_redirects r join articles a on a.id::text = r.article_id
         where r.old_slug = $1 and a.status in ('approved','published') limit 1`, [data]))[0]?.slug || "";
	} catch {
		return "";
	}
});
var recordReferralFn_createServerFn_handler = createServerRpc({
	id: "132fbd39b196e8adaaa1200023360059487d3d23b819214138d8d7896048e78c",
	name: "recordReferralFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => recordReferralFn.__executeServer(opts));
var recordReferralFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordReferralFn_createServerFn_handler, async ({ data }) => {
	const source = String(data.source).toLowerCase().replace(/[^a-z0-9.-]/g, "").slice(0, 60) || "direct";
	const col = data.engaged ? "engaged" : "visits";
	try {
		await q(`insert into seo_referral_daily (article_id, source, ${col})
         select id::text, $2, 1 from articles where slug = $1 and status in ('approved','published')
         on conflict (article_id, source, day) do update set ${col} = seo_referral_daily.${col} + 1`, [String(data.slug).slice(0, 200), source]);
	} catch {}
	if (!data.engaged) try {
		const { getRequestHeader } = await import("./server-BEyVq8C3.js").then((n) => n.t);
		const ua = String(getRequestHeader("user-agent") || "");
		await q(`insert into seo_audience_daily (device, country, visits) values ($1,$2,1)
        on conflict (day, device, country) do update set visits = seo_audience_daily.visits + 1`, [/bot|crawl|spider/i.test(ua) ? "bot" : /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop", String(getRequestHeader("cf-ipcountry") || getRequestHeader("x-vercel-ip-country") || "unknown").slice(0, 7)]);
	} catch {}
	return { ok: true };
});
var seoManagerListFn_createServerFn_handler = createServerRpc({
	id: "33864b7fd15f5740def6af1d78b28352712c9e7f4dbd0619657a2791d71cd001",
	name: "seoManagerListFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => seoManagerListFn.__executeServer(opts));
var seoManagerListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((search) => String(search || "").slice(0, 100)).handler(seoManagerListFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	return {
		articles: await q(`select id::text as id, title, slug, coalesce(seo_title,'') as "seoTitle", coalesce(seo_description,'') as "seoDescription", body, published_at::text as "publishedAt"
       from articles where status in ('approved','published') and (title ilike $1 or slug ilike $1)
       order by published_at desc nulls last limit 30`, [`%${data}%`]),
		sources: await q(`select source, sum(visits)::int as visits, sum(engaged)::int as engaged from seo_referral_daily
       where day > current_date - 30 group by source order by 2 desc limit 20`),
		redirects: await q(`select r.old_slug as "from", a.slug as "to" from seo_slug_redirects r
       join articles a on a.id::text = r.article_id order by r.created_at desc limit 50`)
	};
});
var seoManagerSaveFn_createServerFn_handler = createServerRpc({
	id: "e12c4a04876d686d9a948613d98d497a5b7c64b17fedc5a112aa0e7c0d88af6d",
	name: "seoManagerSaveFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => seoManagerSaveFn.__executeServer(opts));
var seoManagerSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(seoManagerSaveFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	const slug = data.slug.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
	if (!slug) throw new Error("Slug cannot be empty.");
	const old = (await q(`select slug from articles where id::text = $1`, [data.id]))[0]?.slug;
	if (!old) throw new Error("Article not found.");
	if ((await q(`select 1 from articles where slug = $1 and id::text <> $2`, [slug, data.id])).length) throw new Error("Another article already uses that slug.");
	if (slug !== old) await q(`insert into seo_slug_redirects (old_slug, article_id) values ($1, $2)
               on conflict (old_slug) do update set article_id = excluded.article_id`, [old, data.id]);
	await q(`update articles set slug = $2, seo_title = $3, seo_description = $4 where id::text = $1`, [
		data.id,
		slug,
		data.seoTitle.trim().slice(0, 160),
		data.seoDescription.trim().slice(0, 320)
	]);
	await q(`delete from seo_slug_redirects where old_slug = $1`, [slug]);
	return { slug };
});
var seoBrokenLinksFn_createServerFn_handler = createServerRpc({
	id: "17b7ed7ea9dc241d9d0a02a66879940beafe52031730108061e579cdfe17b512",
	name: "seoBrokenLinksFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => seoBrokenLinksFn.__executeServer(opts));
var seoBrokenLinksFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(seoBrokenLinksFn_createServerFn_handler, async ({ context }) => {
	await admin(context);
	const rows = await q(`select slug, body from articles where status in ('approved','published')`);
	const known = new Set(rows.map((r) => r.slug));
	for (const r of await q(`select old_slug from seo_slug_redirects`)) known.add(r.old_slug);
	const broken = [];
	for (const r of rows) for (const m of String(r.body || "").matchAll(/\/story\/([a-z0-9-]+)/gi)) if (!known.has(m[1])) broken.push({
		page: r.slug,
		link: m[0]
	});
	return {
		checked: rows.length,
		broken: broken.slice(0, 100)
	};
});
var PRIVATE_IP = /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|22[4-9]\.|2[3-5]\d\.)/;
/** Returns "" if reachable, otherwise why not. Every redirect hop is re-checked (SSRF guard). */
async function probe(link) {
	const { resolve4 } = await import("node:dns/promises");
	let url = link;
	try {
		for (let hop = 0; hop < 4; hop++) {
			const u = new URL(url);
			const host = u.hostname.toLowerCase();
			if (!/^https?:$/.test(u.protocol) || u.port || !/\.[a-z][a-z0-9-]+$/.test(host) || /\.(local|internal|localhost)$/.test(host)) return "skipped: not a public web address";
			const ips = await resolve4(host).catch(() => []);
			if (!ips.length) return "unverified: domain did not resolve";
			if (ips.some((ip) => PRIVATE_IP.test(ip))) return "skipped: private network address";
			const res = await fetch(u, {
				redirect: "manual",
				signal: AbortSignal.timeout(6e3)
			});
			await res.body?.cancel();
			const next = res.headers.get("location");
			if (res.status >= 300 && res.status < 400 && next) {
				url = new URL(next, u).toString();
				continue;
			}
			if (res.status === 404 || res.status === 410) return `broken: ${res.status}`;
			return res.ok ? "" : `unverified: ${res.status}`;
		}
		return "unverified: too many redirects";
	} catch {
		return "unverified: no response";
	}
}
var seoExternalLinksFn_createServerFn_handler = createServerRpc({
	id: "b5a9437378a9d128ae45748204a4a40d99f39caa342e5272b077a34011942511",
	name: "seoExternalLinksFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => seoExternalLinksFn.__executeServer(opts));
var seoExternalLinksFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((offset) => Math.max(0, Math.floor(Number(offset) || 0))).handler(seoExternalLinksFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	const rows = await q(`select slug, body from articles where status in ('approved','published')`);
	const links = /* @__PURE__ */ new Map();
	for (const r of rows) for (const m of String(r.body || "").matchAll(/https?:\/\/[^\s"'<>()\[\]]+/gi)) links.set(m[0].replace(/[.,;:!?*_]+$/, ""), r.slug);
	const all = [...links.keys()].sort();
	const batch = all.slice(data, data + 10);
	const results = await Promise.all(batch.map(async (link) => ({
		link,
		page: links.get(link),
		problem: await probe(link)
	})));
	return {
		total: all.length,
		next: data + batch.length,
		problems: results.filter((r) => r.problem)
	};
});
var ruleCache = {
	at: 0,
	rows: []
};
async function loadSeoRules() {
	if (Date.now() - ruleCache.at > 6e4) try {
		ruleCache = {
			at: Date.now(),
			rows: await q(`select * from seo_page_rules`)
		};
	} catch {
		ruleCache = {
			at: Date.now(),
			rows: []
		};
	}
	return ruleCache.rows;
}
var seoRulesFn_createServerFn_handler = createServerRpc({
	id: "f464d3903e7ebf0a70b7acb17296c0be78a0b7dc3f97120a582870a8a865e393",
	name: "seoRulesFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => seoRulesFn.__executeServer(opts));
var seoRulesFn = createServerFn({ method: "GET" }).handler(seoRulesFn_createServerFn_handler, async () => loadSeoRules());
var seoPlanFn_createServerFn_handler = createServerRpc({
	id: "966c9f8c5a8027495afc66aa0553028a002879221c6fa04232f1fc68463f7691",
	name: "seoPlanFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => seoPlanFn.__executeServer(opts));
var seoPlanFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(seoPlanFn_createServerFn_handler, async ({ context }) => {
	await admin(context);
	const by = (col) => q(`select ${col} as name, sum(r.visits)::int as visits, sum(r.engaged)::int as engaged
       from seo_referral_daily r join articles a on a.id::text = r.article_id
       left join profiles p on p.user_id::text = a.author_id::text
       where r.day > current_date - 30 and r.source not in ('internal','direct') group by 1 order by 2 desc limit 10`);
	return {
		rules: await q(`select * from seo_page_rules order by path`),
		plan: await q(`select id, topic, title, due::text as due, done from seo_content_plan order by done, topic, due nulls last limit 200`),
		topics: await by("a.category"),
		audience: await Promise.all(["device", "country"].map((c) => q(`select ${c} as name, sum(visits)::int as visits from seo_audience_daily where day > current_date - 30 group by 1 order by 2 desc limit 10`).catch(() => []))),
		authors: await by("coalesce(p.handle, 'unknown')")
	};
});
var seoRuleSaveFn_createServerFn_handler = createServerRpc({
	id: "3778816f4d4ad709f1522ca22e45bac33051d07251fda0d206e434d0e90512b8",
	name: "seoRuleSaveFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => seoRuleSaveFn.__executeServer(opts));
var seoRuleSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(seoRuleSaveFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	const path = data.path.trim();
	if (path !== "*" && !path.startsWith("/")) throw new Error("Path must start with \"/\" (or be \"*\").");
	if (data.remove) await q(`delete from seo_page_rules where path = $1`, [path]);
	else await q(`insert into seo_page_rules (path, title, description, noindex) values ($1,$2,$3,$4)
      on conflict (path) do update set title = $2, description = $3, noindex = $4`, [
		path,
		data.title.slice(0, 160),
		data.description.slice(0, 320),
		path !== "*" && data.noindex
	]);
	ruleCache.at = 0;
	return { ok: true };
});
var seoPlanSaveFn_createServerFn_handler = createServerRpc({
	id: "b7b8344cb809f6a1c5ce01b60ebf253e5c1153da46ac8f51be011112567bfeda",
	name: "seoPlanSaveFn",
	filename: "src/lib/news/seo-manager.ts"
}, (opts) => seoPlanSaveFn.__executeServer(opts));
var seoPlanSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(seoPlanSaveFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	if (data.id) await q(`update seo_content_plan set done = not done where id = $1`, [data.id]);
	else if (data.topic?.trim() && data.title?.trim()) await q(`insert into seo_content_plan (topic, title, due) values ($1,$2,$3)`, [
		data.topic.trim().slice(0, 80),
		data.title.trim().slice(0, 160),
		data.due || null
	]);
	return { ok: true };
});
//#endregion
export { recordReferralFn_createServerFn_handler, resolveSlugRedirectFn_createServerFn_handler, seoBrokenLinksFn_createServerFn_handler, seoExternalLinksFn_createServerFn_handler, seoManagerListFn_createServerFn_handler, seoManagerSaveFn_createServerFn_handler, seoPlanFn_createServerFn_handler, seoPlanSaveFn_createServerFn_handler, seoRuleSaveFn_createServerFn_handler, seoRulesFn_createServerFn_handler };

//# sourceMappingURL=seo-manager-5EHg_PM3.js.map