import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/franchise.ts?tss-serverfn-split
var DDL = [
	"create table if not exists franchises (id text primary key, name text not null, slug text not null unique, description text not null default '', guidelines text not null default '', cover text not null default '', icon text not null default '', accent text not null default '#be123c', active boolean not null default true, submissions boolean not null default true, homepage boolean not null default true, sort int not null default 100, seo_title text not null default '', seo_description text not null default '', created_by text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now())",
	"alter table articles add column if not exists franchise_id text references franchises(id)",
	"alter table articles add column if not exists franchise_image text not null default ''",
	"alter table articles add column if not exists reviewed_at timestamptz",
	"create table if not exists franchise_audit (id bigserial primary key, actor text not null, action text not null, target text not null, note text not null default '', at timestamptz not null default now())",
	"insert into franchises (id,name,slug,description,icon,accent,sort) values ('fr-the-life-nobody-sees','The Life Nobody Sees','the-life-nobody-sees','Human stories','💗','#be185d',1),('fr-the-kenyan-reality-check','The Kenyan Reality Check','the-kenyan-reality-check','Money and everyday life','👛','#1d4ed8',2),('fr-nobody-told-me-this','Nobody Told Me This','nobody-told-me-this','Lessons and experiences','💡','#b45309',3),('fr-kenya-you-probably-dont-know','Kenya You Probably Don''t Know','kenya-you-probably-dont-know','Discoveries','🧭','#047857',4),('fr-the-great-kenyan-debate','The Great Kenyan Debate','the-great-kenyan-debate','Reader participation','💬','#6d28d9',5),('fr-the-business-nobody-notices','The Business Nobody Notices','the-business-nobody-notices','Business discoveries','🏪','#c2410c',6),('fr-if-we-could-turn-back-time','If We Could Turn Back Time','if-we-could-turn-back-time','Nostalgia','🕰️','#475569',7),('fr-the-opportunity-radar','The Opportunity Radar','the-opportunity-radar','Practical opportunities','🎯','#0f766e',8) on conflict do nothing",
	"alter table franchises add column if not exists archived boolean not null default false",
	"alter table articles add column if not exists franchise_publish_at timestamptz",
	"create table if not exists franchise_polls (id text primary key, question text not null, yes_label text not null, no_label text not null, active boolean not null default true, created_at timestamptz not null default now())",
	"create table if not exists franchise_votes (poll_id text not null references franchise_polls(id), user_id text not null, choice int not null, primary key (poll_id, user_id))",
	"create table if not exists franchise_rates (id int primary key, post int, view int, \"like\" int, comment int, share int, updated_at timestamptz not null default now())"
];
var ready = null;
/** Runs a query, creating and seeding the franchise tables on first use. */
async function db() {
	const { getSql } = await import("./db-CGL59xec.js").then((n) => n.t);
	const sql = await getSql();
	const run = (text, params = []) => sql.query(text, params);
	ready ??= (async () => {
		for (const s of DDL) await run(s);
	})().catch((e) => {
		ready = null;
		throw e;
	});
	await ready;
	await run(`update articles set status='approved', published_at=franchise_publish_at, franchise_publish_at=null where franchise_id is not null and status='draft' and franchise_publish_at <= now()`);
	return run;
}
async function who(userId) {
	const run = await db();
	const [p] = await run(`select role from profiles where user_id = $1`, [userId]);
	if (!p) throw new Error("Complete your profile first.");
	return {
		run,
		admin: ["admin", "super_admin"].includes(p.role),
		reviewer: [
			"admin",
			"super_admin",
			"editor"
		].includes(p.role)
	};
}
var text = (v, max) => String(v ?? "").trim().slice(0, max);
var image = (v) => /^(https:\/\/|\/)/.test(text(v, 600)) ? text(v, 600) : "";
var slugify = (v) => v.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
var PUBLIC = `a.status = 'approved' and a.published_at <= now()`;
var CARD = `a.title, a.slug, a.dek, a.franchise_image as image, a.published_at, f.name as franchise, f.accent`;
var franchiseHomeFn_createServerFn_handler = createServerRpc({
	id: "224fd5d89983fe0f791eb53bdebb3cfe0bf7f3fbf42746560cadc9aaf1527ae4",
	name: "franchiseHomeFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchiseHomeFn.__executeServer(opts));
var franchiseHomeFn = createServerFn({ method: "POST" }).handler(franchiseHomeFn_createServerFn_handler, async () => {
	const run = await db();
	return {
		franchises: await run(`select name, slug, description, cover, icon, accent from franchises where active and not archived and homepage order by sort, name`),
		stories: await run(`select ${CARD} from articles a join franchises f on f.id = a.franchise_id where ${PUBLIC} and f.active and not f.archived and f.homepage order by a.published_at desc limit 5`)
	};
});
var franchisePageFn_createServerFn_handler = createServerRpc({
	id: "2adc04fda4e40ae228c0d6f9bc4af55055d7ab5ff308b13bd2c727ededa40c12",
	name: "franchisePageFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchisePageFn.__executeServer(opts));
var franchisePageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(franchisePageFn_createServerFn_handler, async ({ data }) => {
	const run = await db();
	const [franchise] = await run(`select id, name, slug, description, cover, icon, accent, seo_title, seo_description from franchises where slug = $1 and active and not archived`, [data.slug]);
	if (!franchise) return {
		franchise: null,
		stories: []
	};
	return {
		franchise,
		stories: await run(`select ${CARD} from articles a join franchises f on f.id = a.franchise_id where ${PUBLIC} and not f.archived and f.id = $1 order by a.published_at desc limit 60`, [franchise.id])
	};
});
var franchiseDeskFn_createServerFn_handler = createServerRpc({
	id: "32c7e0e53bfb4646ad6b60d1ad04fc188413fc3abe4e9673636bbbb735cdd1f5",
	name: "franchiseDeskFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchiseDeskFn.__executeServer(opts));
var franchiseDeskFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(franchiseDeskFn_createServerFn_handler, async ({ context }) => {
	const { run, admin, reviewer } = await who(context.userId);
	const franchises = await run(`select f.*, (select count(*) from articles a where a.franchise_id = f.id and a.status = 'approved')::int as published, (select count(*) from articles a where a.franchise_id = f.id and a.status = 'pending')::int as pending from franchises f order by sort, name`);
	const mine = await run(`select a.id, a.title, a.dek, a.body, a.franchise_image as image, a.franchise_id, a.status, a.editor_note from articles a where a.author_id = $1 and a.franchise_id is not null order by a.updated_at desc limit 50`, [context.userId]);
	const queue = reviewer ? await run(`select a.id, a.title, a.dek, a.body, a.franchise_image as image, a.created_at, a.status, f.name as franchise, (select coalesce(to_jsonb(u)->>'display_name', to_jsonb(u)->>'name', u.user_id) from profiles u where u.user_id = a.author_id) as author, p.user_id as author_id from articles a join franchises f on f.id = a.franchise_id join profiles p on p.user_id = a.author_id where a.status <> 'draft' order by (a.status = 'pending') desc, a.updated_at desc limit 300`) : [];
	return {
		admin,
		reviewer,
		franchises: admin ? franchises : franchises.filter((f) => f.active && f.submissions && !f.archived),
		mine,
		queue
	};
});
var franchiseSaveFn_createServerFn_handler = createServerRpc({
	id: "a041d9c7b2e6f6bfa6ae069a9f15f99335ff556c9d06a5bf9e00652d73d8e335",
	name: "franchiseSaveFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchiseSaveFn.__executeServer(opts));
var franchiseSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(franchiseSaveFn_createServerFn_handler, async ({ data, context }) => {
	const { run, admin } = await who(context.userId);
	if (!admin) throw new Error("Only admins manage franchises.");
	const name = text(data.name, 100);
	const slug = slugify(text(data.slug, 80) || name);
	if (!name || !slug) throw new Error("Give the franchise a name.");
	const id = data.id || "fr-" + crypto.randomUUID();
	const [clash] = await run(`select id from franchises where slug = $1 and id <> $2`, [slug, id]);
	if (clash) throw new Error("Another franchise already uses that web address.");
	await run(`insert into franchises (id,name,slug,description,guidelines,cover,icon,accent,active,submissions,homepage,sort,seo_title,seo_description,created_by)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       on conflict (id) do update set name=$2, slug=$3, description=$4, guidelines=$5, cover=$6, icon=$7, accent=$8, active=$9, submissions=$10, homepage=$11, sort=$12, seo_title=$13, seo_description=$14, updated_at=now()`, [
		id,
		name,
		slug,
		text(data.description, 300),
		text(data.guidelines, 3e3),
		image(data.cover),
		text(data.icon, 8),
		/^#[0-9a-f]{6}$/i.test(data.accent) ? data.accent : "#be123c",
		!!data.active,
		!!data.submissions,
		!!data.homepage,
		Math.round(Number(data.sort) || 100),
		text(data.seo_title, 120),
		text(data.seo_description, 200),
		context.userId
	]);
	await run(`insert into franchise_audit (actor, action, target) values ($1, 'save_franchise', $2)`, [context.userId, id]);
	return { ok: true };
});
var franchiseStoryFn_createServerFn_handler = createServerRpc({
	id: "51dba009cb716dd2245d0c495ff23c39b6d564fcd07d6b362d597dc75852a566",
	name: "franchiseStoryFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchiseStoryFn.__executeServer(opts));
var franchiseStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(franchiseStoryFn_createServerFn_handler, async ({ data, context }) => {
	const { run, admin } = await who(context.userId);
	const title = text(data.title, 180), dek = text(data.dek, 300), body = text(data.body, 6e4);
	if (title.length < 8 || body.length < 200) throw new Error("Add a headline (8+ characters) and a story of at least 200 characters.");
	const [f] = await run(`select active, submissions, archived from franchises where id = $1`, [data.franchise_id]);
	if (!f || !admin && !(f.active && f.submissions && !f.archived)) throw new Error("That franchise is not accepting stories. Choose another or contact an editor.");
	const when = data.intent === "schedule" ? Date.parse(data.publish_at) : NaN;
	if (data.intent === "schedule" && (!admin || !(when > Date.now()))) throw new Error("Choose a future date and time.");
	const status = data.intent === "draft" || data.intent === "schedule" ? "draft" : admin ? "approved" : "pending";
	const values = [
		data.franchise_id,
		title,
		dek,
		body,
		image(data.image),
		status,
		Math.max(1, Math.round(body.split(/\s+/).length / 220))
	];
	let id = data.id;
	if (id) {
		if (!(await run(`update articles set franchise_id=$1, title=$2, dek=$3, body=$4, franchise_image=$5, status=$6, minutes=$7, updated_at=now(), published_at = case when $6 = 'approved' then now() end
         where id=$8 and author_id=$9 and franchise_id is not null and status in ('draft','revision','rejected') returning id`, [
			...values,
			id,
			context.userId
		])).length) throw new Error("This story can no longer be edited.");
	} else {
		const [{ n }] = await run(`select count(*)::int as n from articles where author_id = $1 and created_at > now() - interval '1 hour'`, [context.userId]);
		if (!admin && n >= 10) throw new Error("Too many stories in one hour. Try again later.");
		id = crypto.randomUUID();
		await run(`insert into articles (franchise_id,title,dek,body,franchise_image,status,minutes,id,author_id,slug,category,published_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'culture', case when $6 = 'approved' then now() end)`, [
			...values,
			id,
			context.userId,
			slugify(title) + "-" + id.slice(0, 6)
		]);
	}
	await run(`update articles set franchise_publish_at = $2 where id = $1`, [id, data.intent === "schedule" ? new Date(when) : null]);
	await run(`insert into franchise_audit (actor, action, target) values ($1, $2, $3)`, [
		context.userId,
		"story_" + status,
		id
	]);
	return { status };
});
var franchiseReviewFn_createServerFn_handler = createServerRpc({
	id: "d48c736347209a18a50c0fa8476928a240c52f2d70e13fc982674ca762efbfe0",
	name: "franchiseReviewFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchiseReviewFn.__executeServer(opts));
var franchiseReviewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(franchiseReviewFn_createServerFn_handler, async ({ data, context }) => {
	const { run, reviewer } = await who(context.userId);
	if (!reviewer) throw new Error("Only editors and admins can review.");
	if (![
		"approved",
		"revision",
		"rejected"
	].includes(data.decision)) throw new Error("Unknown decision.");
	const note = text(data.note, 1e3);
	if (data.decision === "revision" && !note) throw new Error("Tell the author what to change.");
	if (!(await run(`update articles set status=$1, editor_note=$2, editor_id=$3, monetized = ($1 = 'approved'), reviewed_at=now(), updated_at=now(), published_at = case when $1 = 'approved' then now() end where id=$4 and franchise_id is not null and status='pending' returning id`, [
		data.decision,
		note,
		context.userId,
		data.id
	])).length) throw new Error("This story is no longer waiting for review.");
	await run(`insert into franchise_audit (actor, action, target, note) values ($1, $2, $3, $4)`, [
		context.userId,
		"review_" + data.decision,
		data.id,
		note
	]);
	if (data.decision === "approved") await (await import("./store.server-DR0IVumt.js").then((n) => n.R)).payFranchisePost(data.id);
	return { ok: true };
});
var franchiseArchiveFn_createServerFn_handler = createServerRpc({
	id: "f5c059a73bd739dfa4b7625e39c144eaf1cb0be1001c7564660a490179f95b0a",
	name: "franchiseArchiveFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchiseArchiveFn.__executeServer(opts));
var franchiseArchiveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(franchiseArchiveFn_createServerFn_handler, async ({ data, context }) => {
	const { run, admin } = await who(context.userId);
	if (!admin) throw new Error("Only admins archive franchises.");
	await run(`update franchises set archived = $2, updated_at = now() where id = $1`, [data.id, !!data.archived]);
	await run(`insert into franchise_audit (actor, action, target) values ($1, $2, $3)`, [
		context.userId,
		data.archived ? "archive" : "restore",
		data.id
	]);
	return { ok: true };
});
var POLL = `select p.id, p.question, p.yes_label, p.no_label,
  (select count(*) from franchise_votes v where v.poll_id = p.id and v.choice = 1)::int as yes,
  (select count(*) from franchise_votes v where v.poll_id = p.id and v.choice = 2)::int as no
  from franchise_polls p where p.active order by p.created_at desc limit 1`;
var debateFn_createServerFn_handler = createServerRpc({
	id: "dd0bfc7738d85c646b840b3ba24f4b5a0e1295c9ef5de2097abd08b94d2d9e56",
	name: "debateFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => debateFn.__executeServer(opts));
var debateFn = createServerFn({ method: "POST" }).handler(debateFn_createServerFn_handler, async () => (await (await db())(POLL))[0] || null);
var debateVoteFn_createServerFn_handler = createServerRpc({
	id: "414a41ef51ee8c40e682326e9e1cbc681e1233a70923edb5237e4001aa4306f9",
	name: "debateVoteFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => debateVoteFn.__executeServer(opts));
var debateVoteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(debateVoteFn_createServerFn_handler, async ({ data, context }) => {
	const { run } = await who(context.userId);
	const [open] = await run(`select id from franchise_polls where id = $1 and active`, [data.id]);
	if (!open || ![1, 2].includes(data.choice)) throw new Error("This debate is closed.");
	await run(`insert into franchise_votes (poll_id, user_id, choice) values ($1, $2, $3) on conflict do nothing`, [
		data.id,
		context.userId,
		data.choice
	]);
	return (await run(POLL))[0];
});
var debateSaveFn_createServerFn_handler = createServerRpc({
	id: "05560b47c6f779b1bd1a09e8c1476396e58155de0ebb824cdf2ba8b2124a1e1a",
	name: "debateSaveFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => debateSaveFn.__executeServer(opts));
var debateSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(debateSaveFn_createServerFn_handler, async ({ data, context }) => {
	const { run, admin } = await who(context.userId);
	if (!admin) throw new Error("Only admins start debates.");
	const q = text(data.question, 200);
	await run(`update franchise_polls set active = false where active`);
	if (q) await run(`insert into franchise_polls (id, question, yes_label, no_label) values ($1, $2, $3, $4)`, [
		crypto.randomUUID(),
		q,
		text(data.yes, 80) || "Yes",
		text(data.no, 80) || "No"
	]);
	return { ok: true };
});
var KINDS = [
	"post",
	"view",
	"like",
	"comment",
	"share"
];
/** Normal and franchise rewards side by side. Unset franchise rates are double the normal rate. */
async function rateRows(run) {
	const [s] = await run(`select * from site_settings where id = 1`);
	const [r] = await run(`select * from franchise_rates where id = 1`);
	return KINDS.map((kind) => {
		const normal = Number(s?.[`rate_${kind}_cents`] || 0);
		return {
			kind,
			normal,
			franchise: Math.max(normal, Number(r?.[kind] ?? normal * 2))
		};
	});
}
var franchiseRatesFn_createServerFn_handler = createServerRpc({
	id: "e14fadb3222b7394caffd797dc3dd5bafed928f8fc918faf17093b794111d201",
	name: "franchiseRatesFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchiseRatesFn.__executeServer(opts));
var franchiseRatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(franchiseRatesFn_createServerFn_handler, async ({ context }) => {
	const { run, admin } = await who(context.userId);
	return {
		admin,
		rows: await rateRows(run)
	};
});
var franchiseRatesSaveFn_createServerFn_handler = createServerRpc({
	id: "7f2c2ec336ac28318775d3ba88c276f035c4ee812869959c7a3e0d54551b3f22",
	name: "franchiseRatesSaveFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => franchiseRatesSaveFn.__executeServer(opts));
var franchiseRatesSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(franchiseRatesSaveFn_createServerFn_handler, async ({ data, context }) => {
	const { run, admin } = await who(context.userId);
	if (!admin) throw new Error("Only admins set rates.");
	const values = (await rateRows(run)).map(({ kind, normal }) => {
		const v = Math.round(Number(data[kind]));
		if (!Number.isFinite(v) || v < normal || v > 1e7) throw new Error(`The franchise ${kind} rate cannot be below the normal rate.`);
		return v;
	});
	await run(`insert into franchise_rates (id, post, view, "like", comment, share) values (1, $1, $2, $3, $4, $5)
       on conflict (id) do update set post=$1, view=$2, "like"=$3, comment=$4, share=$5, updated_at=now()`, values);
	await run(`insert into franchise_audit (actor, action, target, note) values ($1, 'rates', 'franchise', $2)`, [context.userId, values.join(",")]);
	return {
		admin,
		rows: await rateRows(run)
	};
});
var listAllFranchisesFn_createServerFn_handler = createServerRpc({
	id: "528f951f1c9800161e2e3015ab28de551c51ca134b0125af994baafb2d46d36a",
	name: "listAllFranchisesFn",
	filename: "src/lib/news/franchise.ts"
}, (opts) => listAllFranchisesFn.__executeServer(opts));
var listAllFranchisesFn = createServerFn({ method: "GET" }).handler(listAllFranchisesFn_createServerFn_handler, async () => {
	return (await db())(`select name, slug, description, cover, icon, accent from franchises where active and not archived order by sort, name`);
});
//#endregion
export { debateFn_createServerFn_handler, debateSaveFn_createServerFn_handler, debateVoteFn_createServerFn_handler, franchiseArchiveFn_createServerFn_handler, franchiseDeskFn_createServerFn_handler, franchiseHomeFn_createServerFn_handler, franchisePageFn_createServerFn_handler, franchiseRatesFn_createServerFn_handler, franchiseRatesSaveFn_createServerFn_handler, franchiseReviewFn_createServerFn_handler, franchiseSaveFn_createServerFn_handler, franchiseStoryFn_createServerFn_handler, listAllFranchisesFn_createServerFn_handler };

//# sourceMappingURL=franchise-BMBC7tDw.js.map