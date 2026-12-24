import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/market-function.ts?tss-serverfn-split
var marketSettingsFn_createServerFn_handler = createServerRpc({
	id: "c67d68b61ce1b3d3b7f2ce891e769bc120e7a6fa20d28d7cf8e7c7db2e848b52",
	name: "marketSettingsFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => marketSettingsFn.__executeServer(opts));
var marketSettingsFn = createServerFn({ method: "GET" }).handler(marketSettingsFn_createServerFn_handler, async () => {
	return (await import("./market.server-Cqft9jYV.js")).marketSettingsFn();
});
var listMarketCategoriesFn_createServerFn_handler = createServerRpc({
	id: "d3a535a4038e083a8c747e3a286d107ed438940b9ba7a372f403c41a5059562f",
	name: "listMarketCategoriesFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => listMarketCategoriesFn.__executeServer(opts));
var listMarketCategoriesFn = createServerFn({ method: "GET" }).handler(listMarketCategoriesFn_createServerFn_handler, async () => {
	return (await import("./market.server-Cqft9jYV.js")).listMarketCategoriesFn();
});
var listMarketListingsFn_createServerFn_handler = createServerRpc({
	id: "285206f7eb5d4df893b84d21ec86f55e4f243f87c3cfe3833bc0e13f258b477c",
	name: "listMarketListingsFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => listMarketListingsFn.__executeServer(opts));
var listMarketListingsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listMarketListingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).listMarketListingsFn({ data });
});
var getMarketListingFn_createServerFn_handler = createServerRpc({
	id: "3a9db8bef90a61d3a2158fb3a27e542c2ba26f6aa5d4827d950a4330555b53bf",
	name: "getMarketListingFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => getMarketListingFn.__executeServer(opts));
var getMarketListingFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getMarketListingFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).getMarketListingFn({ data });
});
var submitMarketVerificationFn_createServerFn_handler = createServerRpc({
	id: "1840ff6f462b7f9216f4785d8ab78891167cd7f2241355f67ada462036d2d12d",
	name: "submitMarketVerificationFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => submitMarketVerificationFn.__executeServer(opts));
var submitMarketVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitMarketVerificationFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).submitMarketVerificationFn({ data });
});
var updateSellerProfileFn_createServerFn_handler = createServerRpc({
	id: "719f831cde27b72e67781d1b56a640461a1e82b623f556ea8c5e452f755adb40",
	name: "updateSellerProfileFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => updateSellerProfileFn.__executeServer(opts));
var updateSellerProfileFn = createServerFn({ method: "POST" }).validator((d) => d).handler(updateSellerProfileFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).updateSellerProfileFn({ data });
});
var listSellerPlansFn_createServerFn_handler = createServerRpc({
	id: "872b9be4b8321a3eb100f85e0238e1e761321ec2dc988bd81e1a931eb9e96c75",
	name: "listSellerPlansFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => listSellerPlansFn.__executeServer(opts));
var listSellerPlansFn = createServerFn({ method: "GET" }).handler(listSellerPlansFn_createServerFn_handler, async () => {
	return (await import("./market.server-Cqft9jYV.js")).listSellerPlansFn();
});
var subscribeSellerPlanFn_createServerFn_handler = createServerRpc({
	id: "e253aabd22cb9dd307ac8e0c1685bf9e1e38ea6a15992ef5b04c3a6e379ab0f8",
	name: "subscribeSellerPlanFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => subscribeSellerPlanFn.__executeServer(opts));
var subscribeSellerPlanFn = createServerFn({ method: "POST" }).validator((d) => d).handler(subscribeSellerPlanFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).subscribeSellerPlanFn({ data });
});
var createMarketListingFn_createServerFn_handler = createServerRpc({
	id: "f86a1925f79a9801e0765f786c54ebfb842fd9e7a795f8a6ff9d42fdcdc2d896",
	name: "createMarketListingFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => createMarketListingFn.__executeServer(opts));
var createMarketListingFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createMarketListingFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).createMarketListingFn({ data });
});
var buyMarketListingFn_createServerFn_handler = createServerRpc({
	id: "8902dd52471a9f032bbc8da6ca717a49b0c322c9b4956ffe30b1b03e5b1c453c",
	name: "buyMarketListingFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => buyMarketListingFn.__executeServer(opts));
var buyMarketListingFn = createServerFn({ method: "POST" }).validator((d) => d).handler(buyMarketListingFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).buyMarketListingFn({ data });
});
var myMarketDashboardFn_createServerFn_handler = createServerRpc({
	id: "3c691c6c3525d2a7e7b7856dd7c109f77d71eaa9fb95e57a0646d8ee8c86caea",
	name: "myMarketDashboardFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => myMarketDashboardFn.__executeServer(opts));
var myMarketDashboardFn = createServerFn({ method: "GET" }).handler(myMarketDashboardFn_createServerFn_handler, async () => {
	return (await import("./market.server-Cqft9jYV.js")).myMarketDashboardFn();
});
var listDealPackagesFn_createServerFn_handler = createServerRpc({
	id: "7897b09fe9fc4ea1f480a26ff55362f5d3473a126c100a40979e9d5bfbc6c694",
	name: "listDealPackagesFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => listDealPackagesFn.__executeServer(opts));
var listDealPackagesFn = createServerFn({ method: "GET" }).handler(listDealPackagesFn_createServerFn_handler, async () => {
	return (await import("./market.server-Cqft9jYV.js")).listDealPackagesFn();
});
var listMarketDealsFn_createServerFn_handler = createServerRpc({
	id: "acf56b29aaaeecb91f3a44c5553233c045f1b1732b43082217a7024441e52a26",
	name: "listMarketDealsFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => listMarketDealsFn.__executeServer(opts));
var listMarketDealsFn = createServerFn({ method: "GET" }).handler(listMarketDealsFn_createServerFn_handler, async () => {
	return (await import("./market.server-Cqft9jYV.js")).listMarketDealsFn();
});
var createMarketDealFn_createServerFn_handler = createServerRpc({
	id: "6a4bdaef991affb8b8007d12b9c880295a0f650b03b5fb9a7b855b4e55f89fd0",
	name: "createMarketDealFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => createMarketDealFn.__executeServer(opts));
var createMarketDealFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createMarketDealFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).createMarketDealFn({ data });
});
var redeemMarketDealFn_createServerFn_handler = createServerRpc({
	id: "065bec4eeba07ef4cf05a483e923045b0124154ec5e99e9c3709eb09acc58147",
	name: "redeemMarketDealFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => redeemMarketDealFn.__executeServer(opts));
var redeemMarketDealFn = createServerFn({ method: "POST" }).validator((d) => d).handler(redeemMarketDealFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).redeemMarketDealFn({ data });
});
var adminReviewMarketVerificationFn_createServerFn_handler = createServerRpc({
	id: "d46ef3b728b615f8d97d4ca2b5013e5f2115a84935b36b9aa953c531b4dce6de",
	name: "adminReviewMarketVerificationFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => adminReviewMarketVerificationFn.__executeServer(opts));
var adminReviewMarketVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminReviewMarketVerificationFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).adminReviewMarketVerificationFn({ data });
});
var adminSetMarketSettingsFn_createServerFn_handler = createServerRpc({
	id: "a7de3df3718e7fceeee028ec929bb8a72b97256f1374bfb9c00020a650847704",
	name: "adminSetMarketSettingsFn",
	filename: "src/lib/news/market-function.ts"
}, (opts) => adminSetMarketSettingsFn.__executeServer(opts));
var adminSetMarketSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetMarketSettingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./market.server-Cqft9jYV.js")).adminSetMarketSettingsFn({ data });
});
//#endregion
export { adminReviewMarketVerificationFn_createServerFn_handler, adminSetMarketSettingsFn_createServerFn_handler, buyMarketListingFn_createServerFn_handler, createMarketDealFn_createServerFn_handler, createMarketListingFn_createServerFn_handler, getMarketListingFn_createServerFn_handler, listDealPackagesFn_createServerFn_handler, listMarketCategoriesFn_createServerFn_handler, listMarketDealsFn_createServerFn_handler, listMarketListingsFn_createServerFn_handler, listSellerPlansFn_createServerFn_handler, marketSettingsFn_createServerFn_handler, myMarketDashboardFn_createServerFn_handler, redeemMarketDealFn_createServerFn_handler, submitMarketVerificationFn_createServerFn_handler, subscribeSellerPlanFn_createServerFn_handler, updateSellerProfileFn_createServerFn_handler };

//# sourceMappingURL=market-function-BnKPKbif.js.map