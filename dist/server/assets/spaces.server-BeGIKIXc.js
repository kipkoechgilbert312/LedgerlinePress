import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-GJGPx8Uo.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { r as stkPush } from "./mpesa-BNUmlvMD.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/spaces.server.ts
/**
* Provider Spaces — paid dashboards, discovery, M-Pesa provision.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function clean(s, max) {
	return s.trim().replace(/\s+/g, " ").slice(0, max);
}
function slugify(s) {
	return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "space";
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
async function getMpesaCfg() {
	const r = (await q(`select mpesa_enabled, mpesa_env, mpesa_consumer_key, mpesa_consumer_secret,
    mpesa_shortcode, mpesa_initiator, mpesa_security_credential, mpesa_passkey from site_settings limit 1`))[0];
	if (!r || !flag(r.mpesa_enabled)) return null;
	return {
		enabled: true,
		env: text(r.mpesa_env) === "production" ? "production" : "sandbox",
		consumerKey: text(r.mpesa_consumer_key),
		consumerSecret: text(r.mpesa_consumer_secret),
		shortcode: text(r.mpesa_shortcode),
		initiator: text(r.mpesa_initiator),
		securityCredential: text(r.mpesa_security_credential),
		passkey: text(r.mpesa_passkey)
	};
}
async function originOf() {
	try {
		const { getRequest } = await import("./server-rt3GH4fa.js").then((n) => n.t);
		return new URL(getRequest().url).origin;
	} catch {
		return process.env.APP_URL || "";
	}
}
function mapCategory(r) {
	return {
		id: text(r.id),
		parentId: text(r.parent_id),
		name: text(r.name),
		slug: text(r.slug),
		description: text(r.description),
		icon: text(r.icon),
		sortOrder: num(r.sort_order),
		enabled: flag(r.enabled),
		serviceCount: num(r.service_count)
	};
}
function mapPlan(r) {
	let features = {};
	try {
		features = JSON.parse(text(r.features_json) || "{}");
	} catch {}
	return {
		key: text(r.key),
		name: text(r.name),
		description: text(r.description),
		priceCents: num(r.price_cents),
		currency: text(r.currency) || "KES",
		durationDays: num(r.duration_days),
		maxServices: num(r.max_services),
		features,
		enabled: flag(r.enabled)
	};
}
function mapService(r) {
	let links = [];
	try {
		links = JSON.parse(text(r.external_links_json) || "[]");
	} catch {}
	return {
		id: text(r.id),
		spaceId: text(r.space_id),
		userId: text(r.user_id),
		categoryId: text(r.category_id),
		title: text(r.title),
		slug: text(r.slug),
		summary: text(r.summary),
		bodyMd: text(r.body_md),
		priceCents: num(r.price_cents),
		priceLabel: text(r.price_label),
		currency: text(r.currency) || "KES",
		location: text(r.location),
		availability: text(r.availability),
		status: text(r.status),
		featured: flag(r.featured),
		tags: text(r.tags),
		externalLinks: Array.isArray(links) ? links : [],
		coverUrl: text(r.cover_url),
		views: num(r.views),
		clicks: num(r.clicks),
		enquiries: num(r.enquiries),
		publishedAt: r.published_at ? text(r.published_at) : null,
		createdAt: text(r.created_at),
		spaceName: r.space_name ? text(r.space_name) : void 0,
		spaceSlug: r.space_slug ? text(r.space_slug) : void 0,
		categoryName: r.category_name ? text(r.category_name) : void 0,
		qualityScore: r.quality_score != null ? num(r.quality_score) : void 0,
		rank: r.rank != null ? num(r.rank) : void 0
	};
}
var listSpaceCategories = async () => {
	return (await q(`select * from space_categories where enabled = true order by sort_order, name`)).map(mapCategory);
};
var listSpacePlans = async () => {
	return (await q(`select * from space_plans where enabled = true order by sort_order`)).map(mapPlan);
};
var searchServices = async (data) => {
	const t0 = Date.now();
	const page = Math.max(1, num(data.page) || 1);
	const limit = Math.min(50, Math.max(1, num(data.limit) || 24));
	const offset = (page - 1) * limit;
	const query = clean(text(data.q), 200);
	const category = clean(text(data.category), 80);
	const city = clean(text(data.city), 80);
	const sort = text(data.sort) || "recent";
	const source = clean(text(data.source) || "web", 20);
	const params = [];
	const where = [`s.status = 'live'`, `sp.status = 'active'`];
	let rankSelect = "0::float as rank";
	let useFts = false;
	if (query) {
		try {
			useFts = (await q(`select 1 as ok from information_schema.columns where table_name = 'provider_services' and column_name = 'search_vector' limit 1`)).length > 0;
		} catch {
			useFts = false;
		}
		if (useFts) {
			params.push(query);
			const qi = params.length;
			where.push(`(s.search_vector @@ plainto_tsquery('english', $${qi}) or s.title ilike '%' || $${qi} || '%' or s.tags ilike '%' || $${qi} || '%')`);
			rankSelect = `ts_rank_cd(coalesce(s.search_vector, ''::tsvector), plainto_tsquery('english', $${qi})) as rank`;
		} else {
			params.push(query);
			where.push(`(s.title ilike '%' || $${params.length} || '%' or s.summary ilike '%' || $${params.length} || '%' or s.tags ilike '%' || $${params.length} || '%')`);
		}
	}
	if (category) {
		params.push(category);
		where.push(`(s.category_id = $${params.length} or c.slug = $${params.length})`);
	}
	if (city) {
		params.push(city);
		where.push(`(s.location ilike '%' || $${params.length} || '%' or sp.city ilike '%' || $${params.length} || '%')`);
	}
	let order = "s.published_at desc nulls last";
	if (sort === "popular") order = "s.views desc";
	else if (sort === "price_asc") order = "s.price_cents asc nulls last";
	else if (sort === "price_desc") order = "s.price_cents desc nulls last";
	else if (sort === "quality") order = "coalesce(s.quality_score, 0) desc nulls last, s.views desc";
	else if (sort === "relevance" && query && useFts) order = "rank desc, s.views desc";
	else if (query && useFts) order = "rank desc, s.published_at desc nulls last";
	const total = num((await q(`select count(*)::int as c from provider_services s join provider_spaces sp on sp.id = s.space_id left join space_categories c on c.id = s.category_id where ${where.join(" and ")}`, params))[0]?.c);
	params.push(limit, offset);
	const rows = await q(`select s.*, sp.display_name as space_name, sp.slug as space_slug, c.name as category_name, ${rankSelect}
       from provider_services s
       join provider_spaces sp on sp.id = s.space_id
       left join space_categories c on c.id = s.category_id
       where ${where.join(" and ")}
       order by ${order}
       limit $${params.length - 1} offset $${params.length}`, params);
	try {
		const normalized = query.toLowerCase().replace(/\s+/g, " ").trim();
		if (normalized || category || city) {
			await q(`insert into search_events (query, normalized_query, category, city, result_count, source, latency_ms)
           values ($1, $2, $3, $4, $5, $6, $7)`, [
				query,
				normalized,
				category,
				city,
				total,
				source,
				Date.now() - t0
			]);
			if (total === 0 && normalized.length >= 2) await q(`insert into search_gaps (normalized_query, hit_count, sample_queries)
             values ($1, 1, $2)
             on conflict (normalized_query) do update set
               hit_count = search_gaps.hit_count + 1,
               last_seen_at = now(),
               sample_queries = $2,
               updated_at = now()`, [normalized, JSON.stringify([query].slice(0, 5))]);
		}
	} catch {}
	return {
		services: rows.map(mapService),
		total,
		page,
		limit,
		hasMore: offset + rows.length < total,
		fts: useFts && !!query,
		latencyMs: Date.now() - t0
	};
};
var getServiceBySlugFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("de7c0c721911ad772bff23cc10f7445e91d390061c6f69f5877626cedc4df2fa"));
var getSpacePublicFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(createSsrRpc("31a6ee42bc792b936d2212bd5aafaf605e7a3f4c6aba559c52c697df4754bd2d"));
var featuredServices = async (limitValue) => {
	return (await q(`select s.*, sp.display_name as space_name, sp.slug as space_slug, c.name as category_name from provider_services s join provider_spaces sp on sp.id = s.space_id left join space_categories c on c.id = s.category_id where s.status = 'live' and sp.status = 'active' order by s.featured desc, s.views desc, s.published_at desc nulls last limit $1`, [Math.min(24, Math.max(1, num(limitValue) || 8))])).map(mapService);
};
var submitSpaceRequestPaid = async (data) => {
	const contactName = clean(text(data.contactName), 120);
	const contactEmail = clean(text(data.contactEmail), 200).toLowerCase();
	const contactPhone = clean(text(data.contactPhone), 40);
	const businessName = clean(text(data.businessName), 160) || contactName;
	const serviceDescription = clean(text(data.serviceDescription), 4e3);
	const categoryId = clean(text(data.categoryId), 40);
	const planKey = clean(text(data.planKey), 40) || "basic";
	const paymentMethod = clean(text(data.paymentMethod), 40) || "mpesa";
	if (!contactName || !contactEmail || !serviceDescription) throw new Error("Name, email, and service description are required.");
	const plans = await q(`select * from space_plans where key = $1 and enabled = true`, [planKey]);
	if (!plans[0]) throw new Error("Invalid plan selected.");
	const plan = mapPlan(plans[0]);
	let categoryName = "";
	if (categoryId) categoryName = text((await q(`select name from space_categories where id = $1`, [categoryId]))[0]?.name);
	const id = randomBytes(12).toString("hex");
	await q(`insert into space_requests (id, user_id, contact_name, contact_email, contact_phone, business_name, service_description, desired_features, budget_note, status, plan_key, category_id, category_name, amount_cents, payment_method, login_email) values ($1,'',$2,$3,$4,$5,$6,$7,$8,'pending',$9,$10,$11,$12,$13,$14)`, [
		id,
		contactName,
		contactEmail,
		contactPhone,
		businessName,
		serviceDescription,
		clean(text(data.desiredFeatures), 500),
		clean(text(data.budgetNote), 300),
		planKey,
		categoryId,
		categoryName,
		plan.priceCents,
		paymentMethod,
		contactEmail
	]);
	if (paymentMethod === "mpesa" && plan.priceCents > 0) {
		const phone = clean(text(data.mpesaPhone) || contactPhone, 40);
		if (!phone) throw new Error("M-Pesa phone number is required.");
		const cfg = await getMpesaCfg();
		if (!cfg) throw new Error("M-Pesa is not configured.");
		const origin = await originOf();
		const callbackUrl = `${String(origin).replace(/\/$/, "")}/api/mpesa/stk-callback`;
		const accountRef = `SPC${id.slice(0, 8)}`.toUpperCase();
		const amountKes = Math.max(1, Math.round(plan.priceCents / 100));
		const result = await stkPush(cfg, phone, amountKes, accountRef, `Space ${plan.name}`.slice(0, 13), callbackUrl);
		await q(`update space_requests set checkout_request_id = $2, status = 'awaiting_payment', payment_ref = $3, updated_at = now() where id = $1`, [
			id,
			result.checkoutRequestId,
			accountRef
		]);
		await q(`insert into stk_payment_intents (user_id, feature_key, ref_id, amount_cents, phone, account_ref, description, checkout_request_id, merchant_request_id, status) values ('','spaces',$1,$2,$3,$4,$5,$6,$7,'prompted')`, [
			id,
			plan.priceCents,
			phone,
			accountRef,
			`Provider space: ${plan.name}`,
			result.checkoutRequestId,
			result.merchantRequestId || ""
		]);
		return {
			ok: true,
			requestId: id,
			status: "awaiting_payment",
			message: "M-Pesa prompt sent. Enter your PIN on your phone to complete payment.",
			checkoutRequestId: result.checkoutRequestId
		};
	}
	await q(`update space_requests set status = 'reviewing', updated_at = now() where id = $1`, [id]);
	return {
		ok: true,
		requestId: id,
		status: "reviewing",
		message: "Request submitted. An admin will confirm payment and send your login details by email."
	};
};
async function provisionSpaceFromRequest(requestId) {
	const rows = await q(`select * from space_requests where id = $1`, [requestId]);
	if (!rows[0]) throw new Error("Request not found");
	const req = rows[0];
	if (text(req.space_id)) return {
		spaceId: text(req.space_id),
		slug: "",
		email: text(req.login_email)
	};
	const planKey = text(req.plan_key) || "basic";
	const plans = await q(`select * from space_plans where key = $1`, [planKey]);
	const plan = plans[0] ? mapPlan(plans[0]) : null;
	const features = plan?.features || {};
	const durationDays = plan?.durationDays || 365;
	const displayName = clean(text(req.business_name) || text(req.contact_name), 160);
	let baseSlug = slugify(displayName);
	let slug = baseSlug;
	let n = 0;
	while (true) {
		if (!(await q(`select id from provider_spaces where slug = $1`, [slug]))[0]) break;
		n += 1;
		slug = `${baseSlug}-${n}`;
	}
	const email = clean(text(req.login_email) || text(req.contact_email), 200).toLowerCase();
	let userId = text(req.user_id);
	if (!userId) {
		const existing = await q(`select id from "user" where email = $1`, [email]);
		if (existing[0]) userId = text(existing[0].id);
		else {
			userId = randomBytes(16).toString("hex");
			await q(`insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values ($1,$2,$3,true,now(),now()) on conflict (email) do nothing`, [
				userId,
				displayName,
				email
			]);
			userId = text((await q(`select id from "user" where email = $1`, [email]))[0]?.id) || userId;
			await q(`insert into "account" (id, "accountId", "providerId", "userId", "createdAt", "updatedAt") values ($1,$2,'credential',$3,now(),now()) on conflict do nothing`, [
				randomBytes(12).toString("hex"),
				email,
				userId
			]);
		}
	}
	try {
		await q(`insert into profiles (user_id, display_name, handle) values ($1,$2,$3) on conflict (user_id) do nothing`, [
			userId,
			displayName,
			slug
		]);
	} catch {}
	const spaceId = randomBytes(12).toString("hex");
	const expiresAt = new Date(Date.now() + durationDays * 864e5).toISOString();
	await q(`insert into provider_spaces (id, user_id, request_id, slug, display_name, tagline, about_md, category_id, phone, email, status, plan_key, can_earn, videos_enabled, stats_enabled, editors_enabled, expires_at, features_json) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'active',$11,$12,$13,$14,$15,$16,$17)`, [
		spaceId,
		userId,
		requestId,
		slug,
		displayName,
		clean(text(req.service_description), 200),
		text(req.service_description),
		text(req.category_id),
		text(req.contact_phone),
		email,
		planKey,
		!!features.earn,
		!!features.videos,
		features.stats !== false,
		!!features.editors,
		expiresAt,
		JSON.stringify(features)
	]);
	await q(`update space_requests set status = 'approved', space_id = $2, provisioned_at = now(), updated_at = now() where id = $1`, [requestId, spaceId]);
	return {
		spaceId,
		slug,
		email
	};
}
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("800a8727f8dff1df2e213b9c45158fef8133bf382546e18eaa510a8ae76af5c8"));
async function handleSpacesStkPaid(checkoutRequestId, rawCallback) {
	const intents = await q(`select * from stk_payment_intents where checkout_request_id = $1 and feature_key = 'spaces'`, [checkoutRequestId]);
	if (!intents[0] || text(intents[0].status) === "paid") return;
	await q(`update stk_payment_intents set status = 'paid', raw_callback = $2, paid_at = now() where id = $1`, [text(intents[0].id), rawCallback]);
	const requestId = text(intents[0].ref_id);
	await q(`update space_requests set status = 'approved', payment_ref = $2, updated_at = now() where id = $1`, [requestId, checkoutRequestId]);
	await provisionSpaceFromRequest(requestId);
}
var mySpaceFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("2ec2e61a1f85402aa0c17fa38a30873a45701039a5819b4dcb4b80656b95a16b"));
var updateMySpaceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6b1ba8c73e2c979b3695584d3c81bc444a34db4591c6f62ae412830529a37b00"));
var acceptSpaceTermsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("78e81b94e6499ecc95d972b43eea286ebf8016fdfea02808c594ea5a9ca7a767"));
var saveServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f6bcad26c7b8aab6c20767ecf2ab3380342cfc219de99957f9935d678b33c6c2"));
var deleteServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => id).handler(createSsrRpc("97c0542126d592147be101eb5c4783cec4130b72bef8c8224830dea86f6642c7"));
var recordServiceClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("7967e84faedb314e718e3b775c268cce3d24b5953d43d18b81d6a480bf3cefa2"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0288464d2fa80b32cae4a69a441da671764c7bd2609bf5929b9dfd46b4ae5872"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("cf85e85b1cd950d0f4c9dfd8f226e627fbd41f74d706bc13b4ce968286e02c47"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f0f177712457dd6ab0994d097a291720da98ef283ae11716190b13e717660aa2"));
var intentSearchServicesFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("e596d798f6d5d6957667469e47e5ddf531dfae30cc0c57c47e991e7f10fc90e0"));
//#endregion
export { acceptSpaceTermsFn, deleteServiceFn, featuredServices, getServiceBySlugFn, getSpacePublicFn, handleSpacesStkPaid, intentSearchServicesFn, listSpaceCategories, listSpacePlans, mySpaceFn, recordServiceClickFn, saveServiceFn, searchServices, submitSpaceRequestPaid, updateMySpaceFn };

//# sourceMappingURL=spaces.server-BeGIKIXc.js.map