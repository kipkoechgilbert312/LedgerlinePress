import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
//#region src/lib/auth/service-identity.ts
var service_identity_exports = /* @__PURE__ */ __exportAll({
	SERVICE_KEYS: () => SERVICE_KEYS,
	fromServiceAuthEmail: () => fromServiceAuthEmail,
	isServiceAuthEmail: () => isServiceAuthEmail,
	normalizeHumanEmail: () => normalizeHumanEmail,
	serviceKeyFor: () => serviceKeyFor,
	serviceKeyFromAuthEmail: () => serviceKeyFromAuthEmail,
	toServiceAuthEmail: () => toServiceAuthEmail
});
/** Canonical keys for every known pathway (extra string keys still work). */
var SERVICE_KEYS = {
	author: "author",
	community_reporter: "reporter",
	reporter: "reporter",
	hope_contributor: "hope",
	hope: "hope",
	heartbridge: "heartbridge",
	soko_seller: "soko",
	soko: "soko",
	employer: "employer",
	open_feed: "openfeed",
	openfeed: "openfeed",
	savings: "wealth",
	wealth: "wealth",
	career_seeker: "seeker",
	seeker: "seeker",
	business_connect: "business",
	business: "business",
	subscriber: "reader",
	reader: "reader",
	member: "reader",
	admin: "admin",
	staff: "admin",
	advertiser: "advertiser",
	community: "community",
	entertainment: "entertainment",
	meme: "entertainment",
	creator: "entertainment",
	event_organizer: "events",
	organizer: "events",
	events: "events"
};
function normalizeHumanEmail(email) {
	return String(email || "").trim().toLowerCase().replace(/\s+/g, "");
}
/** Stable short key for any pathway string. */
function serviceKeyFor(kind) {
	const raw = String(kind || "subscriber").trim().toLowerCase();
	if (SERVICE_KEYS[raw]) return SERVICE_KEYS[raw];
	return raw.replace(/[^a-z0-9]+/g, "").slice(0, 24) || "member";
}
function toServiceAuthEmail(kind, humanEmail) {
	const norm = normalizeHumanEmail(humanEmail);
	if (!norm || !norm.includes("@")) throw new Error("Enter a valid email address.");
	return `${serviceKeyFor(kind)}--${norm.replace(/@/g, "_at_").replace(/\+/g, "_plus_").replace(/[^a-z0-9._-]/gi, "_").slice(0, 64)}@identity.ledgerline.press`;
}
function isServiceAuthEmail(email) {
	const e = normalizeHumanEmail(email);
	return e.endsWith("@identity.ledgerline.press") && e.includes("--");
}
function fromServiceAuthEmail(authEmail) {
	const e = normalizeHumanEmail(authEmail);
	if (!isServiceAuthEmail(e)) return null;
	const local = e.split("@")[0] || "";
	const idx = local.indexOf("--");
	if (idx < 0) return null;
	return local.slice(idx + 2).replace(/_at_/g, "@").replace(/_plus_/g, "+");
}
function serviceKeyFromAuthEmail(authEmail) {
	const e = normalizeHumanEmail(authEmail);
	if (!isServiceAuthEmail(e)) return null;
	const local = e.split("@")[0] || "";
	const idx = local.indexOf("--");
	if (idx < 0) return null;
	return local.slice(0, idx);
}
//#endregion
export { service_identity_exports as a, serviceKeyFromAuthEmail as i, normalizeHumanEmail as n, toServiceAuthEmail as o, serviceKeyFor as r, isServiceAuthEmail as t };

//# sourceMappingURL=service-identity-DhQDKQJF.js.map