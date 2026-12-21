import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/ad-networks.ts?tss-serverfn-split
/**
* Multi-network advertising (AdSense, Adsterra, PropellerAds, house, custom).
* All scripts and placement HTML are admin-configured — nothing hardcoded.
*/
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
async function saveAdNetworksConfig(input) {
	const sql = await getSql();
	const networksJson = JSON.stringify(input.networks || []).slice(0, 1e5);
	const a = input.assignment || {};
	await sql`
    update site_settings set
      ads_enabled = ${Boolean(input.adsEnabled)},
      ad_networks_json = ${networksJson},
      ad_placement_home_network = ${String(a.home || "").slice(0, 80)},
      ad_placement_story_network = ${String(a.story || "").slice(0, 80)},
      ad_placement_rail_network = ${String(a.rail || "").slice(0, 80)},
      ad_placement_jobs_network = ${String(a.jobs || "").slice(0, 80)},
      ad_placement_footer_network = ${String(a.footer || "").slice(0, 80)},
      ad_placement_community_network = ${String(a.community || "").slice(0, 80)},
      ad_placement_community_left_network = ${String(a.community_left || "").slice(0, 80)},
      ad_placement_community_right_network = ${String(a.community_right || "").slice(0, 80)},
      ad_placement_open_feed_network = ${String(a.open_feed || "").slice(0, 80)},
      ad_placement_live_network = ${String(a.live || "").slice(0, 80)},
      adsense_client = ${String(input.adsenseClient || "").slice(0, 40)},
      ad_slot_home = ${String(input.adSlotHome || "").slice(0, 40)},
      ad_slot_story = ${String(input.adSlotStory || "").slice(0, 40)},
      ad_slot_rail = ${String(input.adSlotRail || "").slice(0, 40)},
      updated_at = now()
    where id = 1
  `;
}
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
var adNetworksConfigFn_createServerFn_handler = createServerRpc({
	id: "d20e4abd8c03a7b39525d7d5897ffc8317d70e95e7e1bfb710b38883c950d5b0",
	name: "adNetworksConfigFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => adNetworksConfigFn.__executeServer(opts));
var adNetworksConfigFn = createServerFn({ method: "GET" }).handler(adNetworksConfigFn_createServerFn_handler, async () => getAdNetworksConfig());
var saveAdNetworksConfigFn_createServerFn_handler = createServerRpc({
	id: "9824b77dde06737a6617fa31ff994cdfce8b72af5911878f51ceb30242716521",
	name: "saveAdNetworksConfigFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => saveAdNetworksConfigFn.__executeServer(opts));
var saveAdNetworksConfigFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveAdNetworksConfigFn_createServerFn_handler, async ({ context, data }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	await saveAdNetworksConfig(data);
	return { ok: true };
});
async function getContextualAdsSettings() {
	const r = (await (await getSql())`
    select contextual_ads_enabled, contextual_ads_map,
           related_jobs_ads_enabled, related_jobs_ads_limit, related_stories_in_ads
    from site_settings where id = 1
  `)[0] || {};
	let map = {};
	try {
		map = JSON.parse(String(r.contextual_ads_map || "{}"));
	} catch {
		map = {};
	}
	return {
		enabled: r.contextual_ads_enabled === void 0 || r.contextual_ads_enabled === null ? true : flag(r.contextual_ads_enabled),
		map,
		relatedJobsEnabled: r.related_jobs_ads_enabled === void 0 || r.related_jobs_ads_enabled === null ? true : flag(r.related_jobs_ads_enabled),
		relatedJobsLimit: Math.max(1, num(r.related_jobs_ads_limit) || 4),
		relatedStoriesInAds: r.related_stories_in_ads === void 0 || r.related_stories_in_ads === null ? true : flag(r.related_stories_in_ads)
	};
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
/** Pick best network placement for article category + text keywords */
async function resolveContextualPlacement(input) {
	const cfg = await getAdNetworksConfig();
	const ctx = await getContextualAdsSettings();
	const fallback = input.fallbackPlacement || "story";
	if (!ctx.enabled) return {
		...resolvePlacement(cfg, fallback),
		matchedKey: "DEFAULT",
		reason: "contextual ads disabled"
	};
	const cat = (input.category || "").toLowerCase().trim();
	const blob = `${input.title || ""} ${input.body || ""}`.toLowerCase();
	if (cat && ctx.map[cat]?.networkId) {
		const entry = ctx.map[cat];
		const placement = entry.placement || fallback;
		const prev = cfg.assignment[placement];
		cfg.assignment[placement] = entry.networkId;
		const resolved = resolvePlacement(cfg, placement);
		cfg.assignment[placement] = prev;
		if (resolved.kind !== "empty") return {
			...resolved,
			matchedKey: cat,
			reason: `category:${cat}`
		};
	}
	let bestKey = "";
	let bestHits = 0;
	let bestEntry = null;
	for (const [key, entry] of Object.entries(ctx.map)) {
		if (key === "DEFAULT" || !entry?.keywords?.length) continue;
		let hits = 0;
		for (const kw of entry.keywords) if (kw && blob.includes(kw.toLowerCase())) hits += 1;
		if (hits > bestHits) {
			bestHits = hits;
			bestKey = key;
			bestEntry = entry;
		}
	}
	if (bestEntry?.networkId && bestHits > 0) {
		const placement = bestEntry.placement || fallback;
		const prev = cfg.assignment[placement];
		cfg.assignment[placement] = bestEntry.networkId;
		const resolved = resolvePlacement(cfg, placement);
		cfg.assignment[placement] = prev;
		if (resolved.kind !== "empty") return {
			...resolved,
			matchedKey: bestKey,
			reason: `keywords:${bestHits}`
		};
	}
	if (ctx.map.DEFAULT?.networkId) {
		const entry = ctx.map.DEFAULT;
		const placement = entry.placement || fallback;
		const prev = cfg.assignment[placement];
		cfg.assignment[placement] = entry.networkId;
		const resolved = resolvePlacement(cfg, placement);
		cfg.assignment[placement] = prev;
		return {
			...resolved,
			matchedKey: "DEFAULT",
			reason: "default map"
		};
	}
	return {
		...resolvePlacement(cfg, fallback),
		matchedKey: "fallback",
		reason: "global assignment"
	};
}
async function listRelatedJobsForContext(input) {
	const sql = await getSql();
	const ctx = await getContextualAdsSettings();
	if (!ctx.relatedJobsEnabled) return [];
	const limit = Math.min(12, input.limit || ctx.relatedJobsLimit);
	const cat = (input.category || "").trim();
	const q = (input.title || "").trim();
	const rows = await sql`
    select j.id, j.title, j.slug, j.category_id, coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name,
           cat.name as category_name, city.name as city_name
    from jobs j
    left join profiles p on p.user_id = j.company_id
    left join job_categories cat on cat.id = j.category_id
    left join job_cities city on city.id = j.city_id
    where j.status = 'published'
      and (${input.excludeId || null}::text is null or j.id <> ${input.excludeId || ""})
      and (
        (${cat} = '' or cat.name ilike ${"%" + cat + "%"} or cat.slug ilike ${"%" + cat.toLowerCase() + "%"})
        or (${q} = '' or j.title ilike ${"%" + q.split(/\s+/).slice(0, 3).join("%") + "%"}
            or j.description ilike ${"%" + (q.split(/\s+/)[0] || "") + "%"})
      )
    order by j.is_premium desc, j.published_at desc nulls last
    limit ${limit}
  `;
	if (rows.length < Math.min(2, limit)) return (await sql`
      select j.id, j.title, j.slug, coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name,
             cat.name as category_name, city.name as city_name
      from jobs j
      left join profiles p on p.user_id = j.company_id
      left join job_categories cat on cat.id = j.category_id
      left join job_cities city on city.id = j.city_id
      where j.status = 'published'
        and (${input.excludeId || null}::text is null or j.id <> ${input.excludeId || ""})
      order by j.is_premium desc, j.published_at desc nulls last
      limit ${limit}
    `).map((r) => ({
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		companyName: text(r.company_name),
		category: text(r.category_name),
		city: text(r.city_name)
	}));
	return rows.map((r) => ({
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		companyName: text(r.company_name),
		category: text(r.category_name),
		city: text(r.city_name)
	}));
}
var contextualAdForArticleFn_createServerFn_handler = createServerRpc({
	id: "4cb62825a9f5fc61b181ae40ff71062cdd8588a3a5939691a4f348b32227a1c7",
	name: "contextualAdForArticleFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => contextualAdForArticleFn.__executeServer(opts));
var contextualAdForArticleFn = createServerFn({ method: "POST" }).validator((input) => input).handler(contextualAdForArticleFn_createServerFn_handler, async ({ data }) => {
	return await resolveContextualPlacement({
		category: data.category,
		title: data.title,
		body: data.body,
		fallbackPlacement: "story"
	});
});
var relatedJobsAdFn_createServerFn_handler = createServerRpc({
	id: "7e42424d5d1ffcbf87935f1bc5e468252348fb0f79bd43daa6cc8847ec6875b6",
	name: "relatedJobsAdFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => relatedJobsAdFn.__executeServer(opts));
var relatedJobsAdFn = createServerFn({ method: "GET" }).validator((input = {}) => input).handler(relatedJobsAdFn_createServerFn_handler, async ({ data }) => listRelatedJobsForContext(data || {}));
async function getAdRotationSettings() {
	const r = (await (await getSql())`
    select ad_rotation_enabled, ad_rotation_interval_sec, ad_rotation_mode, ad_rotation_pool
    from site_settings where id = 1
  `)[0] || {};
	let pool = {};
	try {
		pool = JSON.parse(String(r.ad_rotation_pool || "{}"));
	} catch {
		pool = {};
	}
	return {
		enabled: r.ad_rotation_enabled === void 0 || r.ad_rotation_enabled === null ? true : flag(r.ad_rotation_enabled),
		intervalSec: Math.max(5, Math.min(600, num(r.ad_rotation_interval_sec) || 30)),
		mode: text(r.ad_rotation_mode) || "round_robin",
		pool
	};
}
async function listRotatingPlacements(placement) {
	const cfg = await getAdNetworksConfig();
	const rot = await getAdRotationSettings();
	if (!cfg.adsEnabled) return {
		rotation: rot,
		items: []
	};
	const poolIds = rot.pool[placement] || [];
	let networkIds = [];
	if (poolIds.length) networkIds = poolIds;
	else {
		for (const n of cfg.networks) {
			if (!n.enabled) continue;
			if (n.provider === "adsense" && (n.adsenseSlots?.[placement] || placement !== "jobs" && cfg.adsenseClient)) {
				networkIds.push(n.id);
				continue;
			}
			if (n.placements?.[placement]) networkIds.push(n.id);
		}
		const assigned = cfg.assignment[placement];
		if (assigned && !networkIds.includes(assigned)) networkIds.unshift(assigned);
	}
	const seen = /* @__PURE__ */ new Set();
	networkIds = networkIds.filter((id) => {
		if (seen.has(id)) return false;
		seen.add(id);
		return true;
	});
	const items = [];
	for (const id of networkIds) {
		const prev = cfg.assignment[placement];
		cfg.assignment[placement] = id;
		const resolved = resolvePlacement(cfg, placement);
		cfg.assignment[placement] = prev;
		if (resolved.kind !== "empty") items.push(resolved);
	}
	if (!items.length) {
		const one = resolvePlacement(cfg, placement);
		if (one.kind !== "empty") items.push(one);
	}
	return {
		rotation: rot,
		items
	};
}
var rotatingAdsFn_createServerFn_handler = createServerRpc({
	id: "c756eb084ba6d6c21f322168e0336618d71bc2239f67c50f26dfbaf1915b2fe4",
	name: "rotatingAdsFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => rotatingAdsFn.__executeServer(opts));
var rotatingAdsFn = createServerFn({ method: "GET" }).validator((input) => input).handler(rotatingAdsFn_createServerFn_handler, async ({ data }) => listRotatingPlacements(data.placement));
var STAFF = /* @__PURE__ */ new Set([
	"admin",
	"super_admin",
	"editor",
	"marketer"
]);
async function requireStaffUser(userId) {
	const rows = await (await getSql())`select role from profiles where user_id = ${userId} or id = ${userId} limit 1`;
	if (!rows[0] || !STAFF.has(String(rows[0].role || ""))) throw new Error("Staff only");
}
async function listAdPartners() {
	const sql = await getSql();
	try {
		return (await sql`
      select id, name, provider, enabled, header_script, default_html, adsense_client, notes, sort_order
      from ad_partners order by sort_order, name
    `).map((r) => ({
			id: text(r.id),
			name: text(r.name),
			provider: text(r.provider),
			enabled: flag(r.enabled),
			headerScript: text(r.header_script),
			defaultHtml: text(r.default_html),
			adsenseClient: text(r.adsense_client),
			notes: text(r.notes),
			sortOrder: Number(r.sort_order) || 100
		}));
	} catch {
		return [
			{
				id: "adsense",
				name: "Google AdSense",
				provider: "adsense",
				enabled: false,
				headerScript: "",
				defaultHtml: "",
				adsenseClient: "",
				notes: "",
				sortOrder: 10
			},
			{
				id: "adsterra",
				name: "Adsterra",
				provider: "adsterra",
				enabled: false,
				headerScript: "",
				defaultHtml: "",
				adsenseClient: "",
				notes: "",
				sortOrder: 20
			},
			{
				id: "propeller",
				name: "PropellerAds",
				provider: "propeller",
				enabled: false,
				headerScript: "",
				defaultHtml: "",
				adsenseClient: "",
				notes: "",
				sortOrder: 30
			},
			{
				id: "house",
				name: "House ads",
				provider: "house",
				enabled: true,
				headerScript: "",
				defaultHtml: "",
				adsenseClient: "",
				notes: "",
				sortOrder: 90
			}
		];
	}
}
/** Sync enabled partners into ad_networks_json so placements can use them */
async function syncPartnersIntoNetworks() {
	await getSql();
	const partners = await listAdPartners();
	const cfg = await getAdNetworksConfig();
	const byId = new Map(cfg.networks.map((n) => [n.id, n]));
	for (const p of partners) {
		const existing = byId.get(p.id);
		if (existing) {
			existing.enabled = p.enabled;
			existing.name = p.name;
			existing.provider = p.provider;
			if (p.headerScript) existing.headerScript = p.headerScript;
			if (p.adsenseClient) existing.adsenseClient = p.adsenseClient;
			if (p.defaultHtml && !existing.placements?.home) existing.placements = {
				...existing.placements || {},
				home: p.defaultHtml,
				story: p.defaultHtml
			};
		} else if (p.enabled) byId.set(p.id, {
			id: p.id,
			name: p.name,
			provider: p.provider || "custom",
			enabled: true,
			headerScript: p.headerScript,
			placements: p.defaultHtml ? {
				home: p.defaultHtml,
				story: p.defaultHtml,
				rail: p.defaultHtml
			} : {},
			adsenseClient: p.adsenseClient || void 0
		});
	}
	for (const n of byId.values()) {
		const partner = partners.find((p) => p.id === n.id);
		if (partner && !partner.enabled) n.enabled = false;
	}
	await saveAdNetworksConfig({
		adsEnabled: cfg.adsEnabled,
		networks: Array.from(byId.values()),
		assignment: cfg.assignment,
		adsenseClient: cfg.adsenseClient,
		adSlotHome: cfg.adSlotHome,
		adSlotStory: cfg.adSlotStory,
		adSlotRail: cfg.adSlotRail
	});
}
var listAdPartnersFn_createServerFn_handler = createServerRpc({
	id: "36deca6677b620f7e3a55577a2f476ec3ce51f57b71c517a533236c80c44f905",
	name: "listAdPartnersFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => listAdPartnersFn.__executeServer(opts));
var listAdPartnersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listAdPartnersFn_createServerFn_handler, async ({ context }) => {
	const uid = text(context.userId);
	if (uid) await requireStaffUser(uid);
	const partners = await listAdPartners();
	const cfg = await getAdNetworksConfig();
	return {
		partners,
		adsEnabled: cfg.adsEnabled,
		assignment: cfg.assignment
	};
});
var setAdsMasterEnabledFn_createServerFn_handler = createServerRpc({
	id: "cc9b43be794f72a63a49e929878adab0001f1daef72832b0ad09cf45848e5ae8",
	name: "setAdsMasterEnabledFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => setAdsMasterEnabledFn.__executeServer(opts));
var setAdsMasterEnabledFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setAdsMasterEnabledFn_createServerFn_handler, async ({ data, context }) => {
	await requireStaffUser(text(context.userId));
	await (await getSql())`update site_settings set ads_enabled = ${Boolean(data.enabled)}, ads_master_enabled = ${Boolean(data.enabled)} where id = 1`;
	return {
		ok: true,
		adsEnabled: !!data.enabled
	};
});
var setAdPartnerEnabledFn_createServerFn_handler = createServerRpc({
	id: "b590a865efefdf39628476fd53a2891d822d2b745a49fc6fc8bad9ac358531d4",
	name: "setAdPartnerEnabledFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => setAdPartnerEnabledFn.__executeServer(opts));
var setAdPartnerEnabledFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setAdPartnerEnabledFn_createServerFn_handler, async ({ data, context }) => {
	await requireStaffUser(text(context.userId));
	await (await getSql())`
      update ad_partners set enabled = ${Boolean(data.enabled)}, updated_at = now()
      where id = ${String(data.partnerId).slice(0, 40)}
    `;
	await syncPartnersIntoNetworks().catch(() => null);
	return {
		ok: true,
		partnerId: data.partnerId,
		enabled: !!data.enabled
	};
});
var saveAdPartnerFn_createServerFn_handler = createServerRpc({
	id: "d37126a8745b656cd07e9dbfa82f7fc2452cae543cdcf7041154833a37f26938",
	name: "saveAdPartnerFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => saveAdPartnerFn.__executeServer(opts));
var saveAdPartnerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveAdPartnerFn_createServerFn_handler, async ({ data, context }) => {
	await requireStaffUser(text(context.userId));
	const sql = await getSql();
	const pid = String(data.id).slice(0, 40);
	await sql`
      insert into ad_partners (id, name, provider, enabled, header_script, default_html, adsense_client, notes)
      values (
        ${pid},
        ${String(data.name || pid).slice(0, 80)},
        ${String(data.provider || "custom").slice(0, 30)},
        ${data.enabled !== false},
        ${String(data.headerScript || "").slice(0, 2e4)},
        ${String(data.defaultHtml || "").slice(0, 2e4)},
        ${String(data.adsenseClient || "").slice(0, 40)},
        ${String(data.notes || "").slice(0, 300)}
      )
      on conflict (id) do update set
        name = coalesce(nullif(${String(data.name || "")}, ''), ad_partners.name),
        provider = coalesce(nullif(${String(data.provider || "")}, ''), ad_partners.provider),
        enabled = coalesce(${data.enabled ?? null}, ad_partners.enabled),
        header_script = coalesce(${data.headerScript != null ? String(data.headerScript).slice(0, 2e4) : null}, ad_partners.header_script),
        default_html = coalesce(${data.defaultHtml != null ? String(data.defaultHtml).slice(0, 2e4) : null}, ad_partners.default_html),
        adsense_client = coalesce(${data.adsenseClient != null ? String(data.adsenseClient).slice(0, 40) : null}, ad_partners.adsense_client),
        notes = coalesce(${data.notes != null ? String(data.notes).slice(0, 300) : null}, ad_partners.notes),
        updated_at = now()
    `;
	await syncPartnersIntoNetworks().catch(() => null);
	return {
		ok: true,
		id: pid
	};
});
var assignAdPlacementPartnerFn_createServerFn_handler = createServerRpc({
	id: "dd4aca7e60b883d51a1454566101c71de63966585ec7f174a14a5a7712b78b75",
	name: "assignAdPlacementPartnerFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => assignAdPlacementPartnerFn.__executeServer(opts));
var assignAdPlacementPartnerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(assignAdPlacementPartnerFn_createServerFn_handler, async ({ data, context }) => {
	await requireStaffUser(text(context.userId));
	const placement = data.placement;
	const networkId = String(data.networkId || "").slice(0, 80);
	const column = {
		home: "ad_placement_home_network",
		story: "ad_placement_story_network",
		rail: "ad_placement_rail_network",
		jobs: "ad_placement_jobs_network",
		footer: "ad_placement_footer_network",
		community: "ad_placement_community_network",
		community_left: "ad_placement_community_left_network",
		community_right: "ad_placement_community_right_network",
		open_feed: "ad_placement_open_feed_network",
		live: "ad_placement_live_network"
	}[placement];
	if (!column) throw new Error("Unknown placement");
	await (await getSql()).unsafe(`update site_settings set ${column} = $1, updated_at = now() where id = 1`, [networkId]);
	return {
		ok: true,
		placement,
		networkId
	};
});
var enableAdsWithPartnersFn_createServerFn_handler = createServerRpc({
	id: "add9cd5669f1c1a1650aae37c574e6f081eef55675db34b94b2b1d50645124bc",
	name: "enableAdsWithPartnersFn",
	filename: "src/lib/news/ad-networks.ts"
}, (opts) => enableAdsWithPartnersFn.__executeServer(opts));
var enableAdsWithPartnersFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(enableAdsWithPartnersFn_createServerFn_handler, async ({ data, context }) => {
	await requireStaffUser(text(context.userId));
	const sql = await getSql();
	if (data.enableAds !== false) await sql`update site_settings set ads_enabled = true, ads_master_enabled = true where id = 1`;
	const ids = Array.isArray(data.partnerIds) ? data.partnerIds : [];
	for (const pid of ids) await sql`update ad_partners set enabled = true, updated_at = now() where id = ${String(pid).slice(0, 40)}`;
	await syncPartnersIntoNetworks().catch(() => null);
	return {
		ok: true,
		adsEnabled: true,
		partnersEnabled: ids
	};
});
//#endregion
export { adNetworksConfigFn_createServerFn_handler, assignAdPlacementPartnerFn_createServerFn_handler, contextualAdForArticleFn_createServerFn_handler, enableAdsWithPartnersFn_createServerFn_handler, listAdPartnersFn_createServerFn_handler, relatedJobsAdFn_createServerFn_handler, rotatingAdsFn_createServerFn_handler, saveAdNetworksConfigFn_createServerFn_handler, saveAdPartnerFn_createServerFn_handler, setAdPartnerEnabledFn_createServerFn_handler, setAdsMasterEnabledFn_createServerFn_handler };

//# sourceMappingURL=ad-networks-BgxOkl6R.js.map