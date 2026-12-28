import "./useMatch-BvoPxOiV.js";
import "./useSelector-BB4-9KMj.js";
import { t as useRouter } from "./useRouter-B3-b4d5V.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BzDUA3nz.js";
import { t as authMiddleware } from "./middleware-BSHgyHUh.js";
//#region node_modules/@tanstack/react-router/dist/esm/useRouterState.js
/**
* Subscribe to the router's state store with optional selection and
* structural sharing for render optimization.
*
* Options:
* - `select`: Project the full router state to a derived slice
* - `structuralSharing`: Replace-equal semantics for stable references
* - `router`: Read state from a specific router instance instead of context
*
* @returns The selected router state (or the full state by default).
* @link https://tanstack.com/router/latest/docs/framework/react/api/router/useRouterStateHook
*/
function useRouterState(opts) {
	const contextRouter = useRouter({ warn: opts?.router === void 0 });
	const router = opts?.router || contextRouter;
	{
		const state = router.stores.__store.get();
		return opts?.select ? opts.select(state) : state;
	}
}
//#endregion
//#region src/lib/news/account-pathways-function.ts
/** Public: pathways the register, login and chooser screens show (staff excluded). */
var accountPathwaysFn = createServerFn({ method: "GET" }).handler(createSsrRpc("4dd334e3ebbb78e099ead327029c36910f24c1e25f54bf792526a820ec3c2645"));
/** Admin: save the copy of one pathway. */
var adminSavePathwayFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	key: String(d?.key ?? "").slice(0, 60),
	fields: d?.fields && typeof d.fields === "object" ? d.fields : {}
})).handler(createSsrRpc("fa4ccfb9cb84869ef702323b10dd4944698875a1a98c58ee8c9c01519beb61c7"));
//#endregion
export { adminSavePathwayFn as n, useRouterState as r, accountPathwaysFn as t };

//# sourceMappingURL=account-pathways-function-ocKX3HZY.js.map