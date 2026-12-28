import { a as rankItems, i as pickForBlock, r as excludeHidden } from "./home-rank-V9J-SyxU.js";
import { n as detectLocation } from "./locations-BclvZbZU.js";
//#region src/lib/news/themed-bands.ts
var THEMED_BANDS = {
	live: {
		key: "live",
		label: "Live now",
		categories: null,
		minItems: 4,
		take: 10
	},
	numbers: {
		key: "numbers",
		label: "By the numbers",
		categories: null,
		minItems: 4,
		take: 4
	},
	local: {
		key: "local",
		label: "Local board",
		categories: [
			"city",
			"local",
			"counties"
		],
		minItems: 3,
		take: 8
	},
	entertainment: {
		key: "entertainment",
		label: "Entertainment reel",
		categories: ["entertainment", "culture"],
		minItems: 3,
		take: 10
	},
	business: {
		key: "business",
		label: "Business stack",
		categories: ["business", "markets"],
		minItems: 2,
		take: 6
	},
	politics: {
		key: "politics",
		label: "Elections and politics",
		categories: [
			"politics",
			"elections",
			"world"
		],
		minItems: 2,
		take: 4
	},
	digest: {
		key: "digest",
		label: "The desk",
		categories: null,
		minItems: 4,
		take: 6
	},
	opinion: {
		key: "opinion",
		label: "Opinion",
		categories: ["opinion"],
		minItems: 2,
		take: 5
	},
	hope: {
		key: "hope",
		label: "Hope Stories",
		categories: ["hope"],
		minItems: 2,
		take: 6
	}
};
/** Stories that feed a band, in the order given. Categories are compared case-insensitively. */
function bandStories(stories, band) {
	if (!band.categories) return [...stories];
	const set = new Set(band.categories.map((c) => c.toLowerCase()));
	return stories.filter((s) => set.has(String(s.category || "").toLowerCase()));
}
function freshFirst(list, n, offset = 0, avoid = /* @__PURE__ */ new Set()) {
	const fresh = list.filter((s) => !avoid.has(s.id));
	return (fresh.length >= Math.min(n, 3) ? fresh : list).slice(offset, offset + n);
}
//#endregion
//#region src/lib/news/page-selection.ts
/**
* The homepage's story selection, shared by the page and the admin diagnostics, so
* both always agree (fixes "By the numbers" being approximate).
*
* Steps (the same as the live page):
*  1. The lead is the first story; the mosaic is the next four.
*  2. The must-reads are chosen by the reader's ranking, avoiding the lead and mosaic.
*  3. "By the numbers" takes the sitewide most-read order (views and engagement),
*     avoiding everything above it, and shows four.
* Pure: no React, no network.
*/
/** The same engagement score the homepage has always used for "most read". */
function scoreStory(s) {
	return (s.views || 0) + (s.likes || 0) * 3 + (s.shares || 0) * 5 + (s.comments || 0) * 4;
}
function toRankItem(s, readIds) {
	return {
		id: s.id,
		category: s.category,
		publishedAt: s.publishedOn,
		quality: null,
		location: detectLocation(s.title, s.dek, s.category),
		featured: !!s.featured,
		authorId: s.authorId ?? null,
		read: readIds.has(s.id),
		engagement: scoreStory(s)
	};
}
/** The lead, the mosaic and the must-reads, chosen the way the page chooses them. */
function computeCentre(unique, prefs, readIds, hiddenIds, now) {
	const lead = unique[0];
	const sideStack = unique.slice(1, 5);
	const rankedVisible = excludeHidden(rankItems(unique.map((s) => toRankItem(s, readIds)), prefs, now), hiddenIds);
	const used = new Set(unique.slice(0, 5).map((s) => s.id));
	const picks = pickForBlock(rankedVisible, {
		count: 6,
		used
	});
	const byId = new Map(unique.map((s) => [s.id, s]));
	const mustReads = picks.map((p) => byId.get(p.id)).filter((s) => !!s);
	return {
		lead,
		sideStack,
		mustReads,
		centre: new Set([
			lead?.id,
			...sideStack.map((s) => s.id),
			...mustReads.map((s) => s.id)
		].filter((x) => !!x))
	};
}
/** "By the numbers": the sitewide most-read order, avoiding everything above it, shown as four. */
function mostReadBand(unique, centre, limit = 4) {
	return freshFirst([...unique].sort((a, b) => scoreStory(b) - scoreStory(a)), 8, 0, centre).slice(0, limit);
}
//#endregion
export { THEMED_BANDS as a, freshFirst as i, mostReadBand as n, bandStories as o, scoreStory as r, computeCentre as t };

//# sourceMappingURL=page-selection-DgyTfav8.js.map