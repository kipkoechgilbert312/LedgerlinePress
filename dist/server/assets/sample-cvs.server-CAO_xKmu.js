import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { n as renderPremiumCvHtml } from "./cv-templates-CBoofr4D.js";
//#region src/lib/news/sample-cvs.server.ts
/**
* Sample CVs gallery — admin & employers publish examples shown on /jobs.
* Rendered with the same premium templates as the paid CV builder.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
var SAMPLE_CV_CATEGORIES = [
	{
		key: "health",
		label: "Health CV"
	},
	{
		key: "it",
		label: "IT CV"
	},
	{
		key: "finance",
		label: "Finance CV"
	},
	{
		key: "sales",
		label: "Sales CV"
	},
	{
		key: "hr",
		label: "HR CV"
	},
	{
		key: "education",
		label: "Education CV"
	},
	{
		key: "engineering",
		label: "Engineering CV"
	},
	{
		key: "marketing",
		label: "Marketing CV"
	},
	{
		key: "legal",
		label: "Legal CV"
	},
	{
		key: "hospitality",
		label: "Hospitality CV"
	},
	{
		key: "media",
		label: "Media & Journalism CV"
	},
	{
		key: "general",
		label: "General professional"
	}
];
async function ensure() {
	await (await getSql())`
    create table if not exists sample_cvs (
      id text primary key,
      title text not null,
      category text not null default 'general',
      summary text not null default '',
      guidance text not null default '',
      template_id text not null default 'executive',
      payload jsonb not null default '{}'::jsonb,
      status text not null default 'draft',
      published_by text,
      publisher_role text not null default 'admin',
      company_name text not null default '',
      sort_order int not null default 0,
      published_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `.catch(() => null);
}
function mapRow(r) {
	let payload = r.payload;
	if (typeof payload === "string") try {
		payload = JSON.parse(payload);
	} catch {
		payload = {};
	}
	return {
		id: text(r.id),
		title: text(r.title),
		category: text(r.category) || "general",
		summary: text(r.summary),
		guidance: text(r.guidance),
		templateId: text(r.template_id) || "executive",
		payload: payload || {},
		status: text(r.status) || "draft",
		publishedBy: r.published_by ? text(r.published_by) : null,
		publisherRole: text(r.publisher_role) || "admin",
		companyName: text(r.company_name),
		sortOrder: num(r.sort_order),
		publishedAt: r.published_at ? String(r.published_at) : null,
		createdAt: r.created_at ? String(r.created_at) : ""
	};
}
async function actorContext(userId) {
	const r = (await (await getSql())`
    select role, job_role, account_type, company_name, display_name
    from profiles where user_id = ${userId} limit 1
  `)[0] || {};
	const role = text(r.role);
	const jobRole = text(r.job_role);
	const accountType = text(r.account_type);
	const isAdmin = [
		"admin",
		"super_admin",
		"editor"
	].includes(role);
	const isEmployer = role === "employer" || jobRole === "employer" || accountType === "employer";
	return {
		isAdmin,
		isEmployer,
		canPublish: isAdmin || isEmployer,
		companyName: text(r.company_name) || text(r.display_name),
		role: isAdmin ? "admin" : isEmployer ? "employer" : role
	};
}
async function listPublishedSampleCvs(category) {
	await ensure();
	const sql = await getSql();
	const cat = text(category);
	return (cat ? await sql`
        select * from sample_cvs
        where status = 'published'
          and lower(category) = lower(${cat})
        order by sort_order asc, published_at desc nulls last
        limit 60
      ` : await sql`
        select * from sample_cvs
        where status = 'published'
        order by sort_order asc, published_at desc nulls last
        limit 60
      `).map(mapRow);
}
async function listAllSampleCvs(actorId) {
	await ensure();
	const ctx = await actorContext(actorId);
	if (!ctx.canPublish) throw new Error("Only admins and employers can manage sample CVs");
	const sql = await getSql();
	if (ctx.isAdmin) return (await sql`select * from sample_cvs order by updated_at desc limit 200`).map(mapRow);
	return (await sql`
    select * from sample_cvs
    where published_by = ${actorId}
    order by updated_at desc
    limit 100
  `).map(mapRow);
}
async function saveSampleCv(actorId, input) {
	await ensure();
	const ctx = await actorContext(actorId);
	if (!ctx.canPublish) throw new Error("Only admins and employers can publish sample CVs");
	const sql = await getSql();
	const id = text(input.id) || crypto.randomUUID();
	const status = text(input.status) || "draft";
	if (status === "published" && !ctx.canPublish) throw new Error("Not allowed to publish");
	const existing = await sql`select published_by from sample_cvs where id = ${id} limit 1`;
	if (existing[0] && !ctx.isAdmin && text(existing[0].published_by) !== actorId) throw new Error("You can only edit your own sample CVs");
	const publishedAt = status === "published" ? (/* @__PURE__ */ new Date()).toISOString() : null;
	await sql`
    insert into sample_cvs (
      id, title, category, summary, guidance, template_id, payload, status,
      published_by, publisher_role, company_name, sort_order, published_at, updated_at
    ) values (
      ${id},
      ${text(input.title).slice(0, 160)},
      ${text(input.category).slice(0, 40) || "general"},
      ${text(input.summary).slice(0, 2e3)},
      ${text(input.guidance).slice(0, 4e3)},
      ${text(input.templateId) || "executive"},
      ${JSON.stringify(input.payload || {})}::jsonb,
      ${status},
      ${actorId},
      ${ctx.role},
      ${ctx.companyName.slice(0, 120)},
      ${num(input.sortOrder)},
      ${publishedAt},
      now()
    )
    on conflict (id) do update set
      title = excluded.title,
      category = excluded.category,
      summary = excluded.summary,
      guidance = excluded.guidance,
      template_id = excluded.template_id,
      payload = excluded.payload,
      status = excluded.status,
      sort_order = excluded.sort_order,
      published_at = case when excluded.status = 'published' then coalesce(sample_cvs.published_at, now()) else sample_cvs.published_at end,
      company_name = excluded.company_name,
      updated_at = now()
  `;
	return mapRow((await sql`select * from sample_cvs where id = ${id}`)[0]);
}
async function deleteSampleCv(actorId, id) {
	const ctx = await actorContext(actorId);
	if (!ctx.canPublish) throw new Error("Not allowed");
	const sql = await getSql();
	if (ctx.isAdmin) await sql`delete from sample_cvs where id = ${id}`;
	else await sql`delete from sample_cvs where id = ${id} and published_by = ${actorId}`;
	return "Deleted";
}
function renderSampleCvHtml(sample, locked = true) {
	return renderPremiumCvHtml({
		...sample.payload,
		templateId: sample.templateId
	}, {
		locked,
		templateId: sample.templateId
	});
}
async function ensureCategories() {
	const sql = await getSql();
	await sql`
    create table if not exists sample_cv_categories (
      id text primary key,
      key text not null unique,
      label text not null,
      sort_order int not null default 0,
      active boolean not null default true,
      created_at timestamptz not null default now()
    )
  `.catch(() => null);
	await sql`
    insert into sample_cv_categories (id, key, label, sort_order) values
      ('sc-health', 'health', 'Health CV', 1),
      ('sc-it', 'it', 'IT CV', 2),
      ('sc-finance', 'finance', 'Finance CV', 3),
      ('sc-sales', 'sales', 'Sales CV', 4),
      ('sc-hr', 'hr', 'HR CV', 5),
      ('sc-education', 'education', 'Education CV', 6),
      ('sc-engineering', 'engineering', 'Engineering CV', 7),
      ('sc-marketing', 'marketing', 'Marketing CV', 8),
      ('sc-legal', 'legal', 'Legal CV', 9),
      ('sc-hospitality', 'hospitality', 'Hospitality CV', 10),
      ('sc-media', 'media', 'Media & Journalism CV', 11),
      ('sc-general', 'general', 'General professional', 12)
    on conflict (key) do nothing
  `.catch(() => null);
}
async function listSampleCvCategories(activeOnly = false) {
	await ensureCategories();
	const sql = await getSql();
	return (activeOnly ? await sql`select * from sample_cv_categories where active = true order by sort_order asc, label asc` : await sql`select * from sample_cv_categories order by sort_order asc, label asc`).map((r) => ({
		id: text(r.id),
		key: text(r.key),
		label: text(r.label),
		sortOrder: num(r.sort_order),
		active: r.active !== false && r.active !== "f"
	}));
}
async function saveSampleCvCategory(actorId, input) {
	if (!(await actorContext(actorId)).isAdmin) throw new Error("Only admins can manage CV categories");
	await ensureCategories();
	await (await getSql())`
    insert into sample_cv_categories (id, key, label, sort_order, active)
    values (${text(input.id) || crypto.randomUUID()}, ${text(input.key).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40) || "general"}, ${text(input.label).slice(0, 80)}, ${num(input.sortOrder)}, ${input.active !== false})
    on conflict (key) do update set
      label = excluded.label,
      sort_order = excluded.sort_order,
      active = excluded.active
  `;
	return listSampleCvCategories(false);
}
async function deleteSampleCvCategory(actorId, idOrKey) {
	if (!(await actorContext(actorId)).isAdmin) throw new Error("Only admins can delete CV categories");
	await (await getSql())`delete from sample_cv_categories where id = ${idOrKey} or key = ${idOrKey}`;
	return listSampleCvCategories(false);
}
createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("51d479f2d6f99e08221670fcd8cfddfe40fe6522275ed4d2ee93aa691aa1d760"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("44c9dd7fd0f860785861e8bc31bf31d6dc620afaca71adc9885cbf6fe1597926"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("06a7e3b49978dda8c277fc7264dda73ac2a40794c55946f92ac8c68895a3cf5a"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5b56e5c46254ae83b2b3e9ed658fbab1cb6f1b52b823d8c42e33e0154c07c27c"));
createServerFn({ method: "GET" }).handler(createSsrRpc("b934e613d87f44bf376fcfcf260bb870d458b10c5662d46e58af92df6d319bab"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f8c6cc859800db55761282d0f96647bae143aceb5c114e79e5480947589e9ec6"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8001c42fdaf9e6a0ddb97f4040ab7fa59e3a3aea3f399fe21b2d933494d04667"));
//#endregion
export { SAMPLE_CV_CATEGORIES, actorContext, deleteSampleCv, deleteSampleCvCategory, listAllSampleCvs, listPublishedSampleCvs, listSampleCvCategories, renderSampleCvHtml, saveSampleCv, saveSampleCvCategory };

//# sourceMappingURL=sample-cvs.server-CAO_xKmu.js.map