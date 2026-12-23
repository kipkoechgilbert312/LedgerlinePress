import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--JoMuPOz.js";
//#region src/lib/news/spaces-function.ts
var listSpaceCategoriesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("a2871254ccc2e77a4ca5f6f2f7a266f177f23f0e8b0fe072d29353e4016ca9a4"));
var listSpacePlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("d8c4d582cdf4e6664eb6f2710ed67962ba7a867a7ef4a63e481e06bf19e6eb72"));
var searchServicesFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("12f142e5677df0c0fc64869bbe1f01c12be7834a65699785d6b434cccb9a27cf"));
var getServiceBySlugFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("9130c8fd3043e5111ed9787f2e970b4f3db46b8c1effd93a45c5f479ac5ca5db"));
var getSpacePublicFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(createSsrRpc("d5e43e580a5627aea4526654dd3c0294828892ee0f6d7e1ae9bdaa4b9c127f41"));
var featuredServicesFn = createServerFn({ method: "GET" }).validator((limit) => limit ?? 8).handler(createSsrRpc("aaa59ff4ba304a7d97a3a6720c48761e137ad1cb9df7c6bf8a74475f935a33ef"));
var mySpaceFn = createServerFn({ method: "GET" }).handler(createSsrRpc("4e28dad896933baee09478692fcd6cf705596e46ddacdac1065e22404abfadd8"));
var updateMySpaceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("8331b8c7030a91423550dc2604c5df0872ed13b0973cb60115e21f72b56c9cdf"));
var acceptSpaceTermsFn = createServerFn({ method: "POST" }).handler(createSsrRpc("c573080afe7257416b88fee4b36ffaa8c94683c98a60e3c8cfef4287cf748251"));
var saveServiceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b6f5a959bfe17940874a75e127b9ae2edb136a558d83c93c7cf81802c79fb726"));
var deleteServiceFn = createServerFn({ method: "POST" }).validator((id) => id).handler(createSsrRpc("d0061904d0ad07e31a1bdf3863cbb75c3489b79807760e4ee0ab0a20295d1029"));
var recordServiceClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("23871e7c969dfdcae175069184d23eede88c563426e2fb117b21fc8513409080"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("398ee688bcd12209ced4aebf9bdd7e7dd05ad17674aa21864d31dc748967abc5"));
var submitSpaceRequestPaidFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("49c941023b8dec2ac9cc9c8c834d79bdb4a49b5e6c3360376cf7ab9805127413"));
//#endregion
export { getSpacePublicFn as a, mySpaceFn as c, searchServicesFn as d, submitSpaceRequestPaidFn as f, getServiceBySlugFn as i, recordServiceClickFn as l, deleteServiceFn as n, listSpaceCategoriesFn as o, updateMySpaceFn as p, featuredServicesFn as r, listSpacePlansFn as s, acceptSpaceTermsFn as t, saveServiceFn as u };

//# sourceMappingURL=spaces-function-DNs76Hhx.js.map