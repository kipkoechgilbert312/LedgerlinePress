import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/growth-revenue-seo-function.ts?tss-serverfn-split
var server = () => import("./growth-revenue-seo.server-BQIxXjT4.js");
var createLeadOfferFn_createServerFn_handler = createServerRpc({
	id: "6b5a9ee0e12d13d9b0b75992ba627f7d5ecdbb8dfd242b574ff95e3c390608b5",
	name: "createLeadOfferFn",
	filename: "src/lib/news/growth-revenue-seo-function.ts"
}, (opts) => createLeadOfferFn.__executeServer(opts));
var createLeadOfferFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createLeadOfferFn_createServerFn_handler, async ({ data }) => (await server()).createLeadOfferFn({ data }));
var purchaseLeadFn_createServerFn_handler = createServerRpc({
	id: "c19ba23e57306cf59a933701d24e3820c3f0656099786a3c69fd2b45b45faff3",
	name: "purchaseLeadFn",
	filename: "src/lib/news/growth-revenue-seo-function.ts"
}, (opts) => purchaseLeadFn.__executeServer(opts));
var purchaseLeadFn = createServerFn({ method: "POST" }).validator((data) => data).handler(purchaseLeadFn_createServerFn_handler, async ({ data }) => (await server()).purchaseLeadFn({ data }));
var listOpenLeadsFn_createServerFn_handler = createServerRpc({
	id: "948c3b8dc6dd34b81de8edb23e9740617dfacf7301f2be22c1faae724487d605",
	name: "listOpenLeadsFn",
	filename: "src/lib/news/growth-revenue-seo-function.ts"
}, (opts) => listOpenLeadsFn.__executeServer(opts));
var listOpenLeadsFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(listOpenLeadsFn_createServerFn_handler, async ({ data }) => (await server()).listOpenLeadsFn({ data }));
var upsertAdvertiserAccountFn_createServerFn_handler = createServerRpc({
	id: "26556fba7d7f188dbbffbc5984e82720ea93566249001c9e3de9c423f5394c21",
	name: "upsertAdvertiserAccountFn",
	filename: "src/lib/news/growth-revenue-seo-function.ts"
}, (opts) => upsertAdvertiserAccountFn.__executeServer(opts));
var upsertAdvertiserAccountFn = createServerFn({ method: "POST" }).validator((data) => data).handler(upsertAdvertiserAccountFn_createServerFn_handler, async ({ data }) => (await server()).upsertAdvertiserAccountFn({ data }));
var createAdCampaignFn_createServerFn_handler = createServerRpc({
	id: "116ca77b643c53067ec802c14ae022dcc3e999edb3e008da46e2ec89f5499cf0",
	name: "createAdCampaignFn",
	filename: "src/lib/news/growth-revenue-seo-function.ts"
}, (opts) => createAdCampaignFn.__executeServer(opts));
var createAdCampaignFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createAdCampaignFn_createServerFn_handler, async ({ data }) => (await server()).createAdCampaignFn({ data }));
var listMyCampaignsFn_createServerFn_handler = createServerRpc({
	id: "be2ea132511524a46dd9ae34155ae93f54bf82a46199ce9e548a0b220a661489",
	name: "listMyCampaignsFn",
	filename: "src/lib/news/growth-revenue-seo-function.ts"
}, (opts) => listMyCampaignsFn.__executeServer(opts));
var listMyCampaignsFn = createServerFn({ method: "GET" }).handler(listMyCampaignsFn_createServerFn_handler, async () => (await server()).listMyCampaignsFn());
var createSponsoredPlacementFn_createServerFn_handler = createServerRpc({
	id: "8a763a01038c2712c9af1816107f1455edf6ca2e4da26d28f1df8ebe6877049d",
	name: "createSponsoredPlacementFn",
	filename: "src/lib/news/growth-revenue-seo-function.ts"
}, (opts) => createSponsoredPlacementFn.__executeServer(opts));
var createSponsoredPlacementFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSponsoredPlacementFn_createServerFn_handler, async ({ data }) => (await server()).createSponsoredPlacementFn({ data }));
var listLiveSponsoredFn_createServerFn_handler = createServerRpc({
	id: "b1fc365d93c1521c92de4db07671d5d1bef79d41196c29821975e633ba918b1c",
	name: "listLiveSponsoredFn",
	filename: "src/lib/news/growth-revenue-seo-function.ts"
}, (opts) => listLiveSponsoredFn.__executeServer(opts));
var listLiveSponsoredFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(listLiveSponsoredFn_createServerFn_handler, async ({ data }) => (await server()).listLiveSponsoredFn({ data }));
//#endregion
export { createAdCampaignFn_createServerFn_handler, createLeadOfferFn_createServerFn_handler, createSponsoredPlacementFn_createServerFn_handler, listLiveSponsoredFn_createServerFn_handler, listMyCampaignsFn_createServerFn_handler, listOpenLeadsFn_createServerFn_handler, purchaseLeadFn_createServerFn_handler, upsertAdvertiserAccountFn_createServerFn_handler };

//# sourceMappingURL=growth-revenue-seo-function-Be6_pxCn.js.map