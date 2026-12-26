//#region src/lib/news/nav-hubs.ts
/**
* Hub pages the admin can enable, disable or delete in the navigation.
* A hub on the homepage shows only while an enabled nav link exists for its href.
*/
var NAV_CONTROLLED_HUBS = [
	"/",
	"/discover",
	"/reporters",
	"/open-feed",
	"/headlines",
	"/business",
	"/quiz",
	"/events",
	"/directory",
	"/courses",
	"/jobs",
	"/predictions",
	"/entertainment",
	"/services",
	"/career-resources",
	"/heartbridge",
	"/hope",
	"/recipes",
	"/tools",
	"/promote"
];
/** true = show. Non-hub links are never hidden by this rule. */
function hubVisible(href, enabled) {
	if (!NAV_CONTROLLED_HUBS.includes(href)) return true;
	if (enabled == null) return true;
	return enabled.includes(href);
}
//#endregion
export { hubVisible as t };

//# sourceMappingURL=nav-hubs-3jZhKx7q.js.map