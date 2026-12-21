import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/reports.ts?tss-serverfn-split
function text(v) {
	return v == null ? "" : String(v);
}
function clean(s, max) {
	return s.trim().replace(/\s+/g, " ").slice(0, max);
}
async function submitContentReport(input) {
	const sql = await getSql();
	const kind = [
		"inaccuracy",
		"plagiarism",
		"copyright",
		"harassment",
		"spam",
		"other"
	].includes(input.kind) ? input.kind : "other";
	const email = clean(input.email, 120).toLowerCase();
	const detail = clean(input.detail, 2e3);
	if (detail.length < 12) throw new Error("Please describe the issue in a few sentences.");
	if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email.");
	await sql`
    insert into content_reports (id, article_id, kind, reporter_email, reporter_name, detail)
    values (
      ${crypto.randomUUID()},
      ${input.articleId || null},
      ${kind},
      ${email},
      ${clean(input.name, 80)},
      ${detail}
    )
  `;
	return "Report received. Editors will review it.";
}
async function listContentReports(status) {
	const sql = await getSql();
	return (status ? await sql`select * from content_reports where status = ${status} order by created_at desc limit 100` : await sql`select * from content_reports order by created_at desc limit 100`).map((r) => ({
		id: text(r.id),
		articleId: text(r.article_id),
		kind: text(r.kind),
		email: text(r.reporter_email),
		name: text(r.reporter_name),
		detail: text(r.detail),
		status: text(r.status),
		adminNote: text(r.admin_note),
		createdAt: text(r.created_at)
	}));
}
async function resolveContentReport(adminId, id, status, note) {
	const sql = await getSql();
	const st = [
		"reviewing",
		"resolved",
		"dismissed"
	].includes(status) ? status : "resolved";
	await sql`
    update content_reports
    set status = ${st},
        admin_note = ${clean(note, 500)},
        resolved_at = case when ${st} in ('resolved', 'dismissed') then now() else resolved_at end
    where id = ${id}
  `;
	try {
		await sql`
      insert into audit_log (id, actor_id, action, target, detail)
      values (${crypto.randomUUID()}, ${adminId}, ${"content-report-" + st}, ${id}, ${clean(note, 200)})
    `;
	} catch {}
}
var submitReportFn_createServerFn_handler = createServerRpc({
	id: "264385e3610111f29d17a9470be39aa618ede2e1c472d72f870ec433a8921699",
	name: "submitReportFn",
	filename: "src/lib/news/reports.ts"
}, (opts) => submitReportFn.__executeServer(opts));
var submitReportFn = createServerFn({ method: "POST" }).validator((input) => input).handler(submitReportFn_createServerFn_handler, async ({ data }) => submitContentReport(data));
var listReportsFn_createServerFn_handler = createServerRpc({
	id: "6dc72c5dc1f7426999691d3839e69e4ce9c4b0894f96e3cb69ac0a4ac3799910",
	name: "listReportsFn",
	filename: "src/lib/news/reports.ts"
}, (opts) => listReportsFn.__executeServer(opts));
var listReportsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listReportsFn_createServerFn_handler, async ({ context }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!["admin", "editor"].includes(String(rows[0]?.role))) throw new Error("Editors only.");
	return listContentReports();
});
var resolveReportFn_createServerFn_handler = createServerRpc({
	id: "65f56d9a72f02349f44fc803b63b8257b307337a8a6fa6d21e52cf207a5cd075",
	name: "resolveReportFn",
	filename: "src/lib/news/reports.ts"
}, (opts) => resolveReportFn.__executeServer(opts));
var resolveReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(resolveReportFn_createServerFn_handler, async ({ context, data }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!["admin", "editor"].includes(String(rows[0]?.role))) throw new Error("Editors only.");
	await resolveContentReport(context.userId, data.id, data.status, data.note);
	return { ok: true };
});
//#endregion
export { listReportsFn_createServerFn_handler, resolveReportFn_createServerFn_handler, submitReportFn_createServerFn_handler };

//# sourceMappingURL=reports-DX-AXB-q.js.map