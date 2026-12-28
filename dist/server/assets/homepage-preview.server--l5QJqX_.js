import { a as getSql } from "./db-BOmPPaE0.js";
import { p as fetchHome } from "./store.server-BYGYYiDp.js";
//#region src/lib/news/homepage-preview.server.ts
/**
* Admin-only persona preview (strategy section 12). It reads the public homepage
* stories and ranks them in memory for a chosen persona. It never writes anything
* and never changes a real reader's preferences.
*/
async function assertHomepageAdmin(userId) {
	if (!userId) throw new Error("Sign in as an admin to preview the homepage.");
	const rows = await (await getSql())`select role from profiles where user_id = ${userId}`;
	const role = String(rows[0]?.role || "");
	if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
}
async function loadPreviewStories() {
	const home = await fetchHome();
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	const lists = [
		home?.highlights,
		home?.lead ? [home.lead] : [],
		home?.trending,
		home?.forYou,
		home?.stories
	];
	for (const list of lists) for (const s of Array.isArray(list) ? list : []) {
		if (!s?.id || seen.has(s.id)) continue;
		seen.add(s.id);
		out.push({
			id: String(s.id),
			title: String(s.title || ""),
			dek: String(s.dek || ""),
			slug: String(s.slug || ""),
			category: String(s.category || ""),
			publishedAt: String(s.publishedOn || ""),
			authorId: s.authorId ? String(s.authorId) : null,
			featured: !!s.featured,
			views: Number(s.views) || 0,
			likes: Number(s.likes) || 0,
			shares: Number(s.shares) || 0,
			comments: Number(s.comments) || 0
		});
	}
	return out.slice(0, 80);
}
//#endregion
export { assertHomepageAdmin, loadPreviewStories };

//# sourceMappingURL=homepage-preview.server--l5QJqX_.js.map