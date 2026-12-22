import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-_h8THGMW.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/revenue-features.server.ts
/**
* Revenue features: registry, nav, terms, classifieds, courses,
* directory, newsletter, leads, space requests, tips, recommendations.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
var getFeatureRegistryFn = createServerFn({ method: "GET" }).handler(createSsrRpc("e814ebbf55530dd3d4e4962460276556f5a057797895a809db5b70fe750c1142"));
var getNavLinksFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("1afa5a1e3d363b5dc320717eb33bc46c0077cda8e22bfb39c716b168b8122b9d"));
var getFeatureTerms = async (data) => {
	try {
		return { terms: await q1(`select * from feature_terms where feature_key = $1`, [data.key]) };
	} catch {
		return { terms: null };
	}
};
var getAllFeatureTerms = async () => {
	try {
		return { terms: await q(`select feature_key, title, summary from feature_terms order by title`) };
	} catch {
		return { terms: [] };
	}
};
var getFeaturePaymentMethodsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("6613b6918369c3e05eddc813dd2983f3d0262078cea0096aaa9fa0a324eadd19"));
var getHomepageWidgetsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("ebe0bc81d3f63ab9c8da7d0584179656c9cce05dabc7b9d599ff39a681574dc8"));
var getArticleRecommendationsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("65ed8f20e2855371d784812e70c69733034515aeb2532e2ec1e998875bac025b"));
var listClassifiedsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("05ad32577fe56f4fc41213ee74c1486a5c9393d9514993ad7939a231ea2146f8"));
var getClassifiedFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("cc1b25bb1f749be3ce3ffb878e92e4d70fda14040fd9aadcfef60820eb44b4eb"));
var createClassifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2685c39b5c97a718a9f715f6f05a3cebea42d423982d0bee5333a4c92e853ee5"));
async function listCoursesFn() {
	try {
		return { courses: await q(`select id, title, slug, summary, cover_url, price_cents, currency, category, enrollment_count
       from courses where published = true order by featured desc, sort_order, created_at desc`) };
	} catch {
		return { courses: [] };
	}
}
async function getCourseFn({ data }) {
	try {
		return { course: await q1(`select * from courses where slug = $1 and published = true`, [data.slug]) };
	} catch {
		return { course: null };
	}
}
var listDirectoryFn = async ({ data }) => {
	try {
		let sql = `select * from directory_listings where status = 'live'`;
		const params = [];
		if (data.category) {
			params.push(data.category);
			sql += ` and category = $${params.length}`;
		}
		if (data.q) {
			params.push(`%${data.q}%`);
			sql += ` and (name ilike $${params.length} or summary ilike $${params.length})`;
		}
		sql += ` order by featured desc, verified desc, name limit 50`;
		return { listings: await q(sql, params) };
	} catch {
		return { listings: [] };
	}
};
var submitDirectoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("28c5ec458a9629ac57e0f8fcd8743f2986da6555c2a1883639118ac51e369771"));
var listNewsletterPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("0579722e1917c7cb152f79f673c44d24b962206e4025a690c15af95de6dd68e1"));
var listLeadFormsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("99c2c354553b821002f6b6c13889196eb523182ac42457df294343aaf3969505"));
var submitLeadFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("f1fc1ed02b296992eae2cd1aa1a0cfed11f378af0ecd70fdd8a6b0e59806953b"));
var submitSpaceRequestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("16c1da3e0a4e0aee9e2a6e2fd771184f032384993d0972134d05043398a9c7b1"));
var getAuthorVerifyBoostSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("f6c978f5d38bf3ab11c6b42e1bcac570e325bf40b3ac7c279981b7a3f4b49994"));
var requestAuthorVerifyBoostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7c19c458148044d31b2f80ff2ed682321880b620056be7ec5f1195a0af2e39e9"));
var tagUsersInPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f3d743626c6810638f8c84953106623753e692e842b2f941006823a87af4dff7"));
var adminListFeaturesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("5318096efe8e41cb7e29bb676d506ba164a1d54bc434b9d4c2df8db770a8a9dc"));
var adminSaveFeatureFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("83dec44d3703dc0d280bb3801aca65d6fdae2caede89a929f97754cdcbadd7a7"));
var adminSaveNavLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ea25e16c12ae8a291e472f9f1d0700c5de814b1e80a739d8740485d4c03d5b1c"));
var adminSaveFeatureTermsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("be6ad86dc48e9bfa8f7ab57718b8ea84166612f07c609544aa19110babab5640"));
var adminSetFeaturePaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1c6d25c229e4156a84efcab4e69c51560f10a968989e03695a56548a2c57f05e"));
var adminListSpaceRequestsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1bd3e21bc6019eb28518a0bc57380500a3091a2b72355f7fc053da5af19c30b6"));
var adminUpdateSpaceRequestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("528f329d7d049837ff1a367323406a1353ec18a8e25bb6e08a3b9ccc4eaf7b6e"));
var adminModerateClassifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2e24175d88cbb9cfa00b52cf3220f2b44e1809064ca8670415f32d34473e2599"));
var adminSaveCourseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a2acb1ee2c32bbc2797da17b58035a73db12356363f669ed87e192c70cd2849a"));
//#endregion
export { adminListFeaturesFn, adminListSpaceRequestsFn, adminModerateClassifiedFn, adminSaveCourseFn, adminSaveFeatureFn, adminSaveFeatureTermsFn, adminSaveNavLinkFn, adminSetFeaturePaymentFn, adminUpdateSpaceRequestFn, createClassifiedFn, getAllFeatureTerms, getAllFeatureTerms as getAllFeatureTermsFn, getArticleRecommendationsFn, getAuthorVerifyBoostSettingsFn, getClassifiedFn, getCourseFn, getFeaturePaymentMethodsFn, getFeatureRegistryFn, getFeatureTerms, getFeatureTerms as getFeatureTermsFn, getHomepageWidgetsFn, getNavLinksFn, listClassifiedsFn, listCoursesFn, listDirectoryFn, listLeadFormsFn, listNewsletterPlansFn, requestAuthorVerifyBoostFn, submitDirectoryFn, submitLeadFn, submitSpaceRequestFn, tagUsersInPostFn };

//# sourceMappingURL=revenue-features.server-rYgcxS_2.js.map