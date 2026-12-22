import { n as Outlet } from "./Match-CmTGu79Z.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useChildMatches } from "./Matches-DgV7aSib.js";
//#region src/components/route-parent.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* For a page that also has sub-routes (e.g. /reporters and /reporters/dashboard):
* show the sub-route when one matches, otherwise the page itself.
*/
function routeParent(Page) {
	return function RouteParent() {
		return useChildMatches({ select: (matches) => matches.length > 0 }) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Page, {});
	};
}
//#endregion
export { routeParent as t };

//# sourceMappingURL=route-parent-CcsexGIa.js.map