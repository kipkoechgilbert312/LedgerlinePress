import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { c as readDashCache, l as rememberDashUser, o as dashCacheKey, s as lastDashUser, u as writeDashCache } from "./client-y9ixMd4p.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
//#region src/lib/client/use-dash-data.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Load dashboard data without a blocking screen: the request starts on mount
* (it does not wait for the client session check), and the last copy for the
* same user is shown while it runs.
*/
function useDashData(scope, fetcher, redact) {
	const { user } = useCurrentUserState();
	const userId = user?.id || "";
	const [state, setState] = (0, import_react.useState)({
		data: null,
		fresh: false,
		owner: ""
	});
	const [error, setError] = (0, import_react.useState)("");
	const fetchRef = (0, import_react.useRef)(fetcher);
	fetchRef.current = fetcher;
	const reload = (0, import_react.useCallback)(async () => {
		try {
			const data = await fetchRef.current();
			setState({
				data,
				fresh: true,
				owner: ""
			});
			setError("");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not load dashboard");
		}
	}, []);
	(0, import_react.useEffect)(() => {
		reload();
	}, [reload]);
	(0, import_react.useEffect)(() => {
		const owner = userId || lastDashUser();
		if (!owner) return;
		const cached = readDashCache(dashCacheKey(scope, owner));
		setState((s) => {
			if (s.fresh) return s;
			if (s.data && s.owner !== owner) return {
				data: cached,
				fresh: false,
				owner
			};
			return s.data || !cached ? s : {
				data: cached,
				fresh: false,
				owner
			};
		});
	}, [scope, userId]);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		rememberDashUser(userId);
		if (state.fresh && state.data) writeDashCache(dashCacheKey(scope, userId), redact ? redact(state.data) : state.data);
	}, [
		scope,
		userId,
		state
	]);
	return {
		data: state.data,
		error,
		reload
	};
}
//#endregion
export { useDashData as t };

//# sourceMappingURL=use-dash-data-Bo12uMDL.js.map