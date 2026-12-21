import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/control-plane-function.ts?tss-serverfn-split
var openControlIncidentFn_createServerFn_handler = createServerRpc({
	id: "678929b9f03b7d22203228d994f43c2ddbb5e9c9f1eabcab7bd57976f90a04df",
	name: "openControlIncidentFn",
	filename: "src/lib/news/control-plane-function.ts"
}, (opts) => openControlIncidentFn.__executeServer(opts));
var openControlIncidentFn = createServerFn({ method: "POST" }).validator((d) => d).handler(openControlIncidentFn_createServerFn_handler, async ({ data }) => {
	return (await import("./control-plane.server-DkiWUwPW.js")).openControlIncidentFn({ data });
});
var resolveControlIncidentFn_createServerFn_handler = createServerRpc({
	id: "ee50bb41bf973c13a03d90ca52824391ab26cc136e3a6f32a04ac99e563bc2cd",
	name: "resolveControlIncidentFn",
	filename: "src/lib/news/control-plane-function.ts"
}, (opts) => resolveControlIncidentFn.__executeServer(opts));
var resolveControlIncidentFn = createServerFn({ method: "POST" }).validator((d) => d).handler(resolveControlIncidentFn_createServerFn_handler, async ({ data }) => {
	return (await import("./control-plane.server-DkiWUwPW.js")).resolveControlIncidentFn({ data });
});
var controlPlaneDashboardFn_createServerFn_handler = createServerRpc({
	id: "ae953b538cab93f2a415f9b94560932ac74af32f87356899f96184871e666962",
	name: "controlPlaneDashboardFn",
	filename: "src/lib/news/control-plane-function.ts"
}, (opts) => controlPlaneDashboardFn.__executeServer(opts));
var controlPlaneDashboardFn = createServerFn({ method: "GET" }).handler(controlPlaneDashboardFn_createServerFn_handler, async () => {
	return (await import("./control-plane.server-DkiWUwPW.js")).controlPlaneDashboardFn();
});
//#endregion
export { controlPlaneDashboardFn_createServerFn_handler, openControlIncidentFn_createServerFn_handler, resolveControlIncidentFn_createServerFn_handler };

//# sourceMappingURL=control-plane-function-Du4vASKh.js.map