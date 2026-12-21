import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/self-serve-ads-function.ts?tss-serverfn-split
var listAdPlacementsFn_createServerFn_handler = createServerRpc({
	id: "bd8dbc73cb2cfe91f0b8bf604f2085e97ff1394288a6c695e17467c2c06c484c",
	name: "listAdPlacementsFn",
	filename: "src/lib/news/self-serve-ads-function.ts"
}, (opts) => listAdPlacementsFn.__executeServer(opts));
var listAdPlacementsFn = createServerFn({ method: "GET" }).handler(listAdPlacementsFn_createServerFn_handler, async () => {
	return (await import("./self-serve-ads.server-DoetKD0r.js")).listAdPlacementsFn();
});
var quoteAdCampaignFn_createServerFn_handler = createServerRpc({
	id: "8223c72b8a843f01dd3e536dde37a984d65475e62e2cd9d77656ddf812c4febc",
	name: "quoteAdCampaignFn",
	filename: "src/lib/news/self-serve-ads-function.ts"
}, (opts) => quoteAdCampaignFn.__executeServer(opts));
var quoteAdCampaignFn = createServerFn({ method: "POST" }).validator((data) => data).handler(quoteAdCampaignFn_createServerFn_handler, async ({ data }) => {
	return (await import("./self-serve-ads.server-DoetKD0r.js")).quoteAdCampaignFn({ data });
});
var createAdCampaignFn_createServerFn_handler = createServerRpc({
	id: "fbb5a7a3e46868c85ab17b6baa6ebcff4963e35895269946f4a5157aed557ec9",
	name: "createAdCampaignFn",
	filename: "src/lib/news/self-serve-ads-function.ts"
}, (opts) => createAdCampaignFn.__executeServer(opts));
var createAdCampaignFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createAdCampaignFn_createServerFn_handler, async ({ data }) => {
	return (await import("./self-serve-ads.server-DoetKD0r.js")).createAdCampaignFn({ data });
});
var myAdCampaignsFn_createServerFn_handler = createServerRpc({
	id: "1e59ee3b78e3af1534619cb93c6eea69cc0af2b1217290e64636edbd012ad62f",
	name: "myAdCampaignsFn",
	filename: "src/lib/news/self-serve-ads-function.ts"
}, (opts) => myAdCampaignsFn.__executeServer(opts));
var myAdCampaignsFn = createServerFn({ method: "GET" }).handler(myAdCampaignsFn_createServerFn_handler, async () => {
	return (await import("./self-serve-ads.server-DoetKD0r.js")).myAdCampaignsFn();
});
var adFreeTrialEligibilityFn_createServerFn_handler = createServerRpc({
	id: "41a656a02331007872c44522a7321e4a429813dd23150669e07828eb6eab7782",
	name: "adFreeTrialEligibilityFn",
	filename: "src/lib/news/self-serve-ads-function.ts"
}, (opts) => adFreeTrialEligibilityFn.__executeServer(opts));
var adFreeTrialEligibilityFn = createServerFn({ method: "GET" }).handler(adFreeTrialEligibilityFn_createServerFn_handler, async () => (await import("./self-serve-ads.server-DoetKD0r.js")).adFreeTrialEligibilityFn());
var expireEndedAdCampaignsFn_createServerFn_handler = createServerRpc({
	id: "ac6d2a1bd1a549ff415c21df8e8bc9e73e1d9f22c5ac8e54dd66b4064810c683",
	name: "expireEndedAdCampaignsFn",
	filename: "src/lib/news/self-serve-ads-function.ts"
}, (opts) => expireEndedAdCampaignsFn.__executeServer(opts));
var expireEndedAdCampaignsFn = createServerFn({ method: "POST" }).handler(expireEndedAdCampaignsFn_createServerFn_handler, async () => {
	return { expired: await (await import("./self-serve-ads.server-DoetKD0r.js")).expireEndedAdCampaigns() };
});
//#endregion
export { adFreeTrialEligibilityFn_createServerFn_handler, createAdCampaignFn_createServerFn_handler, expireEndedAdCampaignsFn_createServerFn_handler, listAdPlacementsFn_createServerFn_handler, myAdCampaignsFn_createServerFn_handler, quoteAdCampaignFn_createServerFn_handler };

//# sourceMappingURL=self-serve-ads-function-fJAFmgOl.js.map