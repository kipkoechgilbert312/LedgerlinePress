import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/engagement-payments-rewards-function.ts?tss-serverfn-split
var server = () => import("./engagement-payments-rewards.server-CPVLefrn.js");
var validateAndSavePayoutDetailsFn_createServerFn_handler = createServerRpc({
	id: "0f73f16892dcf14f7f4a043b1c8b2f6abb17d0e5df13b65a059812dca96e2ed1",
	name: "validateAndSavePayoutDetailsFn",
	filename: "src/lib/news/engagement-payments-rewards-function.ts"
}, (opts) => validateAndSavePayoutDetailsFn.__executeServer(opts));
var validateAndSavePayoutDetailsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(validateAndSavePayoutDetailsFn_createServerFn_handler, async ({ data }) => {
	return (await server()).validateAndSavePayoutDetailsFn({ data });
});
var requestAutoWithdrawFn_createServerFn_handler = createServerRpc({
	id: "c86f41a30da47c082fa3ec9bb862beef40e3c7c92ea216a21fea402ac376c08b",
	name: "requestAutoWithdrawFn",
	filename: "src/lib/news/engagement-payments-rewards-function.ts"
}, (opts) => requestAutoWithdrawFn.__executeServer(opts));
var requestAutoWithdrawFn = createServerFn({ method: "POST" }).validator((d) => d || {}).handler(requestAutoWithdrawFn_createServerFn_handler, async ({ data }) => {
	return (await server()).requestAutoWithdrawFn({ data });
});
var heartbeatPresenceFn_createServerFn_handler = createServerRpc({
	id: "544f32653ff1dc3bb43999f4401994396dc66849f5c0538247eb588658bdd70d",
	name: "heartbeatPresenceFn",
	filename: "src/lib/news/engagement-payments-rewards-function.ts"
}, (opts) => heartbeatPresenceFn.__executeServer(opts));
var heartbeatPresenceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(heartbeatPresenceFn_createServerFn_handler, async ({ data }) => {
	return (await server()).heartbeatPresenceFn({ data });
});
var liveVisitorCountFn_createServerFn_handler = createServerRpc({
	id: "06956cc7a405c3dd9852f89b1ff27f5ee4e21ec02e9fdbcd45574c1721aff247",
	name: "liveVisitorCountFn",
	filename: "src/lib/news/engagement-payments-rewards-function.ts"
}, (opts) => liveVisitorCountFn.__executeServer(opts));
var liveVisitorCountFn = createServerFn({ method: "GET" }).handler(liveVisitorCountFn_createServerFn_handler, async () => {
	return (await server()).liveVisitorCountFn();
});
var getEngagementOfferFn_createServerFn_handler = createServerRpc({
	id: "39c88dd624208d3e8aa5761739e4bffa80e25bbfa8a66d538b4dcc6cb9647f42",
	name: "getEngagementOfferFn",
	filename: "src/lib/news/engagement-payments-rewards-function.ts"
}, (opts) => getEngagementOfferFn.__executeServer(opts));
var getEngagementOfferFn = createServerFn({ method: "POST" }).validator((d) => d).handler(getEngagementOfferFn_createServerFn_handler, async ({ data }) => {
	return (await server()).getEngagementOfferFn({ data });
});
var claimReturnVisitFn_createServerFn_handler = createServerRpc({
	id: "783d6f9a6d10a86bf91bb386039e7f5ff11b1cf6b1291375aaf91566c5847e8f",
	name: "claimReturnVisitFn",
	filename: "src/lib/news/engagement-payments-rewards-function.ts"
}, (opts) => claimReturnVisitFn.__executeServer(opts));
var claimReturnVisitFn = createServerFn({ method: "POST" }).validator((d) => d).handler(claimReturnVisitFn_createServerFn_handler, async ({ data }) => {
	return (await server()).claimReturnVisitFn({ data });
});
var creditActivityFn_createServerFn_handler = createServerRpc({
	id: "0c522c82c9fc65022a364186cec2c33f78e153c67883ecac3e39ad29e644503c",
	name: "creditActivityFn",
	filename: "src/lib/news/engagement-payments-rewards-function.ts"
}, (opts) => creditActivityFn.__executeServer(opts));
var creditActivityFn = createServerFn({ method: "POST" }).validator((d) => d).handler(creditActivityFn_createServerFn_handler, async ({ data }) => {
	return (await server()).creditActivityFn({ data });
});
//#endregion
export { claimReturnVisitFn_createServerFn_handler, creditActivityFn_createServerFn_handler, getEngagementOfferFn_createServerFn_handler, heartbeatPresenceFn_createServerFn_handler, liveVisitorCountFn_createServerFn_handler, requestAutoWithdrawFn_createServerFn_handler, validateAndSavePayoutDetailsFn_createServerFn_handler };

//# sourceMappingURL=engagement-payments-rewards-function-MoErfMof.js.map