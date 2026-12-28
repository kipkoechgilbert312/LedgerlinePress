import { n as FEED_BALANCES } from "./home-rank-V9J-SyxU.js";
import { r as isLocationSlug } from "./locations-BclvZbZU.js";
import { a as isInterestKey } from "./interests-D4tff-WT.js";
import { a as isExperience, i as isEmployment } from "./job-signals-DCO6Sgfq.js";
//#region src/lib/news/home-sections.ts
var HOME_SECTIONS = [
	{
		key: "breaking",
		label: "Breaking news and lead story",
		hideable: false
	},
	{
		key: "sponsored",
		label: "Sponsored and featured placements",
		hideable: false
	},
	{
		key: "franchises",
		label: "Explore our franchises",
		hideable: true
	},
	{
		key: "platform-modules",
		label: "Careers, Jobs, BizConnect and Tech",
		hideable: true
	},
	{
		key: "themed-bands",
		label: "Themed bands (live, numbers, local, entertainment, business, politics, opinion, hope)",
		hideable: true
	},
	{
		key: "contributions",
		label: "Your contributions (only you can see this)",
		hideable: true
	},
	{
		key: "career-next-step",
		label: "Your Career – Next Step",
		hideable: true
	},
	{
		key: "live-jobs",
		label: "Live jobs",
		hideable: true
	},
	{
		key: "live-events",
		label: "Live events",
		hideable: true
	},
	{
		key: "recipes",
		label: "Recipes",
		hideable: true
	},
	{
		key: "for-you",
		label: "For You across LedgerlinePress",
		hideable: true
	},
	{
		key: "editorial-sections",
		label: "Editorial sections",
		hideable: true
	},
	{
		key: "icymi",
		label: "In Case You Missed It",
		hideable: true
	}
];
var HIDEABLE_SECTION_KEYS = HOME_SECTIONS.filter((s) => s.hideable).map((s) => s.key);
/**
* Lower-page blocks the reader can move up or down (strategy section 6: "move up/down").
* The editorial lead and the sticky top layers are not reorderable.
*/
/** Labels for the lower-page blocks the reader can reorder. */
var ORDERABLE_LABELS = {
	"platform-modules": "Careers, Jobs, BizConnect and Tech",
	"live-jobs": "Live jobs",
	"live-events": "Live events",
	"themed-bands": "Themed bands",
	recipes: "Recipes",
	"for-you": "For You across LedgerlinePress",
	"editorial-sections": "Editorial sections",
	icymi: "In Case You Missed It"
};
var ORDERABLE_SECTION_KEYS = [
	"platform-modules",
	"live-jobs",
	"live-events",
	"themed-bands",
	"recipes",
	"for-you",
	"editorial-sections",
	"icymi"
];
//#endregion
//#region src/lib/news/home-prefs.ts
/**
* Homepage personalisation preferences (strategy sections 6, 8, 11 and 12).
*
* Stored in the existing `follows` table, so no schema change is needed:
*   category     -> followed topics                    (also written by follow buttons)
*   franchise    -> followed franchises
*   service_pin  -> pinned services (key = nav href)
*   home_hide    -> homepage sections the reader hid
*   home_pref    -> feed balance ("feed_balance:<value>")
*   home_location-> counties chosen for local news
*   interest     -> interests ("<group>:<value>", see interests.ts)
*   topic_mute   -> topics the reader muted
*   home_order   -> lower-page section order ("<NN>:<section key>")
*   rec_hide     -> stories marked "Not interested"       (feedback)
*   rec_more     -> topics marked "More like this"        (feedback)
*   rec_less     -> topics marked "Less like this"        (feedback)
*
* Pure: converts between rows and preferences and validates input. Only the
* authenticated owner ever reads or writes these rows.
*/
var EMPTY_HOME_PREFS = {
	topics: [],
	franchises: [],
	pins: [],
	hidden: [],
	feedBalance: "balanced",
	hiddenStories: [],
	locations: [],
	interests: [],
	mutedTopics: [],
	sectionOrder: [],
	jobPrefs: [],
	moreLike: [],
	lessLike: []
};
/** Rows the preferences form replaces on save. */
var PREF_FOLLOW_TYPES = [
	"category",
	"franchise",
	"service_pin",
	"home_hide",
	"home_pref",
	"home_location",
	"interest",
	"topic_mute",
	"home_order",
	"job_pref"
];
/** Feedback rows: changed by the controls on the page, not by the form. */
var FEEDBACK_FOLLOW_TYPES = [
	"rec_hide",
	"rec_more",
	"rec_less"
];
/** Every homepage row. Reset clears all of them. */
var ALL_HOME_FOLLOW_TYPES = [...PREF_FOLLOW_TYPES, ...FEEDBACK_FOLLOW_TYPES];
var MAX_ITEMS = 60;
var MAX_KEY = 80;
var KEY_RE = /^[a-z0-9][a-z0-9_\-.:]{0,79}$/i;
var HREF_RE = /^\/[a-z0-9_\-./]{0,79}$/i;
var STORY_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_\-.:]{0,79}$/;
var BALANCE_PREFIX = "feed_balance:";
/** Admin editorial sections are hidden by key "ed:<section slug>". */
var EDITORIAL_HIDE_RE = /^ed:[a-z0-9][a-z0-9_\-]{0,70}$/;
function isHideKey(k) {
	return HIDEABLE_SECTION_KEYS.includes(k) || EDITORIAL_HIDE_RE.test(k);
}
function isStoryId(v) {
	return typeof v === "string" && STORY_ID_RE.test(v);
}
function orderKey(pos, section) {
	return `${String(pos).padStart(2, "0")}:${section}`;
}
/** Turns stored rows into preferences. Unknown or invalid rows are ignored. */
function prefsFromRows(rows) {
	const out = {
		...EMPTY_HOME_PREFS,
		topics: [],
		franchises: [],
		pins: [],
		hidden: [],
		hiddenStories: [],
		locations: [],
		interests: [],
		mutedTopics: [],
		sectionOrder: [],
		jobPrefs: [],
		moreLike: [],
		lessLike: []
	};
	const orderRows = [];
	for (const r of rows) {
		const key = String(r.follow_key || "");
		switch (r.follow_type) {
			case "category":
				if (out.topics.length < MAX_ITEMS && KEY_RE.test(key)) out.topics.push(key);
				break;
			case "franchise":
				if (out.franchises.length < MAX_ITEMS && KEY_RE.test(key)) out.franchises.push(key);
				break;
			case "service_pin":
				if (out.pins.length < MAX_ITEMS && HREF_RE.test(key)) out.pins.push(key);
				break;
			case "home_hide":
				if (isHideKey(key) && !out.hidden.includes(key)) out.hidden.push(key);
				break;
			case "home_pref":
				if (key.startsWith(BALANCE_PREFIX)) {
					const v = key.slice(13);
					if (FEED_BALANCES.includes(v)) out.feedBalance = v;
				}
				break;
			case "home_location":
				if (out.locations.length < 3 && isLocationSlug(key) && !out.locations.includes(key)) out.locations.push(key);
				break;
			case "interest":
				if (out.interests.length < 40 && isInterestKey(key) && !out.interests.includes(key)) out.interests.push(key);
				break;
			case "topic_mute":
				if (out.mutedTopics.length < MAX_ITEMS && KEY_RE.test(key)) out.mutedTopics.push(key);
				break;
			case "home_order": {
				const i = key.indexOf(":");
				const pos = Number(key.slice(0, i));
				const section = key.slice(i + 1);
				if (i > 0 && Number.isFinite(pos) && ORDERABLE_SECTION_KEYS.includes(section)) orderRows.push({
					pos,
					section
				});
				break;
			}
			case "job_pref":
				if ((key.startsWith("employment:") && isEmployment(key.slice(11)) || key.startsWith("experience:") && isExperience(key.slice(11))) && out.jobPrefs.length < 8 && !out.jobPrefs.includes(key)) out.jobPrefs.push(key);
				break;
			case "rec_hide":
				if (out.hiddenStories.length < 500 && isStoryId(key)) out.hiddenStories.push(key);
				break;
			case "rec_more":
				if (out.moreLike.length < 30 && KEY_RE.test(key)) out.moreLike.push(key);
				break;
			case "rec_less": if (out.lessLike.length < 30 && KEY_RE.test(key)) out.lessLike.push(key);
		}
	}
	out.topics = out.topics.filter((t) => !out.mutedTopics.includes(t));
	out.lessLike = out.lessLike.filter((t) => !out.moreLike.includes(t));
	out.sectionOrder = orderRows.sort((a, b) => a.pos - b.pos).map((x) => x.section).filter((s, i, arr) => arr.indexOf(s) === i);
	return out;
}
/** Turns preferences into the rows that store them (form-controlled rows only). */
function rowsFromPrefs(p) {
	const rows = [];
	for (const k of p.topics) rows.push({
		follow_type: "category",
		follow_key: k
	});
	for (const k of p.franchises) rows.push({
		follow_type: "franchise",
		follow_key: k
	});
	for (const k of p.pins) rows.push({
		follow_type: "service_pin",
		follow_key: k
	});
	for (const k of p.hidden) rows.push({
		follow_type: "home_hide",
		follow_key: k
	});
	for (const k of p.locations) rows.push({
		follow_type: "home_location",
		follow_key: k
	});
	for (const k of p.interests) rows.push({
		follow_type: "interest",
		follow_key: k
	});
	for (const k of p.mutedTopics) rows.push({
		follow_type: "topic_mute",
		follow_key: k
	});
	for (const k of p.jobPrefs) rows.push({
		follow_type: "job_pref",
		follow_key: k
	});
	p.sectionOrder.forEach((section, i) => rows.push({
		follow_type: "home_order",
		follow_key: orderKey(i, section)
	}));
	rows.push({
		follow_type: "home_pref",
		follow_key: `${BALANCE_PREFIX}${p.feedBalance}`
	});
	return rows;
}
function cleanList(v, allow, max = MAX_ITEMS) {
	if (!Array.isArray(v)) return [];
	const out = [];
	for (const raw of v) {
		if (typeof raw !== "string") continue;
		const k = raw.trim().slice(0, MAX_KEY);
		if (!k || !allow(k)) continue;
		if (!out.includes(k)) out.push(k);
		if (out.length >= max) break;
	}
	return out;
}
/**
* Validates untrusted input from the browser. Anything malformed is dropped, so a bad
* request can never write unexpected rows. Feedback (hidden stories, more/less like
* this) is never accepted here: it changes only through the feedback controls.
*/
function sanitizePrefs(input) {
	const o = input && typeof input === "object" ? input : {};
	const balance = FEED_BALANCES.includes(String(o.feedBalance)) ? o.feedBalance : "balanced";
	const mutedTopics = cleanList(o.mutedTopics, (k) => KEY_RE.test(k));
	return {
		topics: cleanList(o.topics, (k) => KEY_RE.test(k)).filter((t) => !mutedTopics.includes(t)),
		franchises: cleanList(o.franchises, (k) => KEY_RE.test(k)),
		pins: cleanList(o.pins, (k) => HREF_RE.test(k)),
		hidden: cleanList(o.hidden, (k) => isHideKey(k)),
		feedBalance: balance,
		hiddenStories: [],
		locations: cleanList(o.locations, (k) => isLocationSlug(k), 3),
		interests: cleanList(o.interests, (k) => isInterestKey(k), 40),
		mutedTopics,
		jobPrefs: cleanList(o.jobPrefs, (k) => k.startsWith("employment:") && isEmployment(k.slice(11)) || k.startsWith("experience:") && isExperience(k.slice(11)), 8),
		sectionOrder: cleanList(o.sectionOrder, (k) => ORDERABLE_SECTION_KEYS.includes(k), ORDERABLE_SECTION_KEYS.length),
		moreLike: [],
		lessLike: []
	};
}
//#endregion
export { prefsFromRows as a, HOME_SECTIONS as c, isStoryId as i, ORDERABLE_LABELS as l, EMPTY_HOME_PREFS as n, rowsFromPrefs as o, PREF_FOLLOW_TYPES as r, sanitizePrefs as s, ALL_HOME_FOLLOW_TYPES as t, ORDERABLE_SECTION_KEYS as u };

//# sourceMappingURL=home-prefs-FOdQ_LPW.js.map