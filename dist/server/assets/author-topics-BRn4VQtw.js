import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as DEFAULT_CATEGORIES } from "./categories-C-ND9H0b.js";
//#region src/lib/news/author-topics.ts
/**
* Author topic selection (max N, locked for topic_edit_days).
* Article sources, editor preferences.
*/
var author_topics_exports = /* @__PURE__ */ __exportAll({
	getAuthorTopics: () => getAuthorTopics,
	getTopicEditorSettings: () => getTopicEditorSettings,
	myAuthorTopicsFn: () => myAuthorTopicsFn,
	setAuthorTopicsFn: () => setAuthorTopicsFn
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
async function getTopicEditorSettings() {
	const sql = await getSql();
	const r = (await sql`
    select sources_enabled, max_author_topics, topic_edit_days, allowed_categories,
           enabled_editors, default_editor, tags_enabled
    from site_settings where id = 1
  `)[0] || {};
	let allowed = [];
	let editors = [
		"markdown",
		"richtext",
		"block"
	];
	try {
		allowed = JSON.parse(String(r.allowed_categories || "[]"));
	} catch {
		allowed = [];
	}
	if (!Array.isArray(allowed) || !allowed.length) allowed = DEFAULT_CATEGORIES.map((c) => c.slug);
	try {
		const navRows = await sql`select href from site_nav_links where enabled = true and location in ('topics','category')`;
		for (const n of navRows) {
			const slug = String(n.href || "").split("/").filter(Boolean).pop() || "";
			if (slug && !allowed.includes(slug)) allowed.push(slug);
		}
	} catch {}
	try {
		editors = JSON.parse(String(r.enabled_editors || "[]"));
	} catch {
		editors = [
			"markdown",
			"richtext",
			"block"
		];
	}
	if (!editors.length) editors = ["markdown"];
	return {
		sourcesEnabled: r.sources_enabled === void 0 || r.sources_enabled === null ? true : flag(r.sources_enabled),
		maxAuthorTopics: Math.max(1, Math.min(12, num(r.max_author_topics) || 4)),
		topicEditDays: Math.max(1, num(r.topic_edit_days) || 30),
		allowedCategories: allowed,
		enabledEditors: editors,
		defaultEditor: text(r.default_editor) || editors[0] || "markdown",
		tagsEnabled: r.tags_enabled === void 0 || r.tags_enabled === null ? true : flag(r.tags_enabled)
	};
}
async function getAuthorTopics(userId) {
	const sql = await getSql();
	const settings = await getTopicEditorSettings();
	const rows = await sql`
    select author_topics, author_topics_updated_at, preferred_editor, role from profiles where user_id = ${userId}
  `;
	const role = text(rows[0]?.role).toLowerCase();
	const isStaff = [
		"admin",
		"super_admin",
		"editor"
	].includes(role);
	let topics = [];
	try {
		topics = JSON.parse(String(rows[0]?.author_topics || "[]"));
	} catch {
		topics = [];
	}
	const updatedAt = rows[0]?.author_topics_updated_at ? new Date(String(rows[0].author_topics_updated_at)).getTime() : 0;
	const lockMs = settings.topicEditDays * 864e5;
	const canEdit = isStaff ? true : !updatedAt || Date.now() - updatedAt >= lockMs;
	const nextEditAt = isStaff ? null : updatedAt ? new Date(updatedAt + lockMs).toISOString() : null;
	return {
		topics,
		canEdit,
		nextEditAt,
		preferredEditor: text(rows[0]?.preferred_editor) || settings.defaultEditor,
		settings: isStaff ? {
			...settings,
			maxAuthorTopics: 99,
			topicEditDays: 0
		} : settings,
		isStaff
	};
}
createServerFn({ method: "GET" }).handler(createSsrRpc("c7eba1fa9bf0d94b422b17bbb99887b5ed155029500544da2dca7073fbde11dd"));
var myAuthorTopicsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("232ac538ca4c137ff4c540168226a2dd5baece3c1987245258dbb08181345ed3"));
var setAuthorTopicsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("cdcb9f963a73c9ad4d6408e39a6942c52da2fb46df5e1ee8e33d309c31b18ac7"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("1d1398993264a1690741679decae9e5d866268b8a0890b1aded156e042c0065f"));
//#endregion
export { myAuthorTopicsFn as n, setAuthorTopicsFn as r, author_topics_exports as t };

//# sourceMappingURL=author-topics-BRn4VQtw.js.map