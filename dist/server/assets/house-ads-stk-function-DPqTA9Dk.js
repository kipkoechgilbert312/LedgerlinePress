import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/house-ads-stk-function.ts?tss-serverfn-split
var getHouseAdsForPlacementFn_createServerFn_handler = createServerRpc({
	id: "217aa38d479008ef4dacfdd49f34faa8d3d318e1c5bd62ffcdb4014f5e6da1b8",
	name: "getHouseAdsForPlacementFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => getHouseAdsForPlacementFn.__executeServer(opts));
var getHouseAdsForPlacementFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getHouseAdsForPlacementFn_createServerFn_handler, async ({ data }) => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).getHouseAdsForPlacementFn({ data });
});
var recordHouseAdClickFn_createServerFn_handler = createServerRpc({
	id: "d837407055ad8bc8e61ace618adc33f819c15b4ac0115b6c3fc3b179e0786bdd",
	name: "recordHouseAdClickFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => recordHouseAdClickFn.__executeServer(opts));
var recordHouseAdClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordHouseAdClickFn_createServerFn_handler, async ({ data }) => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).recordHouseAdClickFn({ data });
});
var recordHouseAdImpressionFn_createServerFn_handler = createServerRpc({
	id: "07f80b1ed1c82fdeee9fe76fe24fb6267b466591381c6720ece81d135eace195",
	name: "recordHouseAdImpressionFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => recordHouseAdImpressionFn.__executeServer(opts));
var recordHouseAdImpressionFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordHouseAdImpressionFn_createServerFn_handler, async ({ data }) => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).recordHouseAdImpressionFn({ data });
});
var adminSaveHouseAdFn_createServerFn_handler = createServerRpc({
	id: "860ae40001205dc398f4096e82ad38aaea7472d0204e9c5bbd0b410ce9486364",
	name: "adminSaveHouseAdFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => adminSaveHouseAdFn.__executeServer(opts));
var adminSaveHouseAdFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveHouseAdFn_createServerFn_handler, async ({ data }) => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).adminSaveHouseAdFn({ data });
});
var adminListHouseAdsFn_createServerFn_handler = createServerRpc({
	id: "492fe5497df3957f78f600f31fca4c6bec17405572822cdb76d4b127c1c53110",
	name: "adminListHouseAdsFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => adminListHouseAdsFn.__executeServer(opts));
var adminListHouseAdsFn = createServerFn({ method: "GET" }).handler(adminListHouseAdsFn_createServerFn_handler, async () => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).adminListHouseAdsFn();
});
var listAdPackagesFn_createServerFn_handler = createServerRpc({
	id: "34dd2ac73ae2b13f266649b82da118534364f902f4c067b3e4784fe5d0efb46c",
	name: "listAdPackagesFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => listAdPackagesFn.__executeServer(opts));
var listAdPackagesFn = createServerFn({ method: "GET" }).handler(listAdPackagesFn_createServerFn_handler, async () => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).listAdPackagesFn();
});
var submitHouseAdFn_createServerFn_handler = createServerRpc({
	id: "f0b85bfd8feaf8366e35254f04538d278703d34859d984bb5af7466220e7efae",
	name: "submitHouseAdFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => submitHouseAdFn.__executeServer(opts));
var submitHouseAdFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitHouseAdFn_createServerFn_handler, async ({ data }) => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).submitHouseAdFn({ data });
});
var getStkEnabledFeaturesFn_createServerFn_handler = createServerRpc({
	id: "464f80a4363ab98266550234ee5df86b22c26701eb482731ec80d7e2c812a21f",
	name: "getStkEnabledFeaturesFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => getStkEnabledFeaturesFn.__executeServer(opts));
var getStkEnabledFeaturesFn = createServerFn({ method: "GET" }).handler(getStkEnabledFeaturesFn_createServerFn_handler, async () => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).getStkEnabledFeaturesFn();
});
var adminSetStkFeatureFn_createServerFn_handler = createServerRpc({
	id: "24de93b845f55f34f761bf0eddd4b94adbec671e62358320b80ec126d1c297f8",
	name: "adminSetStkFeatureFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => adminSetStkFeatureFn.__executeServer(opts));
var adminSetStkFeatureFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetStkFeatureFn_createServerFn_handler, async ({ data }) => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).adminSetStkFeatureFn({ data });
});
var promptMpesaStkFn_createServerFn_handler = createServerRpc({
	id: "ec42e58a700e501c41460bc2bbb78378844280330db42bda9cbb867cfb0d0407",
	name: "promptMpesaStkFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => promptMpesaStkFn.__executeServer(opts));
var promptMpesaStkFn = createServerFn({ method: "POST" }).validator((d) => d).handler(promptMpesaStkFn_createServerFn_handler, async ({ data }) => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).promptMpesaStkFn({ data });
});
var confirmStkPaidFn_createServerFn_handler = createServerRpc({
	id: "06b7ba50361ed5829a851e2c32bf0b6f7bdbd1a1fca4b3bf99505c2b8e4ae7c0",
	name: "confirmStkPaidFn",
	filename: "src/lib/news/house-ads-stk-function.ts"
}, (opts) => confirmStkPaidFn.__executeServer(opts));
var confirmStkPaidFn = createServerFn({ method: "POST" }).validator((d) => d).handler(confirmStkPaidFn_createServerFn_handler, async ({ data }) => {
	return (await import("./house-ads-stk.server-VrBD2JaE.js")).confirmStkPaidFn({ data });
});
//#endregion
export { adminListHouseAdsFn_createServerFn_handler, adminSaveHouseAdFn_createServerFn_handler, adminSetStkFeatureFn_createServerFn_handler, confirmStkPaidFn_createServerFn_handler, getHouseAdsForPlacementFn_createServerFn_handler, getStkEnabledFeaturesFn_createServerFn_handler, listAdPackagesFn_createServerFn_handler, promptMpesaStkFn_createServerFn_handler, recordHouseAdClickFn_createServerFn_handler, recordHouseAdImpressionFn_createServerFn_handler, submitHouseAdFn_createServerFn_handler };

//# sourceMappingURL=house-ads-stk-function-DPqTA9Dk.js.map