//#region src/lib/news/job-signals.ts
/**
* Job-matching signals the reader can supply (decision 1 and the v5 gaps): CV skills,
* employment type and experience level. Pure: parsing and catalogues only.
*/
var EMPLOYMENT_TYPES = [
	{
		value: "full_time",
		label: "Full time"
	},
	{
		value: "part_time",
		label: "Part time"
	},
	{
		value: "contract",
		label: "Contract"
	},
	{
		value: "volunteer",
		label: "Volunteer"
	}
];
var EXPERIENCE_LEVELS = [
	{
		value: "entry",
		label: "Entry level",
		words: [
			"entry",
			"junior",
			"graduate",
			"trainee",
			"intern",
			"no experience"
		]
	},
	{
		value: "mid",
		label: "Mid level",
		words: [
			"2 years",
			"two years",
			"3 years",
			"three years",
			"mid level",
			"experienced"
		]
	},
	{
		value: "senior",
		label: "Senior",
		words: [
			"senior",
			"5 years",
			"five years",
			"lead",
			"manager",
			"head of"
		]
	}
];
/** Splits a CV's skills text into clean, unique, lowercase skill names. */
function parseSkills(text) {
	if (!text) return [];
	const out = [];
	for (const raw of String(text).split(/[,;|\n•]+/)) {
		const s = raw.trim().replace(/\s+/g, " ").toLowerCase();
		if (s.length < 2 || s.length > 60) continue;
		if (!out.includes(s)) out.push(s);
		if (out.length >= 30) break;
	}
	return out;
}
function isEmployment(v) {
	return EMPLOYMENT_TYPES.some((e) => e.value === v);
}
function isExperience(v) {
	return EXPERIENCE_LEVELS.some((e) => e.value === v);
}
/** Whether a job's text points to one of the chosen experience levels. */
function experienceMatch(text, levels) {
	const hay = text.toLowerCase();
	for (const lvl of EXPERIENCE_LEVELS) if (levels.includes(lvl.value) && lvl.words.some((w) => hay.includes(w))) return lvl.value;
	return null;
}
//#endregion
export { isExperience as a, isEmployment as i, EXPERIENCE_LEVELS as n, parseSkills as o, experienceMatch as r, EMPLOYMENT_TYPES as t };

//# sourceMappingURL=job-signals-DCO6Sgfq.js.map