import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
import { a as locationSlug, t as KENYA_COUNTIES } from "./locations-BclvZbZU.js";
import { t as INTEREST_CATALOGUE } from "./interests-D4tff-WT.js";
//#region src/lib/news/listing-ranked-function.ts?tss-serverfn-split
/**
* Server functions for the ranked job and event bands and the Next Step card. Listings
* are POST (no shared cache stores a reader's selection). The career card and roles
* are authenticated and owner-only.
*/
var COUNTY_SLUGS = new Set(KENYA_COUNTIES.map(locationSlug));
var clean = (v, max, allow) => Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.length <= 80 && (!allow || allow(x))).slice(0, max) : [];
var CAREER_VALUES = new Set(INTEREST_CATALOGUE.career.map((c) => c.value));
/** Visitor's own selections, validated. Used only to order listings, never stored. */
function listingInput(d) {
	const o = d && typeof d === "object" ? d : {};
	return {
		careerInterests: clean(o.careerInterests, 10, (s) => CAREER_VALUES.has(s)),
		skills: clean(o.skills, 20).map((x) => x.slice(0, 60)),
		employment: clean(o.employment, 4, (s) => [
			"full_time",
			"part_time",
			"contract",
			"volunteer"
		].includes(s)),
		experience: clean(o.experience, 3, (s) => [
			"entry",
			"mid",
			"senior"
		].includes(s)),
		counties: clean(o.counties, 3, (s) => COUNTY_SLUGS.has(s)),
		interestWords: clean(o.interestWords, 20).map((w) => w.slice(0, 60)),
		limit: Math.min(12, Math.max(1, Math.round(Number(o.limit) || 6)))
	};
}
var listRankedJobsFn_createServerFn_handler = createServerRpc({
	id: "b96035514ccd20870d3330b8dfd184889cbac095f5e676f2d296c197cf90ccb5",
	name: "listRankedJobsFn",
	filename: "src/lib/news/listing-ranked-function.ts"
}, (opts) => listRankedJobsFn.__executeServer(opts));
var listRankedJobsFn = createServerFn({ method: "POST" }).validator((d) => listingInput(d)).handler(listRankedJobsFn_createServerFn_handler, async ({ data }) => (await import("./listing-ranked.server-DOhVR7xF.js")).rankedJobsFor(data, data.limit));
var listRankedEventsFn_createServerFn_handler = createServerRpc({
	id: "e833d323cf8901c6c79b4bacce88884540f3dd290b2fa26acb337543e7e80138",
	name: "listRankedEventsFn",
	filename: "src/lib/news/listing-ranked-function.ts"
}, (opts) => listRankedEventsFn.__executeServer(opts));
var listRankedEventsFn = createServerFn({ method: "POST" }).validator((d) => listingInput(d)).handler(listRankedEventsFn_createServerFn_handler, async ({ data }) => (await import("./listing-ranked.server-DOhVR7xF.js")).rankedEventsFor(data, data.limit));
var getCareerNextStepFn_createServerFn_handler = createServerRpc({
	id: "8b8e48a33d9796cac7ce532cfb541c433cfe3ec5cd60f4865813a63c61025316",
	name: "getCareerNextStepFn",
	filename: "src/lib/news/listing-ranked-function.ts"
}, (opts) => getCareerNextStepFn.__executeServer(opts));
var getCareerNextStepFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getCareerNextStepFn_createServerFn_handler, async ({ context }) => {
	const mod = await import("./listing-ranked.server-DOhVR7xF.js");
	const { loadHomePrefs } = await import("./home-prefs.server-C19Oj7Qv.js");
	const careers = (await loadHomePrefs(context.userId)).interests.filter((i) => i.startsWith("career:")).map((i) => i.slice(7));
	return mod.loadCareerFacts(context.userId, careers);
});
var getMyJobSignalsFn_createServerFn_handler = createServerRpc({
	id: "3c0c7640d13857fe1ae189a7dd63349747406b2e4be61c7cf6c11d0d630d0f4e",
	name: "getMyJobSignalsFn",
	filename: "src/lib/news/listing-ranked-function.ts"
}, (opts) => getMyJobSignalsFn.__executeServer(opts));
var getMyJobSignalsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getMyJobSignalsFn_createServerFn_handler, async ({ context }) => (await import("./listing-ranked.server-DOhVR7xF.js")).loadMyJobSignals(context.userId));
var getMySpaceRolesFn_createServerFn_handler = createServerRpc({
	id: "eef8cf2d5c719fd3e612d24e5e4c41f4a01a2df1b2c9b937906686d24b8995d5",
	name: "getMySpaceRolesFn",
	filename: "src/lib/news/listing-ranked-function.ts"
}, (opts) => getMySpaceRolesFn.__executeServer(opts));
var getMySpaceRolesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getMySpaceRolesFn_createServerFn_handler, async ({ context }) => (await import("./listing-ranked.server-DOhVR7xF.js")).loadRoles(context.userId));
//#endregion
export { getCareerNextStepFn_createServerFn_handler, getMyJobSignalsFn_createServerFn_handler, getMySpaceRolesFn_createServerFn_handler, listRankedEventsFn_createServerFn_handler, listRankedJobsFn_createServerFn_handler };

//# sourceMappingURL=listing-ranked-function-BsAC81RY.js.map