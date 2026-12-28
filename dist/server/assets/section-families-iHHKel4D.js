//#region src/lib/news/section-families.ts
/**
* Section families (strategy section 5.4). The admin catalogue has 170 section
* types; each belongs to one family, and each family has one rule set. A section
* never gets a bespoke algorithm.
*
* Two rules matter on the page:
*  - dedupeSections: a story already shown above (lead, mosaic, must-reads) or in
*    an earlier section is not shown again. A section left with fewer than
*    MIN_SECTION_ITEMS stories is hidden rather than shown half empty.
*  - orderSections: only families marked personalise may move. Editorial sections
*    keep their admin-set positions, so editors stay in charge.
*/
var FAMILIES = [
	"editorial",
	"popularity",
	"freshness",
	"personal",
	"public-interest",
	"people",
	"business-career",
	"entertainment",
	"discovery",
	"general"
];
var FAMILY_RULES = {
	editorial: {
		personalise: false,
		lockPosition: true,
		description: "Editor-controlled. Relevance never overrules editorial priority."
	},
	popularity: {
		personalise: true,
		lockPosition: false,
		description: "Scoped to a category or time window and labelled as such."
	},
	freshness: {
		personalise: false,
		lockPosition: false,
		description: "Freshness first; topic relevance only breaks ties."
	},
	personal: {
		personalise: true,
		lockPosition: false,
		description: "Follows, explicit interests, reading history and unread status."
	},
	"public-interest": {
		personalise: false,
		lockPosition: false,
		description: "Editorial priority and topic relevance; major developments are never hidden."
	},
	people: {
		personalise: true,
		lockPosition: false,
		description: "Followed Hope themes and reading preferences, with discovery diversity."
	},
	"business-career": {
		personalise: true,
		lockPosition: false,
		description: "Business interests, career preferences and location where available."
	},
	entertainment: {
		personalise: true,
		lockPosition: false,
		description: "Followed entertainment categories; broad popular picks kept."
	},
	discovery: {
		personalise: true,
		lockPosition: false,
		description: "Personal recommendations mixed with a controlled share of new topics."
	},
	general: {
		personalise: false,
		lockPosition: false,
		description: "Unclassified sections keep their admin order."
	}
};
/** Ordered: the first matching family wins. Editorial and breaking come first. */
var KEYWORDS = [
	["editorial", /editor|top stor|big stor|lead story|story of the day|spotlight|exclusive|essential reading|breaking/],
	["popularity", /most |trending|popular|most shared|viral|discussed|reader fav|buzz/],
	["freshness", /just in|latest|just published|developments|live now|live updates/],
	["personal", /recommend|worth your time|you may have missed|for you/],
	["public-interest", /need to know|in case you|developing|investigat|explainer|special report|behind the headlines|bigger picture/],
	["people", /human|good news|inspir|hope|positive|difference|lifechanging|life-changing/],
	["business-career", /business|opportunit|jobs?\b|career|entrepren|market|money|tender/],
	["entertainment", /entertain|celebrity|culture|music|film|series/],
	["discovery", /hidden|everyone is talking|discover|explore|talking about/]
];
function familyOfWithRule(sec, rule) {
	return rule?.family && FAMILIES.includes(rule.family) ? rule.family : familyOf(sec);
}
function familyOf(sec) {
	const text = `${sec.slug || ""} ${sec.title || ""}`.toLowerCase().replace(/[-_]+/g, " ");
	for (const [family, re] of KEYWORDS) if (re.test(text)) return family;
	return "general";
}
/**
* Removes stories already on the page and any story repeated across sections.
* Sections left with fewer than MIN_SECTION_ITEMS stories are dropped. Input is
* not mutated.
*/
function dedupeSections(sections, exclude, rules = {}) {
	const seen = new Set(exclude);
	const out = [];
	for (const sec of sections) {
		const rule = rules[sec.slug || ""] || {};
		const min = Math.max(1, Math.min(12, rule.minItems ?? 2));
		const kept = [];
		for (const st of sec.stories || []) {
			if (!st?.id || seen.has(st.id)) continue;
			seen.add(st.id);
			kept.push(st);
		}
		const capped = rule.maxItems && rule.maxItems > 0 ? kept.slice(0, rule.maxItems) : kept;
		if (capped.length >= min || rule.protected && capped.length > 0) out.push({
			...sec,
			stories: capped
		});
	}
	return out;
}
/**
* Reorders only the sections whose family may personalise, by how many stories
* match the reader's followed topics. Locked positions keep their section. Ties keep
* the admin order.
*/
function orderSections(sections, topics, rules = {}) {
	if (!topics.length) return [...sections];
	const score = (sec) => (sec.stories || []).filter((s) => !!s.category && topics.includes(s.category)).length;
	const movable = [];
	sections.forEach((sec, i) => {
		const rule = rules[sec.slug || ""] || {};
		const fam = FAMILY_RULES[familyOfWithRule(sec, rule)];
		const personalise = rule.personalise ?? fam.personalise;
		const locked = rule.locked ?? fam.lockPosition;
		if (personalise && !locked && !rule.protected) movable.push(i);
	});
	const sortedMovable = movable.map((i) => ({
		i,
		s: score(sections[i])
	})).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => sections[x.i]);
	const out = [...sections];
	movable.forEach((slot, k) => {
		out[slot] = sortedMovable[k];
	});
	return out;
}
/** Applies an admin "position" rule: sections with a position move to that slot when it is free. */
function applyPositions(sections, rules) {
	const pinned = sections.filter((s) => typeof rules[s.slug || ""]?.position === "number");
	if (!pinned.length) return [...sections];
	const rest = sections.filter((s) => !pinned.includes(s));
	const out = new Array(sections.length).fill(void 0);
	for (const p of [...pinned].sort((a, b) => (rules[a.slug || ""].position ?? 0) - (rules[b.slug || ""].position ?? 0))) {
		let slot = Math.max(0, Math.min(sections.length - 1, rules[p.slug || ""].position));
		while (slot < out.length && out[slot] !== void 0) slot++;
		if (slot < out.length) out[slot] = p;
	}
	let r = 0;
	for (let i = 0; i < out.length; i++) if (out[i] === void 0 && r < rest.length) out[i] = rest[r++];
	return out.filter((x) => x !== void 0);
}
//#endregion
export { familyOfWithRule as a, dedupeSections as i, FAMILY_RULES as n, orderSections as o, applyPositions as r, FAMILIES as t };

//# sourceMappingURL=section-families-iHHKel4D.js.map