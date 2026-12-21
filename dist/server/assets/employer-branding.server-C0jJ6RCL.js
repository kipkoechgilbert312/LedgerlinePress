import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/employer-branding.server.ts
/**
* Featured Employer branding packs — upsell on the jobs board.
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
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function requireUser(context) {
	const userId = text(context.userId);
	if (!userId) throw new Error("Sign in required");
	return userId;
}
function mapPack(r) {
	return {
		id: text(r.id),
		name: text(r.name),
		description: text(r.description),
		priceCents: num(r.price_cents),
		currency: text(r.currency) || "KES",
		durationDays: num(r.duration_days) || 30,
		featuredBadge: flag(r.featured_badge),
		homepageSpotlight: flag(r.homepage_spotlight),
		jobsBoardBanner: flag(r.jobs_board_banner),
		logoOnListings: flag(r.logo_on_listings),
		priorityBoost: num(r.priority_boost),
		maxFeaturedJobs: num(r.max_featured_jobs),
		customColor: flag(r.custom_color),
		analytics: flag(r.analytics)
	};
}
async function brandingEnabled() {
	try {
		const rows = await q(`select coalesce(employer_branding_enabled, true) as e from site_settings where id = 1`);
		return rows[0]?.e == null ? true : flag(rows[0].e);
	} catch {
		return true;
	}
}
async function listBrandingPacks() {
	const rows = await q(`select * from employer_branding_packs where active = true order by sort_order, price_cents`).catch(() => []);
	if (rows.length) return rows.map(mapPack);
	return [mapPack({
		id: "brand_starter",
		name: "Starter Featured",
		description: "Featured badge + logo on job cards.",
		price_cents: 15e4,
		duration_days: 30,
		featured_badge: true,
		logo_on_listings: true,
		priority_boost: 10,
		max_featured_jobs: 2
	})];
}
/** Public: featured employers for jobs board / homepage */
var listFeaturedEmployersFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("0b64dc52068482db0ecdec04a66da85fdf9d200c9451bcd634f64af5b679ed58"));
var listBrandingPacksFn = async () => {
	return {
		enabled: await brandingEnabled(),
		packs: await listBrandingPacks()
	};
};
var myEmployerBrandingFn = async ({ context }) => {
	const userId = requireUser(context);
	const companies = await q(`select user_id as id, company_name as name, logo_url, banner_url, brand_color,
              tagline, about_short, website_url, featured_until, featured_pack_id,
              featured_priority, spotlight_enabled
       from profiles where user_id = $1`, [userId]).catch(() => []);
	const orders = await q(`select * from employer_branding_orders where user_id = $1 order by created_at desc limit 20`, [userId]).catch(() => []);
	const packs = await listBrandingPacks();
	return {
		enabled: await brandingEnabled(),
		packs,
		companies: companies.map((c) => ({
			id: text(c.id),
			name: text(c.name),
			logoUrl: text(c.logo_url),
			bannerUrl: text(c.banner_url),
			brandColor: text(c.brand_color),
			tagline: text(c.tagline),
			aboutShort: text(c.about_short),
			websiteUrl: text(c.website_url),
			featuredUntil: text(c.featured_until),
			packId: text(c.featured_pack_id),
			isFeatured: c.featured_until != null && new Date(String(c.featured_until)) > /* @__PURE__ */ new Date(),
			spotlight: flag(c.spotlight_enabled)
		})),
		orders: orders.map((o) => ({
			id: text(o.id),
			packId: text(o.pack_id),
			packName: text(o.pack_name),
			amountCents: num(o.amount_cents),
			status: text(o.status),
			endsAt: text(o.ends_at),
			createdAt: text(o.created_at)
		}))
	};
};
var updateCompanyBrandingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f288d6e378d5e42e27e880da0d73afe7aa4f81d7831db97ee484071fa201c70c"));
/**
* Purchase branding pack.
* payMethod: wallet | mpesa | pending | mark_paid (staff)
* Optional phone for M-Pesa STK; falls back to profile payment_phone / preferred method.
*/
var purchaseBrandingPackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("78fb78c01b14f8017abd2f5247f03a4277dc784e22d0b234186c0c4300f091a8"));
/** Confirm branding order after M-Pesa callback / admin (idempotent activate) */
var confirmBrandingPaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("44996c9b8b7a2b48485d01efcc48c4cec9273421d297548e1e23c9c1d04f02ae"));
var adminMarkBrandingPaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("17dcf5fcadbe46ec7f4f9a831c42027a2b00fe7a2375bfc7a0d1c7dab8721f15"));
var adminSetBrandingEnabledFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f3c04fba1e85c5e58d4bd5e013fbcdcf703dc3c0b0c5d44f603ddf9abb5da1dd"));
var adminUpsertBrandingPackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("972eb7d58c8ab53c7507f3de2b5b419ae8acc2550627f33e24d94b39a61a3da1"));
//#endregion
export { adminMarkBrandingPaidFn, adminSetBrandingEnabledFn, adminUpsertBrandingPackFn, confirmBrandingPaymentFn, listBrandingPacksFn, listFeaturedEmployersFn, myEmployerBrandingFn, purchaseBrandingPackFn, updateCompanyBrandingFn };

//# sourceMappingURL=employer-branding.server-C0jJ6RCL.js.map