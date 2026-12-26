import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { a as getSql } from "./db-CQ_dS0bo.js";
//#region src/lib/news/affiliates.ts
var affiliates_exports = /* @__PURE__ */ __exportAll({
	deleteAffiliateLink: () => deleteAffiliateLink,
	listAffiliateLinks: () => listAffiliateLinks,
	resolveAffiliateRedirect: () => resolveAffiliateRedirect,
	saveAffiliateLink: () => saveAffiliateLink
});
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function slugCode(input) {
	return input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || crypto.randomUUID().slice(0, 8);
}
async function listAffiliateLinks() {
	const sql = await getSql();
	try {
		return (await sql`select * from affiliate_links order by created_at desc limit 200`).map(mapLink);
	} catch {
		return [];
	}
}
function mapLink(r) {
	return {
		id: text(r.id),
		code: text(r.code),
		title: text(r.title),
		destinationUrl: text(r.destination_url),
		network: text(r.network),
		disclosure: text(r.disclosure),
		enabled: flag(r.enabled),
		clicks: num(r.clicks),
		createdAt: String(r.created_at ?? "")
	};
}
async function saveAffiliateLink(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	const code = slugCode(input.code || input.title);
	const url = input.destinationUrl.trim();
	if (!/^https?:\/\//i.test(url)) throw new Error("Destination must start with http:// or https://");
	await sql`
    insert into affiliate_links (id, code, title, destination_url, network, disclosure, enabled, updated_at)
    values (
      ${id}, ${code}, ${input.title.slice(0, 120)}, ${url.slice(0, 2e3)},
      ${(input.network || "").slice(0, 60)},
      ${(input.disclosure || "").slice(0, 300)},
      ${input.enabled !== false}, now()
    )
    on conflict (code) do update set
      title = excluded.title,
      destination_url = excluded.destination_url,
      network = excluded.network,
      disclosure = excluded.disclosure,
      enabled = excluded.enabled,
      updated_at = now()
  `;
	return mapLink((await sql`select * from affiliate_links where id = ${id} or code = ${code} limit 1`)[0]);
}
async function deleteAffiliateLink(id) {
	await (await getSql())`delete from affiliate_links where id = ${id}`;
}
async function resolveAffiliateRedirect(code, meta) {
	const sql = await getSql();
	const rows = await sql`select * from affiliate_links where code = ${code} and enabled = true limit 1`;
	if (!rows[0]) return null;
	const link = mapLink(rows[0]);
	await sql`
    insert into affiliate_clicks (id, link_id, ip, user_agent, referrer)
    values (
      ${crypto.randomUUID()}, ${link.id},
      ${(meta.ip || "").slice(0, 60)},
      ${(meta.ua || "").slice(0, 300)},
      ${(meta.referrer || "").slice(0, 500)}
    )
  `;
	await sql`update affiliate_links set clicks = clicks + 1, updated_at = now() where id = ${link.id}`;
	return link.destinationUrl;
}
//#endregion
export { saveAffiliateLink as a, resolveAffiliateRedirect as i, deleteAffiliateLink as n, listAffiliateLinks as r, affiliates_exports as t };

//# sourceMappingURL=affiliates-rEsYamTt.js.map