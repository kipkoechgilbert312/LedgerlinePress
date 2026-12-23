import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/community-reporters-function.ts?tss-serverfn-split
var serviceAccessSettingsFn_createServerFn_handler = createServerRpc({
	id: "5dc474a224435e9c0eb6c4857d3adc55b9eb3c97f5c9fed9fd58d3407725edd4",
	name: "serviceAccessSettingsFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => serviceAccessSettingsFn.__executeServer(opts));
var serviceAccessSettingsFn = createServerFn({ method: "GET" }).handler(serviceAccessSettingsFn_createServerFn_handler, async () => {
	try {
		return await (await import("./community-reporters.server-BPtBCYxf.js")).getServiceAccessSettings();
	} catch {
		return {
			requireRegistrationForServices: true,
			communityReportersEnabled: true,
			moderationMode: "review",
			rewardsEnabled: true,
			adsEnabledSitewide: true
		};
	}
});
var listCommunityReporterPostsFn_createServerFn_handler = createServerRpc({
	id: "6c8f8c831b65b13ed696ede0912219d500b2947d4c2a1fab345feb42cb01eecf",
	name: "listCommunityReporterPostsFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => listCommunityReporterPostsFn.__executeServer(opts));
var listCommunityReporterPostsFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(listCommunityReporterPostsFn_createServerFn_handler, async ({ data }) => {
	try {
		const result = await (await import("./community-reporters.server-BPtBCYxf.js")).listCommunityReporterPostsInternal(data || {});
		if (!result || typeof result !== "object") return {
			settings: { communityReportersEnabled: true },
			posts: []
		};
		if (!Array.isArray(result.posts)) result.posts = [];
		return result;
	} catch (err) {
		console.error("[listCommunityReporterPostsFn]", err);
		return {
			settings: { communityReportersEnabled: true },
			posts: []
		};
	}
});
var submitCommunityReportFn_createServerFn_handler = createServerRpc({
	id: "8bda170bb59afbc9ad94b641bce75dca86d9b094ad208619df76717b58a223bc",
	name: "submitCommunityReportFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => submitCommunityReportFn.__executeServer(opts));
var submitCommunityReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(submitCommunityReportFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./community-reporters.server-BPtBCYxf.js")).submitCommunityReportCore(context.userId, data);
});
var myReporterDashboardFn_createServerFn_handler = createServerRpc({
	id: "808797e4f57308de6a0d3ba8a58c9e2e7cdce415b621b1a02c82069336bb4029",
	name: "myReporterDashboardFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => myReporterDashboardFn.__executeServer(opts));
var myReporterDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myReporterDashboardFn_createServerFn_handler, async ({ context }) => {
	try {
		const result = await (await import("./community-reporters.server-BPtBCYxf.js")).myReporterDashboardCore(context.userId);
		if (!result || typeof result !== "object") return {
			settings: {},
			profile: null,
			posts: [],
			submissions: []
		};
		if (!Array.isArray(result.posts)) result.posts = Array.isArray(result.submissions) ? result.submissions : [];
		if (!Array.isArray(result.submissions)) result.submissions = result.posts;
		return result;
	} catch (err) {
		console.error("[myReporterDashboardFn]", err);
		return {
			settings: {},
			profile: null,
			posts: [],
			submissions: []
		};
	}
});
var applyCommunityReporterFn_createServerFn_handler = createServerRpc({
	id: "8a264e4cc28e5306c1ad75a2372cd9af12050536c9037e00a115e2b76257897e",
	name: "applyCommunityReporterFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => applyCommunityReporterFn.__executeServer(opts));
var applyCommunityReporterFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(applyCommunityReporterFn_createServerFn_handler, async ({ context }) => (await import("./community-reporters.server-BPtBCYxf.js")).applyCommunityReporter(context));
var adminReviewReporterSubmissionFn_createServerFn_handler = createServerRpc({
	id: "dab61a7f81743b8bfced746b6252f4c35336251402e02a37400e855b757ef035",
	name: "adminReviewReporterSubmissionFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => adminReviewReporterSubmissionFn.__executeServer(opts));
var adminReviewReporterSubmissionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminReviewReporterSubmissionFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./community-reporters.server-BPtBCYxf.js")).adminReviewReporterSubmissionCore?.(context.userId, data) ?? {
		ok: false,
		error: "Review not available"
	};
});
var adminAssignPageManagerFn_createServerFn_handler = createServerRpc({
	id: "0aa2d48afd81789c3a779ac8b8baeee7008251a03f47d32e53ef4ee74bc8c1fb",
	name: "adminAssignPageManagerFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => adminAssignPageManagerFn.__executeServer(opts));
var adminAssignPageManagerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminAssignPageManagerFn_createServerFn_handler, async ({ data }) => (await import("./community-reporters.server-BPtBCYxf.js")).adminAssignPageManagerFn({ data }));
var adminListPageManagersFn_createServerFn_handler = createServerRpc({
	id: "321622cf2d47d636c2bc1825cb3b66720639e63f43cc9e2e119296598901d375",
	name: "adminListPageManagersFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => adminListPageManagersFn.__executeServer(opts));
var adminListPageManagersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((data = {}) => data).handler(adminListPageManagersFn_createServerFn_handler, async ({ data }) => (await import("./community-reporters.server-BPtBCYxf.js")).adminListPageManagersFn({ data }));
var adminSetServiceAccessFn_createServerFn_handler = createServerRpc({
	id: "1b3b942a05b26c6243f95ec99b801bfad31286471f834cead4ff6cf04b494070",
	name: "adminSetServiceAccessFn",
	filename: "src/lib/news/community-reporters-function.ts"
}, (opts) => adminSetServiceAccessFn.__executeServer(opts));
var adminSetServiceAccessFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSetServiceAccessFn_createServerFn_handler, async ({ data }) => (await import("./community-reporters.server-BPtBCYxf.js")).adminSetServiceAccessFn({ data }));
//#endregion
export { adminAssignPageManagerFn_createServerFn_handler, adminListPageManagersFn_createServerFn_handler, adminReviewReporterSubmissionFn_createServerFn_handler, adminSetServiceAccessFn_createServerFn_handler, applyCommunityReporterFn_createServerFn_handler, listCommunityReporterPostsFn_createServerFn_handler, myReporterDashboardFn_createServerFn_handler, serviceAccessSettingsFn_createServerFn_handler, submitCommunityReportFn_createServerFn_handler };

//# sourceMappingURL=community-reporters-function-tV-sqtmg.js.map