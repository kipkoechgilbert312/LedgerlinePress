import { a as getSql } from "./db-RUbJNqVS.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/control-plane.server.ts
/**
* Features 56–95 + Quality & Revenue Control Plane.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function clean(s, max) {
	return s.trim().replace(/\s+/g, " ").slice(0, max);
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
async function requireUserId(context) {
	const userId = text(context?.userId);
	if (!userId) throw new Error("Sign in required");
	return userId;
}
async function requireAdmin(context) {
	const userId = await requireUserId(context);
	const rows = await q(`select coalesce(role, '') as role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
	if (!["admin", "super_admin"].includes(text(rows[0]?.role))) throw new Error("Admin only");
	return userId;
}
async function imageSitemapXml(origin) {
	const o = origin.replace(/\/$/, "");
	let rows = [];
	try {
		rows = await q(`select m.url, coalesce(m.entity_id, '') as path, m.alt_text, m.caption
       from media_seo_assets m where m.media_type = 'image' and m.include_in_sitemap = true
       order by m.created_at desc limit 5000`);
	} catch {
		rows = [];
	}
	if (!rows.length) try {
		rows = (await q(`select coalesce(nullif(a.cover_url,''), '') as url,
                '/story/' || a.slug as path,
                coalesce(a.title, '') as alt_text
         from articles a
         where a.status = 'approved'
           and coalesce(a.cover_url, '') <> ''
           and coalesce(a.seo_indexable, true) = true
         order by coalesce(a.published_at, a.created_at) desc
         limit 2000`)).map((c) => ({
			url: text(c.url),
			path: text(c.path),
			alt_text: text(c.alt_text),
			caption: ""
		}));
	} catch {}
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.filter((r) => text(r.url)).map((r) => {
		return `  <url><loc>${text(r.path).startsWith("http") ? text(r.path) : `${o}${text(r.path) || "/"}`}</loc><image:image><image:loc>${text(r.url).startsWith("http") ? text(r.url) : `${o}${text(r.url).startsWith("/") ? "" : "/"}${text(r.url)}`}</image:loc>${r.alt_text ? `<image:title>${escapeXml(text(r.alt_text))}</image:title>` : ""}</image:image></url>`;
	}).join("\n")}
</urlset>
`;
}
function escapeXml(s) {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
async function openControlIncidentFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	await requireAdmin(context);
	const id = randomBytes(12).toString("hex");
	await q(`insert into control_plane_incidents (id, domain, severity, title, detail, owner, deadline)
       values ($1,$2,$3,$4,$5,$6,$7::date)`, [
		id,
		clean(text(data.domain), 20),
		clean(text(data.severity) || "medium", 20),
		clean(text(data.title), 200),
		clean(text(data.detail), 1e3),
		clean(text(data.owner), 80),
		text(data.deadline).slice(0, 10) || null
	]);
	await q(`insert into control_plane_alerts (source, message, severity) values ($1,$2,$3)`, [
		text(data.domain),
		text(data.title),
		text(data.severity) || "medium"
	]).catch(() => {});
	return { id };
}
async function resolveControlIncidentFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	await requireAdmin(context);
	const status = clean(text(data.status), 20);
	if (![
		"in_progress",
		"resolved",
		"verified"
	].includes(status)) throw new Error("Invalid status");
	await q(`update control_plane_incidents set status = $2, resolved_at = case when $2 in ('resolved','verified') then now() else resolved_at end
       where id = $1`, [text(data.id), status]);
	return { ok: true };
}
async function controlPlaneDashboardFn(opts) {
	const context = opts?.context;
	await requireAdmin(context);
	const incidents = await q(`select * from control_plane_incidents where status <> 'verified' order by
         case severity when 'critical' then 0 when 'high' then 1 when 'medium' then 2 else 3 end,
         created_at desc limit 50`);
	const alerts = await q(`select * from control_plane_alerts where acknowledged = false order by created_at desc limit 30`);
	let seoGaps = 0;
	try {
		seoGaps = num((await q(`select count(*)::int as c from indexation_status where valuable = true and indexed = false`))[0]?.c);
	} catch {
		seoGaps = 0;
	}
	let finAnomalies = 0;
	try {
		finAnomalies = num((await q(`select count(*)::int as c from fin_anomalies where status = 'open'`))[0]?.c);
	} catch {
		finAnomalies = 0;
	}
	let readiness = 0;
	try {
		readiness = num((await q(`select score from publisher_readiness_runs order by created_at desc limit 1`))[0]?.score);
	} catch {
		readiness = 0;
	}
	return {
		incidents,
		alerts,
		summary: {
			seoGaps,
			finAnomalies,
			readinessScore: readiness
		},
		note: "Control plane prioritizes issues across SEO, ads, finance, and growth — it does not auto-approve partners or invent rankings."
	};
}
//#endregion
export { controlPlaneDashboardFn, imageSitemapXml, openControlIncidentFn, resolveControlIncidentFn };

//# sourceMappingURL=control-plane.server-CFo4YWj5.js.map