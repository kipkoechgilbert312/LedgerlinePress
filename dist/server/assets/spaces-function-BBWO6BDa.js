import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/spaces-function.ts?tss-serverfn-split
var listSpaceCategoriesFn_createServerFn_handler = createServerRpc({
	id: "a2871254ccc2e77a4ca5f6f2f7a266f177f23f0e8b0fe072d29353e4016ca9a4",
	name: "listSpaceCategoriesFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => listSpaceCategoriesFn.__executeServer(opts));
var listSpaceCategoriesFn = createServerFn({ method: "GET" }).handler(listSpaceCategoriesFn_createServerFn_handler, async () => {
	return (await import("./spaces.server-C-5AQvLW.js")).listSpaceCategories();
});
var listSpacePlansFn_createServerFn_handler = createServerRpc({
	id: "d8c4d582cdf4e6664eb6f2710ed67962ba7a867a7ef4a63e481e06bf19e6eb72",
	name: "listSpacePlansFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => listSpacePlansFn.__executeServer(opts));
var listSpacePlansFn = createServerFn({ method: "GET" }).handler(listSpacePlansFn_createServerFn_handler, async () => {
	return (await import("./spaces.server-C-5AQvLW.js")).listSpacePlans();
});
var searchServicesFn_createServerFn_handler = createServerRpc({
	id: "12f142e5677df0c0fc64869bbe1f01c12be7834a65699785d6b434cccb9a27cf",
	name: "searchServicesFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => searchServicesFn.__executeServer(opts));
var searchServicesFn = createServerFn({ method: "GET" }).validator((d) => d).handler(searchServicesFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).searchServices(data);
});
var getServiceBySlugFn_createServerFn_handler = createServerRpc({
	id: "9130c8fd3043e5111ed9787f2e970b4f3db46b8c1effd93a45c5f479ac5ca5db",
	name: "getServiceBySlugFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => getServiceBySlugFn.__executeServer(opts));
var getServiceBySlugFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getServiceBySlugFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).getServiceBySlugFn({ data });
});
var getSpacePublicFn_createServerFn_handler = createServerRpc({
	id: "d5e43e580a5627aea4526654dd3c0294828892ee0f6d7e1ae9bdaa4b9c127f41",
	name: "getSpacePublicFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => getSpacePublicFn.__executeServer(opts));
var getSpacePublicFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(getSpacePublicFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).getSpacePublicFn({ data });
});
var featuredServicesFn_createServerFn_handler = createServerRpc({
	id: "aaa59ff4ba304a7d97a3a6720c48761e137ad1cb9df7c6bf8a74475f935a33ef",
	name: "featuredServicesFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => featuredServicesFn.__executeServer(opts));
var featuredServicesFn = createServerFn({ method: "GET" }).validator((limit) => limit ?? 8).handler(featuredServicesFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).featuredServices(data);
});
var mySpaceFn_createServerFn_handler = createServerRpc({
	id: "4e28dad896933baee09478692fcd6cf705596e46ddacdac1065e22404abfadd8",
	name: "mySpaceFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => mySpaceFn.__executeServer(opts));
var mySpaceFn = createServerFn({ method: "GET" }).handler(mySpaceFn_createServerFn_handler, async () => {
	return (await import("./spaces.server-C-5AQvLW.js")).mySpaceFn();
});
var updateMySpaceFn_createServerFn_handler = createServerRpc({
	id: "8331b8c7030a91423550dc2604c5df0872ed13b0973cb60115e21f72b56c9cdf",
	name: "updateMySpaceFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => updateMySpaceFn.__executeServer(opts));
var updateMySpaceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(updateMySpaceFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).updateMySpaceFn({ data });
});
var acceptSpaceTermsFn_createServerFn_handler = createServerRpc({
	id: "c573080afe7257416b88fee4b36ffaa8c94683c98a60e3c8cfef4287cf748251",
	name: "acceptSpaceTermsFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => acceptSpaceTermsFn.__executeServer(opts));
var acceptSpaceTermsFn = createServerFn({ method: "POST" }).handler(acceptSpaceTermsFn_createServerFn_handler, async () => {
	return (await import("./spaces.server-C-5AQvLW.js")).acceptSpaceTermsFn();
});
var saveServiceFn_createServerFn_handler = createServerRpc({
	id: "b6f5a959bfe17940874a75e127b9ae2edb136a558d83c93c7cf81802c79fb726",
	name: "saveServiceFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => saveServiceFn.__executeServer(opts));
var saveServiceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveServiceFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).saveServiceFn({ data });
});
var deleteServiceFn_createServerFn_handler = createServerRpc({
	id: "d0061904d0ad07e31a1bdf3863cbb75c3489b79807760e4ee0ab0a20295d1029",
	name: "deleteServiceFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => deleteServiceFn.__executeServer(opts));
var deleteServiceFn = createServerFn({ method: "POST" }).validator((id) => id).handler(deleteServiceFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).deleteServiceFn({ data });
});
var recordServiceClickFn_createServerFn_handler = createServerRpc({
	id: "23871e7c969dfdcae175069184d23eede88c563426e2fb117b21fc8513409080",
	name: "recordServiceClickFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => recordServiceClickFn.__executeServer(opts));
var recordServiceClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordServiceClickFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).recordServiceClickFn({ data });
});
var intentSearchServicesFn_createServerFn_handler = createServerRpc({
	id: "398ee688bcd12209ced4aebf9bdd7e7dd05ad17674aa21864d31dc748967abc5",
	name: "intentSearchServicesFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => intentSearchServicesFn.__executeServer(opts));
var intentSearchServicesFn = createServerFn({ method: "GET" }).validator((d) => d).handler(intentSearchServicesFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).intentSearchServicesFn({ data });
});
var submitSpaceRequestPaidFn_createServerFn_handler = createServerRpc({
	id: "49c941023b8dec2ac9cc9c8c834d79bdb4a49b5e6c3360376cf7ab9805127413",
	name: "submitSpaceRequestPaidFn",
	filename: "src/lib/news/spaces-function.ts"
}, (opts) => submitSpaceRequestPaidFn.__executeServer(opts));
var submitSpaceRequestPaidFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitSpaceRequestPaidFn_createServerFn_handler, async ({ data }) => {
	return (await import("./spaces.server-C-5AQvLW.js")).submitSpaceRequestPaid(data);
});
//#endregion
export { acceptSpaceTermsFn_createServerFn_handler, deleteServiceFn_createServerFn_handler, featuredServicesFn_createServerFn_handler, getServiceBySlugFn_createServerFn_handler, getSpacePublicFn_createServerFn_handler, intentSearchServicesFn_createServerFn_handler, listSpaceCategoriesFn_createServerFn_handler, listSpacePlansFn_createServerFn_handler, mySpaceFn_createServerFn_handler, recordServiceClickFn_createServerFn_handler, saveServiceFn_createServerFn_handler, searchServicesFn_createServerFn_handler, submitSpaceRequestPaidFn_createServerFn_handler, updateMySpaceFn_createServerFn_handler };

//# sourceMappingURL=spaces-function-BBWO6BDa.js.map