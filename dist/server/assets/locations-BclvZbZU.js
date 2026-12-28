//#region src/lib/news/locations.ts
/**
* Locations for local relevance (strategy section 8: location). The 47 counties of
* Kenya. A story is matched to a county only when its title, dek or category names
* it, so matching is explicit and never a guess from the reader's device.
*/
var KENYA_COUNTIES = [
	"Mombasa",
	"Kwale",
	"Kilifi",
	"Tana River",
	"Lamu",
	"Taita Taveta",
	"Garissa",
	"Wajir",
	"Mandera",
	"Marsabit",
	"Isiolo",
	"Meru",
	"Tharaka Nithi",
	"Embu",
	"Kitui",
	"Machakos",
	"Makueni",
	"Nyandarua",
	"Nyeri",
	"Kirinyaga",
	"Murang'a",
	"Kiambu",
	"Turkana",
	"West Pokot",
	"Samburu",
	"Trans Nzoia",
	"Uasin Gishu",
	"Elgeyo Marakwet",
	"Nandi",
	"Baringo",
	"Laikipia",
	"Nakuru",
	"Narok",
	"Kajiado",
	"Kericho",
	"Bomet",
	"Kakamega",
	"Vihiga",
	"Bungoma",
	"Busia",
	"Siaya",
	"Kisumu",
	"Homa Bay",
	"Migori",
	"Kisii",
	"Nyamira",
	"Nairobi"
];
function locationSlug(name) {
	return name.toLowerCase().replace(/['’]/g, "").replace(/\s+/g, "-");
}
var BY_SLUG = new Map(KENYA_COUNTIES.map((c) => [locationSlug(c), c]));
function isLocationSlug(v) {
	return typeof v === "string" && BY_SLUG.has(v);
}
function locationName(slug) {
	return BY_SLUG.get(slug) ?? null;
}
/** Escapes text for use inside a regular expression. */
function escapeRe(s) {
	return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
var MATCHERS = KENYA_COUNTIES.map((name) => ({
	slug: locationSlug(name),
	re: new RegExp(`(^|[^A-Za-z])${escapeRe(name).replace(/['’]/g, "['’]")}([^A-Za-z]|$)`, "i")
}));
/**
* The county a piece of text is about, or null. When a story names several counties
* the one mentioned first wins. Only whole names match ("Nakuru" does not match
* "Nakurus").
*/
function detectLocation(...parts) {
	const text = parts.filter(Boolean).join(" ");
	if (!text) return null;
	let best = null;
	for (const m of MATCHERS) {
		const hit = m.re.exec(text);
		if (hit && (best === null || hit.index < best.at)) best = {
			slug: m.slug,
			at: hit.index
		};
	}
	return best ? best.slug : null;
}
//#endregion
export { locationSlug as a, locationName as i, detectLocation as n, isLocationSlug as r, KENYA_COUNTIES as t };

//# sourceMappingURL=locations-BclvZbZU.js.map