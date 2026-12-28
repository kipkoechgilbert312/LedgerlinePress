import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/seo-partners.ts?tss-serverfn-split
async function q(text, params = []) {
	const { getSql } = await import("./db-BOmPPaE0.js").then((n) => n.t);
	const db = await getSql();
	return db.unsafe ? db.unsafe(text, params) : db.query(text, params);
}
async function admin(context) {
	const rows = await q(`select role from profiles where user_id = $1 limit 1`, [context.userId || ""]);
	if (!["admin", "super_admin"].includes(rows[0]?.role)) throw new Error("Admins only.");
}
var partnersListFn_createServerFn_handler = createServerRpc({
	id: "4807dd2f642e9fc07ae90023a16059c37e867c94efe1d3693dd5fdb73671122e",
	name: "partnersListFn",
	filename: "src/lib/news/seo-partners.ts"
}, (opts) => partnersListFn.__executeServer(opts));
var partnersListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(partnersListFn_createServerFn_handler, async ({ context }) => {
	await admin(context);
	return {
		partners: await q(`select * from seo_partners order by name limit 200`),
		research: await q(`select * from seo_research order by id desc limit 50`)
	};
});
var partnerSaveFn_createServerFn_handler = createServerRpc({
	id: "78bc7385769e658f014b22a1067297558589d82cdd51fb09cb1161f52828a8a9",
	name: "partnerSaveFn",
	filename: "src/lib/news/seo-partners.ts"
}, (opts) => partnerSaveFn.__executeServer(opts));
var partnerSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(partnerSaveFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	if (!data.name.trim()) throw new Error("Name is required.");
	const v = [
		data.name.slice(0, 160),
		data.email.slice(0, 200),
		data.status.slice(0, 20),
		data.notes.slice(0, 2e3)
	];
	if (data.id) await q(`update seo_partners set name=$1, email=$2, status=$3, notes=$4 where id=$5`, [...v, data.id]);
	else await q(`insert into seo_partners (name,email,status,notes) values ($1,$2,$3,$4)`, v);
	return { ok: true };
});
var researchSaveFn_createServerFn_handler = createServerRpc({
	id: "57664d69fb696b37a600db0e97d37d2ea9614704bf330103becb0df7811ccadb",
	name: "researchSaveFn",
	filename: "src/lib/news/seo-partners.ts"
}, (opts) => researchSaveFn.__executeServer(opts));
var researchSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(researchSaveFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	if (!data.title.trim()) throw new Error("Title is required.");
	const v = [data.title.slice(0, 200), data.body.slice(0, 2e4)];
	if (data.id) await q(`update seo_research set title=$1, body=$2 where id=$3`, [...v, data.id]);
	else await q(`insert into seo_research (title,body) values ($1,$2)`, v);
	return { ok: true };
});
var jobFiguresFn_createServerFn_handler = createServerRpc({
	id: "1214d8cfd5ffe349658561602bb4e0ee498175f2eda8e94ff9350c12465958f4",
	name: "jobFiguresFn",
	filename: "src/lib/news/seo-partners.ts"
}, (opts) => jobFiguresFn.__executeServer(opts));
var jobFiguresFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((months) => Math.min(24, Math.max(1, Math.floor(Number(months) || 3)))).handler(jobFiguresFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	const jobs = await q(`select distinct on (j.company_id, lower(j.title)) coalesce(c.name,'Uncategorised') as category,
         j.employment_type as type, (j.salary_min > 0 or j.salary_max > 0) as paid, to_jsonb(j)->>'skills' as skills
       from jobs j left join job_categories c on c.id = j.category_id
       where j.status in ('published','closed')
         and coalesce(j.published_at, j.created_at) > now() - make_interval(months => $1::int)
       order by j.company_id, lower(j.title)`, [data]);
	const top = (values) => {
		const n = /* @__PURE__ */ new Map();
		for (const v of values) n.set(v, (n.get(v) || 0) + 1);
		return [...n].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, c]) => `${k} (${c})`).join(", ") || "none recorded";
	};
	return [
		`Job adverts on LedgerlinePress, last ${data} months: ${jobs.length} (repeat listings removed).`,
		`Categories: ${top(jobs.map((j) => j.category))}`,
		`Work types: ${top(jobs.map((j) => j.type))}`,
		`Stating pay: ${jobs.filter((j) => j.paid).length} of ${jobs.length}`,
		`Skills: ${top(jobs.flatMap((j) => String(j.skills || "").toLowerCase().split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean)))}`,
		jobs.length < 100 ? "Caution: small sample. Widen the period before drawing conclusions." : "Limit: online adverts are not the whole job market."
	].join("\n");
});
var partnerDeleteFn_createServerFn_handler = createServerRpc({
	id: "843998eff784dcddb3df42e6f166c8426e948f5d9fdf19bcbdd1aef8c7b68306",
	name: "partnerDeleteFn",
	filename: "src/lib/news/seo-partners.ts"
}, (opts) => partnerDeleteFn.__executeServer(opts));
var partnerDeleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(partnerDeleteFn_createServerFn_handler, async ({ data, context }) => {
	await admin(context);
	await q(`delete from ${data.kind === "partner" ? "seo_partners" : "seo_research"} where id = $1`, [data.id]);
	return { ok: true };
});
//#endregion
export { jobFiguresFn_createServerFn_handler, partnerDeleteFn_createServerFn_handler, partnerSaveFn_createServerFn_handler, partnersListFn_createServerFn_handler, researchSaveFn_createServerFn_handler };

//# sourceMappingURL=seo-partners-cIqRt6DL.js.map