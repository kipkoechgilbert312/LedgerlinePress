import { a as rankItems, i as pickForBlock, t as EMPTY_RANK_PREFS } from "./home-rank-V9J-SyxU.js";
//#region src/lib/news/home-personas.ts
/**
* Homepage personas for admin preview (strategy sections 7 and 12). A persona is a
* fixed, made-up visitor used to check the page. Previews run in memory and never
* change a real reader's preferences or the shared homepage.
*/
var PERSONAS = [
	{
		id: "first-time-anonymous",
		label: "First-time visitor",
		description: "No account, no history. Editorial picks, broad discovery and every service reachable.",
		signedIn: false,
		showsContributions: false,
		prefs: { ...EMPTY_RANK_PREFS }
	},
	{
		id: "returning-anonymous",
		label: "Returning visitor (not signed in)",
		description: "Has been here before but is not signed in. Personalisation is limited to the public page.",
		signedIn: false,
		showsContributions: false,
		prefs: {
			...EMPTY_RANK_PREFS,
			activity: ["news"]
		}
	},
	{
		id: "reader-no-follows",
		label: "Signed-in reader, no follows",
		description: "Signed in but has chosen nothing yet. Must still see a full, useful page.",
		signedIn: true,
		showsContributions: false,
		prefs: { ...EMPTY_RANK_PREFS }
	},
	{
		id: "reader-many-follows",
		label: "Reader who follows many topics",
		description: "Many follows. Must get a varied feed, not one topic repeated.",
		signedIn: true,
		showsContributions: false,
		prefs: {
			...EMPTY_RANK_PREFS,
			topics: [
				"business",
				"sport",
				"politics",
				"entertainment",
				"technology"
			],
			activity: ["business"]
		},
		careerInterests: ["ict", "finance-accounting"],
		interestWords: ["technology", "business"]
	},
	{
		id: "author",
		label: "Author",
		description: "Reader signals plus a private contributions summary.",
		signedIn: true,
		showsContributions: true,
		prefs: {
			...EMPTY_RANK_PREFS,
			topics: ["news"]
		}
	},
	{
		id: "employer",
		label: "Employer",
		description: "Public services stay visible; career and business content may rise.",
		signedIn: true,
		showsContributions: false,
		prefs: {
			...EMPTY_RANK_PREFS,
			topics: ["business", "careers"]
		}
	},
	{
		id: "organiser",
		label: "Event organiser",
		description: "Local and event content may rise; journalism stays available.",
		signedIn: true,
		showsContributions: false,
		prefs: {
			...EMPTY_RANK_PREFS,
			topics: ["local"],
			locations: ["nairobi"]
		},
		interestWords: ["local"]
	},
	{
		id: "new-inactive",
		label: "New or inactive user",
		description: "Sparse data. No empty personal sections may appear.",
		signedIn: true,
		showsContributions: false,
		prefs: { ...EMPTY_RANK_PREFS }
	}
];
function personaById(id) {
	return PERSONAS.find((p) => p.id === id);
}
/**
* Previews what a persona would see from the given stories. The same rules as the
* live page apply: breaking first, page-wide de-duplication, diversity caps, and
* relaxed caps rather than an empty block.
*/
function previewForPersona(persona, items, now = Date.now()) {
	const ranked = rankItems(items, persona.prefs, now);
	const used = /* @__PURE__ */ new Set();
	const trending = pickForBlock(ranked, {
		count: 6,
		used: /* @__PURE__ */ new Set()
	}).map((i) => i.id);
	const mustReads = pickForBlock(ranked, {
		count: 6,
		used
	}).map((i) => i.id);
	const missed = pickForBlock(ranked, {
		count: 12,
		used
	}).map((i) => i.id);
	return {
		trending,
		mustReads,
		missed,
		complete: trending.length > 0 && mustReads.length > 0 && missed.length > 0
	};
}
//#endregion
//#region src/lib/news/section-diagnostics.ts
function diagnoseSection(i) {
	const min = i.minItems ?? 2;
	let status = "active";
	if (i.failed) status = "failed";
	else if (i.disabled) status = "disabled";
	else if (i.hidden) status = "hidden";
	else if (i.eligible === 0 || i.belowMinimum) status = "unavailable";
	let reason = "none";
	if (status === "failed") reason = "source failure";
	else if (i.eligible === 0) reason = "no matches";
	else if (i.belowMinimum || i.displayed < min && !i.protectedSection && i.displayed === 0) reason = "insufficient content";
	else if (i.personalizedRequested && i.matched === 0 && i.displayed > 0) reason = "no matches";
	const fallbackUsed = reason === "no matches" && status === "active" && i.displayed > 0 ? true : reason === "source failure" || reason === "insufficient content";
	const personalized = i.personalizedRequested && i.matched > 0;
	const source = status === "failed" || i.displayed === 0 ? "general" : personalized ? "personalized" : i.rankingMode === "editorial priority" ? "editorial" : i.rankingMode === "popularity" ? "popular" : i.rankingMode === "freshness" ? "latest" : "general";
	return {
		key: i.key,
		name: i.name,
		status,
		eligible: i.eligible,
		displayed: i.displayed,
		source,
		rankingMode: i.rankingMode,
		fallbackUsed,
		fallbackReason: reason,
		repeated: i.repeated ?? 0,
		zeroResult: i.displayed === 0,
		lastRefreshed: i.refreshedAt
	};
}
/** Highlights for the admin: zero results, repeated content, and failed sections. */
function highlights(rows) {
	return {
		zeroResult: rows.filter((r) => r.zeroResult && r.status === "active").map((r) => r.name),
		repeated: rows.filter((r) => r.repeated > 0).map((r) => r.name),
		failed: rows.filter((r) => r.status === "failed").map((r) => r.name)
	};
}
/** Rows that match a visitor-type-independent status filter ("all" keeps everything). */
function filterRows(rows, status) {
	return status === "all" ? [...rows] : rows.filter((r) => r.status === status);
}
//#endregion
export { personaById as a, PERSONAS as i, filterRows as n, previewForPersona as o, highlights as r, diagnoseSection as t };

//# sourceMappingURL=section-diagnostics-DCEZzSc4.js.map