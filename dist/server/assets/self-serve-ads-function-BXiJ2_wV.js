import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
//#region src/lib/news/self-serve-ads-function.ts
var listAdPlacementsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("bd8dbc73cb2cfe91f0b8bf604f2085e97ff1394288a6c695e17467c2c06c484c"));
var quoteAdCampaignFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("8223c72b8a843f01dd3e536dde37a984d65475e62e2cd9d77656ddf812c4febc"));
var createAdCampaignFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("fbb5a7a3e46868c85ab17b6baa6ebcff4963e35895269946f4a5157aed557ec9"));
var myAdCampaignsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("1e59ee3b78e3af1534619cb93c6eea69cc0af2b1217290e64636edbd012ad62f"));
var adFreeTrialEligibilityFn = createServerFn({ method: "GET" }).handler(createSsrRpc("41a656a02331007872c44522a7321e4a429813dd23150669e07828eb6eab7782"));
createServerFn({ method: "POST" }).handler(createSsrRpc("ac6d2a1bd1a549ff415c21df8e8bc9e73e1d9f22c5ac8e54dd66b4064810c683"));
//#endregion
export { quoteAdCampaignFn as a, myAdCampaignsFn as i, createAdCampaignFn as n, listAdPlacementsFn as r, adFreeTrialEligibilityFn as t };

//# sourceMappingURL=self-serve-ads-function-BXiJ2_wV.js.map