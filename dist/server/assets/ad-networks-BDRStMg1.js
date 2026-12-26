import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-GJGPx8Uo.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/ad-networks.ts
/**
* Multi-network advertising (AdSense, Adsterra, PropellerAds, house, custom).
* All scripts and placement HTML are admin-configured — nothing hardcoded.
*/
var ad_networks_exports = /* @__PURE__ */ __exportAll({
	adNetworksConfigFn: () => adNetworksConfigFn,
	contextualAdForArticleFn: () => contextualAdForArticleFn,
	getAdNetworksConfig: () => getAdNetworksConfig,
	relatedJobsAdFn: () => relatedJobsAdFn,
	resolvePlacement: () => resolvePlacement,
	rotatingAdsFn: () => rotatingAdsFn,
	saveAdNetworksConfigFn: () => saveAdNetworksConfigFn
});
function text(v) {
	return v == null ? "" : String(v);
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function getAdNetworksConfig() {
	const r = (await (await getSql())`
    select
      ads_enabled, adsense_client, ad_slot_home, ad_slot_story, ad_slot_rail,
      ad_networks_json,
      ad_placement_home_network, ad_placement_story_network,
      ad_placement_rail_network, ad_placement_jobs_network, ad_placement_footer_network,
      ad_placement_community_network, ad_placement_community_left_network, ad_placement_community_right_network,
      ad_placement_open_feed_network, ad_placement_live_network,
      jobs_adsense_slot, jobs_ad_html, jobs_ads_enabled,
      social_ads_enabled
    from site_settings where id = 1
  `)[0] || {};
	let networks = [];
	try {
		const parsed = JSON.parse(String(r.ad_networks_json || "[]"));
		if (Array.isArray(parsed)) networks = parsed;
	} catch {
		networks = [];
	}
	const client = text(r.adsense_client);
	if (client && !networks.some((n) => n.provider === "adsense")) networks.unshift({
		id: "adsense-default",
		name: "Google AdSense",
		provider: "adsense",
		enabled: flag(r.ads_enabled),
		headerScript: "",
		placements: {},
		adsenseClient: client,
		adsenseSlots: {
			home: text(r.ad_slot_home),
			story: text(r.ad_slot_story),
			rail: text(r.ad_slot_rail),
			jobs: text(r.jobs_adsense_slot)
		}
	});
	if (text(r.jobs_ad_html) && !networks.some((n) => n.id === "jobs-house")) networks.push({
		id: "jobs-house",
		name: "Jobs board house ad",
		provider: "house",
		enabled: flag(r.jobs_ads_enabled),
		headerScript: "",
		placements: { jobs: text(r.jobs_ad_html) }
	});
	return {
		adsEnabled: flag(r.ads_enabled),
		networks,
		assignment: {
			home: text(r.ad_placement_home_network) || "adsense-default",
			story: text(r.ad_placement_story_network) || "adsense-default",
			rail: text(r.ad_placement_rail_network) || "adsense-default",
			jobs: text(r.ad_placement_jobs_network) || (flag(r.jobs_ads_enabled) ? "jobs-house" : "adsense-default"),
			footer: text(r.ad_placement_footer_network) || "",
			community: text(r.ad_placement_community_network) || text(r.ad_placement_home_network) || "adsense-default",
			community_left: text(r.ad_placement_community_left_network) || "",
			community_right: text(r.ad_placement_community_right_network) || "",
			open_feed: text(r.ad_placement_open_feed_network) || "",
			live: text(r.ad_placement_live_network) || ""
		},
		adsenseClient: client,
		adSlotHome: text(r.ad_slot_home),
		adSlotStory: text(r.ad_slot_story),
		adSlotRail: text(r.ad_slot_rail)
	};
}
/** Resolve HTML or AdSense descriptor for a placement key */
function resolvePlacement(cfg, placement) {
	if (!cfg.adsEnabled) return {
		kind: "empty",
		networkId: "",
		networkName: "",
		headerScript: "",
		html: "",
		adsenseClient: "",
		adsenseSlot: ""
	};
	const networkId = cfg.assignment[placement] || "";
	const net = cfg.networks.find((n) => n.id === networkId && n.enabled);
	if (!net) {
		const legacyOk = placement === "home" || placement === "story" || placement === "rail" || placement === "community" || placement === "community_left" || placement === "community_right";
		if (cfg.adsenseClient && legacyOk) {
			let slot = cfg.adSlotRail;
			if (placement === "home" || placement === "community") slot = cfg.adSlotHome;
			else if (placement === "story") slot = cfg.adSlotStory;
			if (slot) return {
				kind: "adsense",
				networkId: "adsense-default",
				networkName: "Google AdSense",
				headerScript: "",
				html: "",
				adsenseClient: cfg.adsenseClient,
				adsenseSlot: slot
			};
		}
		return {
			kind: "empty",
			networkId: "",
			networkName: "",
			headerScript: "",
			html: "",
			adsenseClient: "",
			adsenseSlot: ""
		};
	}
	if (net.provider === "adsense") {
		const client = net.adsenseClient || cfg.adsenseClient;
		const slot = net.adsenseSlots?.[placement] || "";
		if (client && slot) return {
			kind: "adsense",
			networkId: net.id,
			networkName: net.name,
			headerScript: net.headerScript || "",
			html: "",
			adsenseClient: client,
			adsenseSlot: slot
		};
	}
	const html = net.placements?.[placement] || "";
	if (html) return {
		kind: "html",
		networkId: net.id,
		networkName: net.name,
		headerScript: net.headerScript || "",
		html,
		adsenseClient: "",
		adsenseSlot: ""
	};
	return {
		kind: "empty",
		networkId: net.id,
		networkName: net.name,
		headerScript: net.headerScript || "",
		html: "",
		adsenseClient: "",
		adsenseSlot: ""
	};
}
var adNetworksConfigFn = createServerFn({ method: "GET" }).handler(createSsrRpc("d20e4abd8c03a7b39525d7d5897ffc8317d70e95e7e1bfb710b38883c950d5b0"));
var saveAdNetworksConfigFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("9824b77dde06737a6617fa31ff994cdfce8b72af5911878f51ceb30242716521"));
var contextualAdForArticleFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("4cb62825a9f5fc61b181ae40ff71062cdd8588a3a5939691a4f348b32227a1c7"));
var relatedJobsAdFn = createServerFn({ method: "GET" }).validator((input = {}) => input).handler(createSsrRpc("7e42424d5d1ffcbf87935f1bc5e468252348fb0f79bd43daa6cc8847ec6875b6"));
var rotatingAdsFn = createServerFn({ method: "GET" }).validator((input) => input).handler(createSsrRpc("c756eb084ba6d6c21f322168e0336618d71bc2239f67c50f26dfbaf1915b2fe4"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("36deca6677b620f7e3a55577a2f476ec3ce51f57b71c517a533236c80c44f905"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cc9b43be794f72a63a49e929878adab0001f1daef72832b0ad09cf45848e5ae8"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b590a865efefdf39628476fd53a2891d822d2b745a49fc6fc8bad9ac358531d4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d37126a8745b656cd07e9dbfa82f7fc2452cae543cdcf7041154833a37f26938"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("dd4aca7e60b883d51a1454566101c71de63966585ec7f174a14a5a7712b78b75"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("add9cd5669f1c1a1650aae37c574e6f081eef55675db34b94b2b1d50645124bc"));
//#endregion
export { rotatingAdsFn as a, relatedJobsAdFn as i, ad_networks_exports as n, saveAdNetworksConfigFn as o, contextualAdForArticleFn as r, adNetworksConfigFn as t };

//# sourceMappingURL=ad-networks-BDRStMg1.js.map