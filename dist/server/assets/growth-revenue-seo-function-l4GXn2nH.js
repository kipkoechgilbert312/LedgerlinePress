import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DwxJvq-W.js";
//#region src/lib/news/growth-revenue-seo-function.ts
var createLeadOfferFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("6b5a9ee0e12d13d9b0b75992ba627f7d5ecdbb8dfd242b574ff95e3c390608b5"));
var purchaseLeadFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("c19ba23e57306cf59a933701d24e3820c3f0656099786a3c69fd2b45b45faff3"));
var listOpenLeadsFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(createSsrRpc("948c3b8dc6dd34b81de8edb23e9740617dfacf7301f2be22c1faae724487d605"));
var upsertAdvertiserAccountFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("26556fba7d7f188dbbffbc5984e82720ea93566249001c9e3de9c423f5394c21"));
var createAdCampaignFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("116ca77b643c53067ec802c14ae022dcc3e999edb3e008da46e2ec89f5499cf0"));
var listMyCampaignsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("be2ea132511524a46dd9ae34155ae93f54bf82a46199ce9e548a0b220a661489"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("8a763a01038c2712c9af1816107f1455edf6ca2e4da26d28f1df8ebe6877049d"));
createServerFn({ method: "GET" }).validator((data = {}) => data).handler(createSsrRpc("b1fc365d93c1521c92de4db07671d5d1bef79d41196c29821975e633ba918b1c"));
//#endregion
export { purchaseLeadFn as a, listOpenLeadsFn as i, createLeadOfferFn as n, upsertAdvertiserAccountFn as o, listMyCampaignsFn as r, createAdCampaignFn as t };

//# sourceMappingURL=growth-revenue-seo-function-l4GXn2nH.js.map