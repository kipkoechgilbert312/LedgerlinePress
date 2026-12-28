//#region src/lib/greeting.ts
/**
* Time-of-day greeting for post-login dashboards.
* Uses the visitor's local clock (client) or optional Date override (tests).
*/
function timeOfDayGreeting(now = /* @__PURE__ */ new Date()) {
	const h = now.getHours();
	if (h < 12) return "Good morning";
	if (h < 17) return "Good afternoon";
	return "Good evening";
}
/** e.g. "Good morning, Gilbert" */
function personalGreeting(displayName, now = /* @__PURE__ */ new Date()) {
	const g = timeOfDayGreeting(now);
	const first = (displayName || "").trim().split(/\s+/)[0];
	if (first) return `${g}, ${first}`;
	return g;
}
//#endregion
export { personalGreeting as t };

//# sourceMappingURL=greeting-CRfg9VMF.js.map