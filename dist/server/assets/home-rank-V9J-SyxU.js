//#region src/lib/news/home-rank.ts
/**
* Rules-based ranking for the personalised homepage (strategy sections 8 and 10).
*
* Pure functions only: no database, no network, no React. The same code runs on
* the server and in tests. Editorial overrides (breaking news) sit outside the
* weighted score, so an engagement signal can never bury public-interest news.
*/
var FEED_BALANCES = [
	"balanced",
	"latest",
	"interests"
];
var EMPTY_RANK_PREFS = {
	topics: [],
	franchises: [],
	activity: [],
	locations: [],
	feedBalance: "balanced",
	hiddenItems: [],
	moreLike: [],
	lessLike: [],
	mutedTopics: []
};
/**
* Popularity in 0..1 from raw engagement, on a log scale so one viral story cannot
* flatten everything else. Unknown engagement scores 0.5 (neutral).
*/
function popularityScore(engagement) {
	if (typeof engagement !== "number" || !Number.isFinite(engagement) || engagement < 0) return .5;
	return Math.min(1, Math.log10(1 + engagement) / 4);
}
/** Weights from the strategy's starting score (30/20/15/15/10/10). */
var WEIGHTS = {
	balanced: {
		interest: 30,
		activity: 20,
		location: 15,
		freshness: 15,
		quality: 10,
		discovery: 10
	},
	latest: {
		interest: 15,
		activity: 10,
		location: 10,
		freshness: 40,
		quality: 15,
		discovery: 10
	},
	interests: {
		interest: 45,
		activity: 25,
		location: 15,
		freshness: 5,
		quality: 5,
		discovery: 5
	}
};
var HALF_LIFE_HOURS = 48;
function toMillis(v, now) {
	if (v == null || v === "") return null;
	const ms = typeof v === "number" ? v : Date.parse(v);
	return Number.isFinite(ms) ? Math.min(ms, now) : null;
}
/** Freshness in 0..1: halves every 48 hours. Unknown dates score 0.25. */
function freshnessScore(publishedAt, now = Date.now()) {
	const ms = toMillis(publishedAt, now);
	if (ms == null) return .25;
	const hours = Math.max(0, (now - ms) / 36e5);
	return Math.pow(.5, hours / HALF_LIFE_HOURS);
}
/** Weighted relevance score in 0..100 for one item. */
function scoreItem(item, prefs, now = Date.now()) {
	const w = WEIGHTS[prefs.feedBalance] ?? WEIGHTS.balanced;
	const followed = !!item.category && prefs.topics.includes(item.category);
	const franchiseFollowed = !!item.franchise && prefs.franchises.includes(item.franchise);
	const moreLiked = !!item.category && (prefs.moreLike ?? []).includes(item.category);
	const interest = followed || franchiseFollowed || moreLiked ? 1 : 0;
	const lessLiked = !!item.category && (prefs.lessLike ?? []).includes(item.category);
	const activity = !!item.category && prefs.activity.includes(item.category) ? 1 : 0;
	const location = !!item.location && prefs.locations.includes(item.location) ? 1 : 0;
	const freshness = freshnessScore(item.publishedAt, now);
	const quality = typeof item.quality === "number" ? Math.min(1, Math.max(0, item.quality)) : popularityScore(item.engagement);
	const discovery = interest ? 0 : 1;
	const total = w.interest * interest + w.activity * activity + w.location * location + w.freshness * freshness + w.quality * quality + w.discovery * discovery - (lessLiked ? 25 : 0) - (item.read ? 10 : 0);
	return Math.round(Math.max(0, total) * 100) / 100;
}
/** Sorts items: breaking first, then by score (newest wins a tie). Input is not mutated. */
function rankItems(items, prefs, now = Date.now()) {
	const seen = /* @__PURE__ */ new Set();
	const muted = new Set(prefs.mutedTopics ?? []);
	const ranked = [];
	for (const item of items) {
		if (!item || !item.id || seen.has(item.id)) continue;
		if (!item.breaking && item.category && muted.has(item.category)) continue;
		seen.add(item.id);
		ranked.push({
			item,
			score: scoreItem(item, prefs, now),
			breaking: !!item.breaking
		});
	}
	ranked.sort((a, b) => {
		if (a.breaking !== b.breaking) return a.breaking ? -1 : 1;
		if (b.score !== a.score) return b.score - a.score;
		return (toMillis(b.item.publishedAt, now) ?? 0) - (toMillis(a.item.publishedAt, now) ?? 0);
	});
	return ranked;
}
/**
* Picks up to `count` items for one block. Respects the page-wide `used` set and
* per-block caps. If the caps leave the block short, it relaxes the caps so a
* rail never goes empty (strategy section 4: fall back, never blank).
*/
function pickForBlock(ranked, opts) {
	const maxCat = opts.maxPerCategory ?? 2;
	const maxFr = opts.maxPerFranchise ?? 2;
	const maxAu = opts.maxPerAuthor ?? 2;
	const picked = [];
	const pickedIds = /* @__PURE__ */ new Set();
	const cat = /* @__PURE__ */ new Map();
	const fr = /* @__PURE__ */ new Map();
	const au = /* @__PURE__ */ new Map();
	const take = (capped) => {
		for (const r of ranked) {
			if (picked.length >= opts.count) return;
			const it = r.item;
			if (opts.used.has(it.id) || pickedIds.has(it.id)) continue;
			if (capped) {
				const c = it.category ?? "";
				const f = it.franchise ?? "";
				if (c && (cat.get(c) ?? 0) >= maxCat) continue;
				if (f && (fr.get(f) ?? 0) >= maxFr) continue;
				const a = it.authorId ?? "";
				if (a && (au.get(a) ?? 0) >= maxAu) continue;
			}
			picked.push(it);
			pickedIds.add(it.id);
			if (it.category) cat.set(it.category, (cat.get(it.category) ?? 0) + 1);
			if (it.franchise) fr.set(it.franchise, (fr.get(it.franchise) ?? 0) + 1);
			if (it.authorId) au.set(it.authorId, (au.get(it.authorId) ?? 0) + 1);
		}
	};
	take(true);
	take(false);
	for (const id of pickedIds) opts.used.add(id);
	return picked;
}
/**
* A short, honest reason for a recommendation (strategy section 9). Returns null
* when nothing in the reader's own data explains the item.
*/
function reasonFor(item, prefs) {
	if (item.breaking) return null;
	if (item.franchise && prefs.franchises.includes(item.franchise)) return "New from a franchise you follow";
	if (item.category && prefs.topics.includes(item.category)) return `Because you follow ${item.category}`;
	if (item.category && (prefs.moreLike ?? []).includes(item.category)) return `Because you asked for more ${item.category}`;
	if (item.category && prefs.activity.includes(item.category)) return `Because you read ${item.category}`;
	if (item.location && prefs.locations.includes(item.location)) return "Popular near your selected location";
	if (item.featured) return "Editor's selection";
	return null;
}
/** Drops items the reader hid. Breaking items always stay (editorial override). */
function excludeHidden(ranked, hidden) {
	if (!hidden || !hidden.length) return [...ranked];
	const set = new Set(hidden);
	return ranked.filter((r) => r.breaking || !set.has(r.item.id));
}
//#endregion
export { rankItems as a, pickForBlock as i, FEED_BALANCES as n, reasonFor as o, excludeHidden as r, EMPTY_RANK_PREFS as t };

//# sourceMappingURL=home-rank-V9J-SyxU.js.map