import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/predictions-ops-function.ts?tss-serverfn-split
var listPredictionsFn_createServerFn_handler = createServerRpc({
	id: "966953bb94f6b84342090bdb0deea629af885de6ea6bea2d9f3e5847ec4e5b48",
	name: "listPredictionsFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => listPredictionsFn.__executeServer(opts));
var listPredictionsFn = createServerFn({ method: "GET" }).validator((data) => data).handler(listPredictionsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).listPredictionsFn(data);
});
var getPredictionDetailFn_createServerFn_handler = createServerRpc({
	id: "fc9171dcf72ab52f85ee57ffe3bd7419d2e15b72ee18ca359a3051298e76b924",
	name: "getPredictionDetailFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => getPredictionDetailFn.__executeServer(opts));
var getPredictionDetailFn = createServerFn({ method: "GET" }).validator((data) => data).handler(getPredictionDetailFn_createServerFn_handler, async ({ data }) => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).getPredictionDetailFn({ data });
});
var unlockPredictionFn_createServerFn_handler = createServerRpc({
	id: "1ca67f46e03248522c0dd62339dbb64d807c1acfdc4d0a0c9b74a41d6ed87a57",
	name: "unlockPredictionFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => unlockPredictionFn.__executeServer(opts));
var unlockPredictionFn = createServerFn({ method: "POST" }).validator((data) => data).handler(unlockPredictionFn_createServerFn_handler, async ({ data }) => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).unlockPredictionFn({ data });
});
var adminSavePredictionFn_createServerFn_handler = createServerRpc({
	id: "810a09cf0a1829e2ed19368169e0cdb95fb8970444c2d3891afd8556ea9a73e4",
	name: "adminSavePredictionFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => adminSavePredictionFn.__executeServer(opts));
var adminSavePredictionFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSavePredictionFn_createServerFn_handler, async ({ data }) => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).adminSavePredictionFn({ data });
});
var getPaymentLogosFn_createServerFn_handler = createServerRpc({
	id: "ca393302b33c227d2067ec7116249566c7c140265d0e8a32b91c708e259cae54",
	name: "getPaymentLogosFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => getPaymentLogosFn.__executeServer(opts));
var getPaymentLogosFn = createServerFn({ method: "GET" }).handler(getPaymentLogosFn_createServerFn_handler, async () => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).getPaymentLogosFn();
});
var getUpdateStatusFn_createServerFn_handler = createServerRpc({
	id: "00639e0a1eaf1509e0ed9dca4dddee9063ecc19237a5a351312435664e4e5736",
	name: "getUpdateStatusFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => getUpdateStatusFn.__executeServer(opts));
var getUpdateStatusFn = createServerFn({ method: "GET" }).handler(getUpdateStatusFn_createServerFn_handler, async () => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).getUpdateStatusFn();
});
var markCodeDeployedFn_createServerFn_handler = createServerRpc({
	id: "be41717289fdcde0d1214f9d93f049ff29b4d856c8b5035ff20db3d91e94d3b7",
	name: "markCodeDeployedFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => markCodeDeployedFn.__executeServer(opts));
var markCodeDeployedFn = createServerFn({ method: "POST" }).validator((data) => data).handler(markCodeDeployedFn_createServerFn_handler, async ({ data }) => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).markCodeDeployedFn({ data });
});
var setUpdateAvailableFn_createServerFn_handler = createServerRpc({
	id: "9721b61c37847b2b0f644fc4e058eefcd7b4d5a19fc3024257a1f95cea63dae3",
	name: "setUpdateAvailableFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => setUpdateAvailableFn.__executeServer(opts));
var setUpdateAvailableFn = createServerFn({ method: "POST" }).validator((data) => data).handler(setUpdateAvailableFn_createServerFn_handler, async ({ data }) => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).setUpdateAvailableFn({ data });
});
var getCleanerSettingsFn_createServerFn_handler = createServerRpc({
	id: "d8bb8be9e1a185b0f10e4197c3e4d28d84ace76f0d5bd48dcd76678cd1e08eaa",
	name: "getCleanerSettingsFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => getCleanerSettingsFn.__executeServer(opts));
var getCleanerSettingsFn = createServerFn({ method: "GET" }).handler(getCleanerSettingsFn_createServerFn_handler, async () => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).getCleanerSettingsFn();
});
var saveCleanerSettingsFn_createServerFn_handler = createServerRpc({
	id: "857715c6a0c9b65a5c4673295172ca1a338c41d6b280721ab8a84b73578f2b72",
	name: "saveCleanerSettingsFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => saveCleanerSettingsFn.__executeServer(opts));
var saveCleanerSettingsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(saveCleanerSettingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).saveCleanerSettingsFn({ data });
});
var runSiteCleanerFn_createServerFn_handler = createServerRpc({
	id: "864e66e9171243d64f7da6745767f195bbf760f5155ecd69053629fb4c23a529",
	name: "runSiteCleanerFn",
	filename: "src/lib/news/predictions-ops-function.ts"
}, (opts) => runSiteCleanerFn.__executeServer(opts));
var runSiteCleanerFn = createServerFn({ method: "POST" }).handler(runSiteCleanerFn_createServerFn_handler, async () => {
	return (await import("./predictions-ops.server-DVjmExbk.js")).runSiteCleanerFn();
});
//#endregion
export { adminSavePredictionFn_createServerFn_handler, getCleanerSettingsFn_createServerFn_handler, getPaymentLogosFn_createServerFn_handler, getPredictionDetailFn_createServerFn_handler, getUpdateStatusFn_createServerFn_handler, listPredictionsFn_createServerFn_handler, markCodeDeployedFn_createServerFn_handler, runSiteCleanerFn_createServerFn_handler, saveCleanerSettingsFn_createServerFn_handler, setUpdateAvailableFn_createServerFn_handler, unlockPredictionFn_createServerFn_handler };

//# sourceMappingURL=predictions-ops-function-Dfs2Gxna.js.map