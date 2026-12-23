//#region src/lib/news/client-engagement.ts
/**
* Client engagement tracking — deduped impressions / opens.
* Does not invent metrics; only records real browser events once per session key.
*/
var seen = /* @__PURE__ */ new Set();
function key(parts) {
	return parts.join(":");
}
function trackFeedImpression(opts) {
	if (typeof window === "undefined") return;
	const k = key([
		"imp",
		opts.contentType,
		opts.contentId,
		opts.placement || "feed"
	]);
	if (seen.has(k)) return;
	seen.add(k);
	try {
		sessionStorage.setItem("ll-eng:" + k, String(Date.now()));
	} catch {}
	import("./content-monitor-function-DKF0k8IA.js").then((n) => n.t).then((m) => m.recordContentEngagementFn({ data: {
		contentType: opts.contentType,
		contentId: opts.contentId,
		eventType: "impression",
		meta: opts.placement || "feed"
	} })).catch(() => null);
}
function trackContentOpen(opts) {
	if (typeof window === "undefined") return;
	const k = key([
		"open",
		opts.contentType,
		opts.contentId
	]);
	if (seen.has(k)) return;
	seen.add(k);
	import("./content-monitor-function-DKF0k8IA.js").then((n) => n.t).then((m) => m.recordContentEngagementFn({ data: {
		contentType: opts.contentType,
		contentId: opts.contentId,
		eventType: "open"
	} })).catch(() => null);
}
//#endregion
export { trackFeedImpression as n, trackContentOpen as t };

//# sourceMappingURL=client-engagement-B7pDQGNn.js.map