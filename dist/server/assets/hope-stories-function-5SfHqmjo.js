import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/hope-stories-function.ts?tss-serverfn-split
var hopeSettingsFn_createServerFn_handler = createServerRpc({
	id: "9aff57580284859055e21e2e8b6a1646b88ec74ff402bb992212e369c67e75cc",
	name: "hopeSettingsFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => hopeSettingsFn.__executeServer(opts));
var hopeSettingsFn = createServerFn({ method: "GET" }).handler(hopeSettingsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).hopeSettingsFn({ context });
});
var hopeTermsFn_createServerFn_handler = createServerRpc({
	id: "0bd6cc7a92b897f6616683373c9f6b7546a1892b63de89711b82ccd9c858e9e7",
	name: "hopeTermsFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => hopeTermsFn.__executeServer(opts));
var hopeTermsFn = createServerFn({ method: "GET" }).handler(hopeTermsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).hopeTermsFn({ context });
});
var hopePolicyFn_createServerFn_handler = createServerRpc({
	id: "2b556d8d7a73a3c59121e4be3dec7efca2078e634c3a37679101750411cb8339",
	name: "hopePolicyFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => hopePolicyFn.__executeServer(opts));
var hopePolicyFn = createServerFn({ method: "GET" }).validator((d) => d).handler(hopePolicyFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).hopePolicyFn({
		data,
		context
	});
});
var listHopeStoriesFn_createServerFn_handler = createServerRpc({
	id: "14864d1ab38eec161c139ab43e6ad666cfe5e46ab443d3b77cddb249c1957d43",
	name: "listHopeStoriesFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => listHopeStoriesFn.__executeServer(opts));
var listHopeStoriesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listHopeStoriesFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).listHopeStoriesFn({
		data,
		context
	});
});
var getHopeStoryFn_createServerFn_handler = createServerRpc({
	id: "5a89eaf69d23959c249c3967ec4f0ceea13940e279affc99e081a497b0846be8",
	name: "getHopeStoryFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => getHopeStoryFn.__executeServer(opts));
var getHopeStoryFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getHopeStoryFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).getHopeStoryFn({
		data,
		context
	});
});
var createHopeStoryFn_createServerFn_handler = createServerRpc({
	id: "60c40a924b7106a41fba6c3dc2ab28f80a2115d2644da835171ee30fcd96f4d3",
	name: "createHopeStoryFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => createHopeStoryFn.__executeServer(opts));
var createHopeStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createHopeStoryFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).createHopeStoryFn({
		data,
		context
	});
});
var toggleHopeLikeFn_createServerFn_handler = createServerRpc({
	id: "3cf210298798c81c45eba17185f218fe15c914e49ea82a268c6c9855ba502c67",
	name: "toggleHopeLikeFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => toggleHopeLikeFn.__executeServer(opts));
var toggleHopeLikeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(toggleHopeLikeFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).toggleHopeLikeFn({
		data,
		context
	});
});
var addHopeCommentFn_createServerFn_handler = createServerRpc({
	id: "7321cd437e6fd54b0e1e2eb687ae3156f8f6381eacd8296fee39a2635a1f8456",
	name: "addHopeCommentFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => addHopeCommentFn.__executeServer(opts));
var addHopeCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(addHopeCommentFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).addHopeCommentFn({
		data,
		context
	});
});
var shareHopeStoryFn_createServerFn_handler = createServerRpc({
	id: "a0d1d0b1bdc616b1ab797903f34e09607cbc7d9bd825d998419b21b7eca6a511",
	name: "shareHopeStoryFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => shareHopeStoryFn.__executeServer(opts));
var shareHopeStoryFn = createServerFn({ method: "POST" }).validator((d) => d).handler(shareHopeStoryFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).shareHopeStoryFn({
		data,
		context
	});
});
var recordHopeViewFn_createServerFn_handler = createServerRpc({
	id: "39d6baa86fc23c652440970aa43a0fd5a87aa05561e26ebefa0e65c2fae97df8",
	name: "recordHopeViewFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => recordHopeViewFn.__executeServer(opts));
var recordHopeViewFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordHopeViewFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).recordHopeViewFn({
		data,
		context
	});
});
var reportHopeFn_createServerFn_handler = createServerRpc({
	id: "00e126e1f955ac8ec17c0cfc2331b3741772374936d0d5c5e8c7b940427ac557",
	name: "reportHopeFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => reportHopeFn.__executeServer(opts));
var reportHopeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(reportHopeFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).reportHopeFn({
		data,
		context
	});
});
var pledgeHopeHelpFn_createServerFn_handler = createServerRpc({
	id: "970a399e25ef34615f6ecb366cb5f698cb185b01c86136df19b37db15cf24f14",
	name: "pledgeHopeHelpFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => pledgeHopeHelpFn.__executeServer(opts));
var pledgeHopeHelpFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(pledgeHopeHelpFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).pledgeHopeHelpFn({
		data,
		context
	});
});
var submitHopeVerificationFn_createServerFn_handler = createServerRpc({
	id: "c692a16c66ca150e219c0ced674e02091709cb4d6759fb3417bf28ba9885daab",
	name: "submitHopeVerificationFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => submitHopeVerificationFn.__executeServer(opts));
var submitHopeVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(submitHopeVerificationFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).submitHopeVerificationFn({
		data,
		context
	});
});
var myHopeDashboardFn_createServerFn_handler = createServerRpc({
	id: "906a382dacfc212c9d0d4688b80282c90bd31fb77170b53a9de90f73c7f429ba",
	name: "myHopeDashboardFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => myHopeDashboardFn.__executeServer(opts));
var myHopeDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myHopeDashboardFn_createServerFn_handler, async ({ context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).myHopeDashboardFn({ context });
});
var adminSetHopeSettingsFn_createServerFn_handler = createServerRpc({
	id: "4ce8ef920ecef4ba30ea78ee84dce0f6c56fec0da78ae2d32ce3676823a5d832",
	name: "adminSetHopeSettingsFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => adminSetHopeSettingsFn.__executeServer(opts));
var adminSetHopeSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetHopeSettingsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).adminSetHopeSettingsFn({
		data,
		context
	});
});
var adminReviewHopeStoryFn_createServerFn_handler = createServerRpc({
	id: "f9917130e515af03efb23dbee6c4877bff9753ef54520bed906510a2bd133ace",
	name: "adminReviewHopeStoryFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => adminReviewHopeStoryFn.__executeServer(opts));
var adminReviewHopeStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminReviewHopeStoryFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).adminReviewHopeStoryFn({
		data,
		context
	});
});
var adminReviewHopeVerificationFn_createServerFn_handler = createServerRpc({
	id: "653ab4861c5246be31337cee1030e37011a82b7b0750c15c847a483872052c7f",
	name: "adminReviewHopeVerificationFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => adminReviewHopeVerificationFn.__executeServer(opts));
var adminReviewHopeVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminReviewHopeVerificationFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).adminReviewHopeVerificationFn({
		data,
		context
	});
});
var adminHopeBanUserFn_createServerFn_handler = createServerRpc({
	id: "1de4b21ca6ea8116c0f5caacc75ae801628cca38ca999f28669679a71aa85035",
	name: "adminHopeBanUserFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => adminHopeBanUserFn.__executeServer(opts));
var adminHopeBanUserFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminHopeBanUserFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).adminHopeBanUserFn({
		data,
		context
	});
});
var adminListHopeModerationFn_createServerFn_handler = createServerRpc({
	id: "03f34f2b4619cd683ee041b38e3cfa1a92c1b9cb780d9819892b9c97fe190347",
	name: "adminListHopeModerationFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => adminListHopeModerationFn.__executeServer(opts));
var adminListHopeModerationFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListHopeModerationFn_createServerFn_handler, async ({ context }) => {
	return (await import("./hope-stories.server--nWQP1Ek.js")).adminListHopeModerationFn({ context });
});
var adminListHopeCommentsFn_createServerFn_handler = createServerRpc({
	id: "0bbe12375e043cf99da5065a6ad7a3df2096a5aac41c7a439fd260a83c1cfee1",
	name: "adminListHopeCommentsFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => adminListHopeCommentsFn.__executeServer(opts));
var adminListHopeCommentsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(adminListHopeCommentsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-moderation-retention.server-5b_M6Etd.js")).adminListHopeCommentsFn({
		data,
		context
	});
});
var adminModerateHopeCommentFn_createServerFn_handler = createServerRpc({
	id: "9b33c9cd3fab6dfc01b7f892afbc4dbc0496c7c23ed3c16aecd89cd2760feef5",
	name: "adminModerateHopeCommentFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => adminModerateHopeCommentFn.__executeServer(opts));
var adminModerateHopeCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminModerateHopeCommentFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-moderation-retention.server-5b_M6Etd.js")).adminModerateHopeCommentFn({
		data,
		context
	});
});
var reportHopeCommentFn_createServerFn_handler = createServerRpc({
	id: "e31086174a0d4dd87178bdc98b6031e7bf6d3cac3cf30a9c13d15af24fa4269b",
	name: "reportHopeCommentFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => reportHopeCommentFn.__executeServer(opts));
var reportHopeCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(reportHopeCommentFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-moderation-retention.server-5b_M6Etd.js")).reportHopeCommentFn({
		data,
		context
	});
});
var recordHopeReaderEventFn_createServerFn_handler = createServerRpc({
	id: "d66f4175a7bc863cf274bcd707ef151717ef3ba1480f54e57bac94baf6da8d06",
	name: "recordHopeReaderEventFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => recordHopeReaderEventFn.__executeServer(opts));
var recordHopeReaderEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordHopeReaderEventFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-moderation-retention.server-5b_M6Etd.js")).recordHopeReaderEventFn({
		data,
		context
	});
});
var hopeRetentionSummaryFn_createServerFn_handler = createServerRpc({
	id: "fe5554d5211b6124e4a7a87cbea65d2d7c2759431a97937eaed37bc14c64e72a",
	name: "hopeRetentionSummaryFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => hopeRetentionSummaryFn.__executeServer(opts));
var hopeRetentionSummaryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(hopeRetentionSummaryFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-moderation-retention.server-5b_M6Etd.js")).hopeRetentionSummaryFn({
		data,
		context
	});
});
var myHopeRetentionFn_createServerFn_handler = createServerRpc({
	id: "97b42d7a5f66e97718fb18c96b203b0f47a3bc8eaa96a794ef0679a6ba6d89fa",
	name: "myHopeRetentionFn",
	filename: "src/lib/news/hope-stories-function.ts"
}, (opts) => myHopeRetentionFn.__executeServer(opts));
var myHopeRetentionFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(myHopeRetentionFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./hope-moderation-retention.server-5b_M6Etd.js")).myHopeRetentionFn({
		data,
		context
	});
});
//#endregion
export { addHopeCommentFn_createServerFn_handler, adminHopeBanUserFn_createServerFn_handler, adminListHopeCommentsFn_createServerFn_handler, adminListHopeModerationFn_createServerFn_handler, adminModerateHopeCommentFn_createServerFn_handler, adminReviewHopeStoryFn_createServerFn_handler, adminReviewHopeVerificationFn_createServerFn_handler, adminSetHopeSettingsFn_createServerFn_handler, createHopeStoryFn_createServerFn_handler, getHopeStoryFn_createServerFn_handler, hopePolicyFn_createServerFn_handler, hopeRetentionSummaryFn_createServerFn_handler, hopeSettingsFn_createServerFn_handler, hopeTermsFn_createServerFn_handler, listHopeStoriesFn_createServerFn_handler, myHopeDashboardFn_createServerFn_handler, myHopeRetentionFn_createServerFn_handler, pledgeHopeHelpFn_createServerFn_handler, recordHopeReaderEventFn_createServerFn_handler, recordHopeViewFn_createServerFn_handler, reportHopeCommentFn_createServerFn_handler, reportHopeFn_createServerFn_handler, shareHopeStoryFn_createServerFn_handler, submitHopeVerificationFn_createServerFn_handler, toggleHopeLikeFn_createServerFn_handler };

//# sourceMappingURL=hope-stories-function-5SfHqmjo.js.map