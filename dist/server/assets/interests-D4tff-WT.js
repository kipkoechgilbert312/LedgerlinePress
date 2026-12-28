//#region src/lib/news/interests.ts
/**
* Interest catalogue (strategy section 6: "choose interests"). A reader can choose
* teams and leagues, business sectors, career fields, recipe types and Hope themes,
* in addition to topics and franchises. The lists are fixed and public; an interest
* is stored only as "group:value".
*/
var INTEREST_GROUPS = [
	"team",
	"sector",
	"career",
	"recipe",
	"hope"
];
var INTEREST_CATALOGUE = {
	team: [
		{
			value: "premier-league",
			label: "Premier League"
		},
		{
			value: "la-liga",
			label: "La Liga"
		},
		{
			value: "champions-league",
			label: "Champions League"
		},
		{
			value: "afcon",
			label: "AFCON"
		},
		{
			value: "kpl",
			label: "Kenya Premier League"
		},
		{
			value: "gor-mahia",
			label: "Gor Mahia"
		},
		{
			value: "afc-leopards",
			label: "AFC Leopards"
		},
		{
			value: "harambee-stars",
			label: "Harambee Stars"
		},
		{
			value: "nba",
			label: "NBA"
		},
		{
			value: "f1",
			label: "Formula 1"
		}
	],
	sector: [
		{
			value: "agriculture",
			label: "Agriculture"
		},
		{
			value: "finance",
			label: "Finance"
		},
		{
			value: "technology",
			label: "Technology"
		},
		{
			value: "retail",
			label: "Retail"
		},
		{
			value: "energy",
			label: "Energy"
		},
		{
			value: "logistics",
			label: "Logistics"
		},
		{
			value: "tourism",
			label: "Tourism"
		},
		{
			value: "health",
			label: "Health"
		},
		{
			value: "real-estate",
			label: "Real estate"
		}
	],
	career: [
		{
			value: "ict",
			label: "ICT and IT management"
		},
		{
			value: "engineering",
			label: "Engineering"
		},
		{
			value: "finance-accounting",
			label: "Finance and accounting"
		},
		{
			value: "sales-marketing",
			label: "Sales and marketing"
		},
		{
			value: "customer-service",
			label: "Customer service"
		},
		{
			value: "healthcare",
			label: "Healthcare"
		},
		{
			value: "education",
			label: "Education"
		},
		{
			value: "operations",
			label: "Operations and process"
		}
	],
	recipe: [
		{
			value: "kenyan",
			label: "Kenyan dishes"
		},
		{
			value: "breakfast",
			label: "Breakfast"
		},
		{
			value: "quick-meals",
			label: "Quick meals"
		},
		{
			value: "vegetarian",
			label: "Vegetarian"
		},
		{
			value: "baking",
			label: "Baking"
		},
		{
			value: "drinks",
			label: "Drinks"
		}
	],
	hope: [
		{
			value: "health",
			label: "Health and wellbeing"
		},
		{
			value: "community",
			label: "Community support"
		},
		{
			value: "education",
			label: "Education and mentoring"
		},
		{
			value: "children",
			label: "Children and families"
		},
		{
			value: "environment",
			label: "Environment"
		}
	]
};
function interestKey(group, value) {
	return `${group}:${value}`;
}
/** Returns the group and value when a stored key is a known interest, else null. */
function parseInterest(key) {
	const i = key.indexOf(":");
	if (i < 1) return null;
	const group = key.slice(0, i);
	const value = key.slice(i + 1);
	if (!INTEREST_GROUPS.includes(group)) return null;
	return INTEREST_CATALOGUE[group].some((x) => x.value === value) ? {
		group,
		value
	} : null;
}
function isInterestKey(key) {
	return typeof key === "string" && parseInterest(key) !== null;
}
function interestLabel(key) {
	const p = parseInterest(key);
	if (!p) return null;
	return INTEREST_CATALOGUE[p.group].find((x) => x.value === p.value)?.label ?? null;
}
//#endregion
export { isInterestKey as a, interestLabel as i, INTEREST_GROUPS as n, interestKey as r, INTEREST_CATALOGUE as t };

//# sourceMappingURL=interests-D4tff-WT.js.map