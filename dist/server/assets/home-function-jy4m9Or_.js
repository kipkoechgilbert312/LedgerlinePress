import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { p as fetchHome } from "./store.server-DR0IVumt.js";
import { t as emptyHome } from "./safe-chrome-_yx_Q0Dm.js";
import "./types-ClB7Um9g.js";
import { withResolvedTenant } from "./bootstrap.server-CaKOcLnp.js";
//#region src/lib/news/home-function.ts?tss-serverfn-split
async function hostFromRequest() {
	try {
		const { getRequest } = await import("./server-BEyVq8C3.js").then((n) => n.t);
		const req = getRequest();
		return {
			host: String(req.headers.get("x-forwarded-host") || req.headers.get("host") || ""),
			pathname: new URL(req.url || "http://localhost/").pathname
		};
	} catch {
		return {
			host: "",
			pathname: "/"
		};
	}
}
var getHome_createServerFn_handler = createServerRpc({
	id: "6c87739f67c3dd52a930a90391f6b50583730b35c3b9950404c6b4b5b8e5ee87",
	name: "getHome",
	filename: "src/lib/news/home-function.ts"
}, (opts) => getHome.__executeServer(opts));
var getHome = createServerFn({ method: "GET" }).handler(getHome_createServerFn_handler, async () => {
	try {
		const { host, pathname } = await hostFromRequest();
		return await withResolvedTenant({
			host,
			pathname
		}, async (tenantId) => {
			const { getSecuritySettings } = await import("./settings.server-BVGrUZsx.js").then((n) => n.r);
			const { cachedHome } = await import("./home-cache.server-B9jvpSkC.js");
			const { homeCacheSec } = await getSecuritySettings();
			const data = await cachedHome(`${tenantId}|${host}`, homeCacheSec, fetchHome);
			if (!data || !data.chrome) return emptyHome();
			return {
				...data,
				chrome: {
					...data.chrome,
					tenantId: tenantId || "tenant-ledgerline"
				}
			};
		});
	} catch (err) {
		console.error("[getHome]", err);
		return emptyHome();
	}
});
//#endregion
export { getHome_createServerFn_handler };

//# sourceMappingURL=home-function-jy4m9Or_.js.map