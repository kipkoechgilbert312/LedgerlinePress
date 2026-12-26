import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/newsletter-tiers-function.ts?tss-serverfn-split
var listPremiumNewsletterPlansFn_createServerFn_handler = createServerRpc({
	id: "f24e256bed1195c579aa89261af0a651e8ffc1bb2754e1acf6557fc671367d7b",
	name: "listPremiumNewsletterPlansFn",
	filename: "src/lib/news/newsletter-tiers-function.ts"
}, (opts) => listPremiumNewsletterPlansFn.__executeServer(opts));
var listPremiumNewsletterPlansFn = createServerFn({ method: "GET" }).handler(listPremiumNewsletterPlansFn_createServerFn_handler, async () => {
	return (await import("./newsletter-tiers.server-DwDywQKj.js")).listPremiumNewsletterPlans();
});
var subscribeNewsletterTierFn_createServerFn_handler = createServerRpc({
	id: "ba1dede97f90ccf533c8ebd3c47f9e6e4b19f827189ead64a4556201a2b49ab7",
	name: "subscribeNewsletterTierFn",
	filename: "src/lib/news/newsletter-tiers-function.ts"
}, (opts) => subscribeNewsletterTierFn.__executeServer(opts));
var subscribeNewsletterTierFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(subscribeNewsletterTierFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./newsletter-tiers.server-DwDywQKj.js")).subscribeNewsletterTierFn({
		data,
		context
	});
});
var confirmNewsletterSubFn_createServerFn_handler = createServerRpc({
	id: "eec98f84cab0506ed5792954033214b5c33b458c02c6cf0b2c2c0e18bfbdbabd",
	name: "confirmNewsletterSubFn",
	filename: "src/lib/news/newsletter-tiers-function.ts"
}, (opts) => confirmNewsletterSubFn.__executeServer(opts));
var confirmNewsletterSubFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(confirmNewsletterSubFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./newsletter-tiers.server-DwDywQKj.js")).confirmNewsletterSubFn({
		data,
		context
	});
});
var myNewsletterSubsFn_createServerFn_handler = createServerRpc({
	id: "9dbce8ceb3aca29d3ff9c62f063cc8f3d71149d59a7cf62f3447b932c25c5125",
	name: "myNewsletterSubsFn",
	filename: "src/lib/news/newsletter-tiers-function.ts"
}, (opts) => myNewsletterSubsFn.__executeServer(opts));
var myNewsletterSubsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myNewsletterSubsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./newsletter-tiers.server-DwDywQKj.js")).myNewsletterSubsFn({ context });
});
var listNewsletterIssuesFn_createServerFn_handler = createServerRpc({
	id: "a2b561c4083b5c0b0a55b6492fa8ce65ac7f5e56d74f148b2c19d447453b56ec",
	name: "listNewsletterIssuesFn",
	filename: "src/lib/news/newsletter-tiers-function.ts"
}, (opts) => listNewsletterIssuesFn.__executeServer(opts));
var listNewsletterIssuesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listNewsletterIssuesFn_createServerFn_handler, async ({ data }) => {
	return (await import("./newsletter-tiers.server-DwDywQKj.js")).listNewsletterIssuesFn({ data });
});
var getNewsletterIssueFn_createServerFn_handler = createServerRpc({
	id: "4809b084510565ebb5914705ec88778402a2484a69b2745ebfddd9e4b0cad6a0",
	name: "getNewsletterIssueFn",
	filename: "src/lib/news/newsletter-tiers-function.ts"
}, (opts) => getNewsletterIssueFn.__executeServer(opts));
var getNewsletterIssueFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(getNewsletterIssueFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./newsletter-tiers.server-DwDywQKj.js")).getNewsletterIssueFn({
		data,
		context
	});
});
var adminPublishNewsletterIssueFn_createServerFn_handler = createServerRpc({
	id: "0a9bee3aae504ab7e7cdc9ce53ebbc0fb1f3542d0c1dabbd210f505ba362d7f6",
	name: "adminPublishNewsletterIssueFn",
	filename: "src/lib/news/newsletter-tiers-function.ts"
}, (opts) => adminPublishNewsletterIssueFn.__executeServer(opts));
var adminPublishNewsletterIssueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminPublishNewsletterIssueFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./newsletter-tiers.server-DwDywQKj.js")).adminPublishNewsletterIssueFn({
		data,
		context
	});
});
//#endregion
export { adminPublishNewsletterIssueFn_createServerFn_handler, confirmNewsletterSubFn_createServerFn_handler, getNewsletterIssueFn_createServerFn_handler, listNewsletterIssuesFn_createServerFn_handler, listPremiumNewsletterPlansFn_createServerFn_handler, myNewsletterSubsFn_createServerFn_handler, subscribeNewsletterTierFn_createServerFn_handler };

//# sourceMappingURL=newsletter-tiers-function-B7cerllS.js.map