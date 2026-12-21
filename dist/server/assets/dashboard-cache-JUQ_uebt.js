//#region src/lib/client/dashboard-cache.ts
/**
* Instant dashboard paint: restore last successful payload so shells render
* on the first frame after login (no spinner gate).
* Uses sessionStorage (tab session) + localStorage (return visits).
*/
var PREFIX = "ll-dash:";
function readDashCache(key) {
	if (typeof window === "undefined") return null;
	try {
		const ss = sessionStorage.getItem(PREFIX + key);
		if (ss) return JSON.parse(ss);
	} catch {}
	try {
		const ls = localStorage.getItem(PREFIX + key);
		if (ls) return JSON.parse(ls);
	} catch {}
	return null;
}
function writeDashCache(key, value) {
	if (typeof window === "undefined") return;
	try {
		const raw = JSON.stringify(value);
		sessionStorage.setItem(PREFIX + key, raw);
		try {
			localStorage.setItem(PREFIX + key, raw);
		} catch {}
	} catch {}
}
function dashCacheKey(scope, userId) {
	return `${scope}:${userId || "me"}`;
}
//#endregion
export { readDashCache as n, writeDashCache as r, dashCacheKey as t };

//# sourceMappingURL=dashboard-cache-JUQ_uebt.js.map