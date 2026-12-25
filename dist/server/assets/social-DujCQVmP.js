import { a as getSql } from "./db-CnqLOFf8.js";
//#region src/lib/news/social.ts
/**
* Admin-managed social / community links (Telegram, X, Facebook, etc.).
* Nothing hardcoded in the footer — CRUD from the desk Settings → Social.
*/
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
var SOCIAL_ICON_OPTIONS = [
	{
		value: "x",
		label: "X (Twitter)"
	},
	{
		value: "twitter",
		label: "Twitter"
	},
	{
		value: "facebook",
		label: "Facebook"
	},
	{
		value: "telegram",
		label: "Telegram"
	},
	{
		value: "youtube",
		label: "YouTube"
	},
	{
		value: "instagram",
		label: "Instagram"
	},
	{
		value: "linkedin",
		label: "LinkedIn"
	},
	{
		value: "tiktok",
		label: "TikTok"
	},
	{
		value: "whatsapp",
		label: "WhatsApp"
	},
	{
		value: "github",
		label: "GitHub"
	},
	{
		value: "threads",
		label: "Threads"
	},
	{
		value: "discord",
		label: "Discord"
	},
	{
		value: "link",
		label: "Generic link"
	}
];
function mapRow(r) {
	return {
		id: text(r.id),
		name: text(r.name),
		url: text(r.url),
		icon: text(r.icon) || "link",
		sortOrder: num(r.sort_order),
		enabled: flag(r.enabled)
	};
}
function normalizeUrl(url) {
	const u = url.trim().slice(0, 500);
	if (!u) return "";
	if (/^https?:\/\//i.test(u)) return u;
	if (/^t\.me\//i.test(u) || /^telegram\.me\//i.test(u)) return `https://${u}`;
	if (/^www\./i.test(u)) return `https://${u}`;
	if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(u)) return `https://${u}`;
	return u;
}
async function listSocialLinks(enabledOnly = false) {
	const sql = await getSql();
	try {
		return (enabledOnly ? await sql`select * from social_links where enabled = true order by sort_order, name` : await sql`select * from social_links order by sort_order, name`).map((r) => mapRow(r));
	} catch {
		return [];
	}
}
async function saveSocialLink(input) {
	const sql = await getSql();
	const name = text(input.name).trim().slice(0, 80);
	const url = normalizeUrl(input.url);
	const icon = text(input.icon).trim().toLowerCase().slice(0, 30) || "link";
	if (!name) throw new Error("Name is required.");
	if (!url || !/^https?:\/\//i.test(url)) throw new Error("A valid URL starting with http(s):// is required.");
	const id = text(input.id).trim() || crypto.randomUUID();
	await sql`
    insert into social_links (id, name, url, icon, sort_order, enabled, updated_at)
    values (${id}, ${name}, ${url}, ${icon}, ${Math.max(0, Math.min(9999, Number(input.sortOrder) || 0))}, ${input.enabled !== false}, now())
    on conflict (id) do update set
      name = excluded.name,
      url = excluded.url,
      icon = excluded.icon,
      sort_order = excluded.sort_order,
      enabled = excluded.enabled,
      updated_at = now()
  `;
	return mapRow((await sql`select * from social_links where id = ${id}`)[0]);
}
async function deleteSocialLink(id) {
	await (await getSql())`delete from social_links where id = ${id}`;
}
//#endregion
export { SOCIAL_ICON_OPTIONS, deleteSocialLink, listSocialLinks, saveSocialLink };

//# sourceMappingURL=social-DujCQVmP.js.map