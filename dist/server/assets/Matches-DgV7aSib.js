import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { i as CatchBoundary, r as renderPending, t as Match } from "./Match-CmTGu79Z.js";
import { t as rootRouteId } from "./root-DwT5UJhp.js";
import "./path-DTFZNDo5.js";
import "./load-server-wxMcOjZw.js";
import "./useMatch-BvoPxOiV.js";
import { n as useLayoutEffect } from "./utils-RRgVwoHU.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import "./useSelector-BB4-9KMj.js";
import { t as useRouter } from "./useRouter-B3-b4d5V.js";
import { n as matchContext } from "./matchContext-C0BC6Ltn.js";
//#region node_modules/@tanstack/react-router/dist/esm/Transitioner.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function settleOwner(owner, rendered) {
	const settle = owner[1];
	owner.length = 0;
	settle?.(rendered);
}
//#endregion
//#region node_modules/@tanstack/react-router/dist/esm/Matches.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Internal component that renders the router's active match tree with
* suspense, error, and not-found boundaries. Rendered by `RouterProvider`.
*/
function Matches() {
	const router = useRouter();
	const rootRoute = router.routesById[rootRouteId];
	renderPending(router, rootRoute);
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [false, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchesInner, {})] });
	return router.options.InnerWrap ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(router.options.InnerWrap, { children: inner }) : inner;
}
function MatchesInner() {
	const router = useRouter();
	const acknowledgement = router._rendered;
	const matches = router.stores.matches.get();
	const match = matches[0];
	const routeId = match?.routeId;
	useLayoutEffect(() => {
		if (acknowledgement[0] === matches) settleOwner(acknowledgement, true);
	}, [acknowledgement, matches]);
	const matchComponent = routeId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Match, { routeId }) : null;
	return router.options.disableGlobalCatchBoundary ? matchComponent : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatchBoundary, {
		getResetKey: () => match,
		onCatch: void 0,
		children: matchComponent
	});
}
function useMatches(opts) {
	const router = useRouter();
	{
		const matches = router.stores.matches.get();
		return opts?.select ? opts.select(matches) : matches;
	}
}
/**
* Read the presented route matches below the current match, or select a
* derived value from them.
*/
function useChildMatches(opts) {
	const contextRouteId = import_react.useContext(matchContext);
	return useMatches({
		select: (matches) => {
			matches = matches.slice(matches.findIndex((d) => d.routeId === contextRouteId) + 1);
			return opts?.select ? opts.select(matches) : matches;
		},
		structuralSharing: opts?.structuralSharing
	});
}
//#endregion
export { useChildMatches as n, Matches as t };

//# sourceMappingURL=Matches-DgV7aSib.js.map