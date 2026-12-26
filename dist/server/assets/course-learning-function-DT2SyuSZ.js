import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/course-learning-function.ts?tss-serverfn-split
var getCourseLearningFn_createServerFn_handler = createServerRpc({
	id: "8f2ed0a850a10b7975b825edd3dda019b58844640b0fbc8147f240ffe927431f",
	name: "getCourseLearningFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => getCourseLearningFn.__executeServer(opts));
var getCourseLearningFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCourseLearningFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).getCourseLearningFn({
		data,
		context
	});
});
var getCourseLearningPublicFn_createServerFn_handler = createServerRpc({
	id: "a0cb022665696a8f3e0cc6602c44cf6d037976967bb4b1f4187f0a2daf30e138",
	name: "getCourseLearningPublicFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => getCourseLearningPublicFn.__executeServer(opts));
var getCourseLearningPublicFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCourseLearningPublicFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).getCourseLearningPublicFn({
		data,
		context
	});
});
var getCourseNoteFn_createServerFn_handler = createServerRpc({
	id: "da78c48477caf983ba8bd6d72039620748d00f885cdb84b44e2dca2b9404aafb",
	name: "getCourseNoteFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => getCourseNoteFn.__executeServer(opts));
var getCourseNoteFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCourseNoteFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).getCourseNoteFn({
		data,
		context
	});
});
var markNoteCompleteFn_createServerFn_handler = createServerRpc({
	id: "bbee8ade3471d5a76a4617ea224c6661385055df4798216ad1f788e2374c8be8",
	name: "markNoteCompleteFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => markNoteCompleteFn.__executeServer(opts));
var markNoteCompleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(markNoteCompleteFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).markNoteCompleteFn({
		data,
		context
	});
});
var startExamFn_createServerFn_handler = createServerRpc({
	id: "a5a31c78d59dbd8877864f9a6dd62367a736146c9bfa6288359a02013ee5dd8f",
	name: "startExamFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => startExamFn.__executeServer(opts));
var startExamFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(startExamFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).startExamFn({
		data,
		context
	});
});
var submitExamFn_createServerFn_handler = createServerRpc({
	id: "6fb3c8ee4dfabb6687bed837e11d4011c2b26e2f34380b7f016b36772479e64e",
	name: "submitExamFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => submitExamFn.__executeServer(opts));
var submitExamFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(submitExamFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).submitExamFn({
		data,
		context
	});
});
var getExamAttemptFn_createServerFn_handler = createServerRpc({
	id: "ef91d449c03cf30b7a2cfdd1e784acf8ac48d4af03ccfd49d071a4024cf6e6f3",
	name: "getExamAttemptFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => getExamAttemptFn.__executeServer(opts));
var getExamAttemptFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getExamAttemptFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).getExamAttemptFn({
		data,
		context
	});
});
var issueCertificateFn_createServerFn_handler = createServerRpc({
	id: "22f9d68887a19d2b37a0d8b326dca2cd1510931b5297baa1fbb2d00c5ba228c8",
	name: "issueCertificateFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => issueCertificateFn.__executeServer(opts));
var issueCertificateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(issueCertificateFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).issueCertificateFn({
		data,
		context
	});
});
var getCertificateFn_createServerFn_handler = createServerRpc({
	id: "02d84a295cb483de71cb996392e9264f946711ff673d0126cdf8b54a65fd9670",
	name: "getCertificateFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => getCertificateFn.__executeServer(opts));
var getCertificateFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCertificateFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).getCertificateFn({
		data,
		context
	});
});
var markCoursePaidFn_createServerFn_handler = createServerRpc({
	id: "22980e68f80a919f9e740c2e55c34d2527184bda3bd26618f2133526ea84d894",
	name: "markCoursePaidFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => markCoursePaidFn.__executeServer(opts));
var markCoursePaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(markCoursePaidFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).markCoursePaidFn({
		data,
		context
	});
});
var adminSaveCourseNoteFn_createServerFn_handler = createServerRpc({
	id: "65497c0fb15cb844ae441e73c5bad42a7f6a5e449154137de998fa26cf48dfd5",
	name: "adminSaveCourseNoteFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => adminSaveCourseNoteFn.__executeServer(opts));
var adminSaveCourseNoteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveCourseNoteFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).adminSaveCourseNoteFn({
		data,
		context
	});
});
var adminSaveExamFn_createServerFn_handler = createServerRpc({
	id: "a01c0197c405244bd9f704fa0f59b27f50e37a8968c4a5a1dcd99cefd2da9db4",
	name: "adminSaveExamFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => adminSaveExamFn.__executeServer(opts));
var adminSaveExamFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveExamFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).adminSaveExamFn({
		data,
		context
	});
});
var adminSaveExamQuestionFn_createServerFn_handler = createServerRpc({
	id: "835456275987302d357d5ab4ba31ad12d975b7721a98fe92562722c456bf3ac9",
	name: "adminSaveExamQuestionFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => adminSaveExamQuestionFn.__executeServer(opts));
var adminSaveExamQuestionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveExamQuestionFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).adminSaveExamQuestionFn({
		data,
		context
	});
});
var adminGenerateExamFromNotesFn_createServerFn_handler = createServerRpc({
	id: "f0984122af79038a5983fbc0d997d7a19daa0fbf3d2ee9d81f617d717a0d8cb6",
	name: "adminGenerateExamFromNotesFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => adminGenerateExamFromNotesFn.__executeServer(opts));
var adminGenerateExamFromNotesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminGenerateExamFromNotesFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).adminGenerateExamFromNotesFn({
		data,
		context
	});
});
var adminUpdateCourseLearningSettingsFn_createServerFn_handler = createServerRpc({
	id: "201cbdd7257451025e29296f0b2527ce7794b11d46ef0b77e93cd35f203fd48a",
	name: "adminUpdateCourseLearningSettingsFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => adminUpdateCourseLearningSettingsFn.__executeServer(opts));
var adminUpdateCourseLearningSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminUpdateCourseLearningSettingsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).adminUpdateCourseLearningSettingsFn({
		data,
		context
	});
});
var adminSaveCertificateBrandingFn_createServerFn_handler = createServerRpc({
	id: "340e8f5759963a7cc14e3e96b63f3648128bcfc2c24668ddb3aff660aac05def",
	name: "adminSaveCertificateBrandingFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => adminSaveCertificateBrandingFn.__executeServer(opts));
var adminSaveCertificateBrandingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveCertificateBrandingFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).adminSaveCertificateBrandingFn({
		data,
		context
	});
});
var listMyNotificationsFn_createServerFn_handler = createServerRpc({
	id: "41aaeb06561355fa259fbe933f377cdfc8fb69b5cb00d1e4bb777a78c32b5d14",
	name: "listMyNotificationsFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => listMyNotificationsFn.__executeServer(opts));
var listMyNotificationsFn = createServerFn({ method: "GET" }).handler(listMyNotificationsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).listMyNotificationsFn({ context });
});
var markNotificationReadFn_createServerFn_handler = createServerRpc({
	id: "e1447e7fb84000174584704f258f9b6523093248b65540bcd64ce7a67ad2ee43",
	name: "markNotificationReadFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => markNotificationReadFn.__executeServer(opts));
var markNotificationReadFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(markNotificationReadFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).markNotificationReadFn({
		data,
		context
	});
});
var examinerMarkAttemptFn_createServerFn_handler = createServerRpc({
	id: "0cb8f590ae86066ef3a25bb3288689158728299ef99e726ff43689f570711a3b",
	name: "examinerMarkAttemptFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => examinerMarkAttemptFn.__executeServer(opts));
var examinerMarkAttemptFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(examinerMarkAttemptFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).examinerMarkAttemptFn({
		data,
		context
	});
});
var listPendingExamReviewsFn_createServerFn_handler = createServerRpc({
	id: "c673a0e5a35b3e58fa5749cbb921daca8ee69a3a835f879c9c36e7edaf61473c",
	name: "listPendingExamReviewsFn",
	filename: "src/lib/news/course-learning-function.ts"
}, (opts) => listPendingExamReviewsFn.__executeServer(opts));
var listPendingExamReviewsFn = createServerFn({ method: "GET" }).handler(listPendingExamReviewsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./course-learning.server-X5XSnXyN.js")).listPendingExamReviewsFn({ context });
});
//#endregion
export { adminGenerateExamFromNotesFn_createServerFn_handler, adminSaveCertificateBrandingFn_createServerFn_handler, adminSaveCourseNoteFn_createServerFn_handler, adminSaveExamFn_createServerFn_handler, adminSaveExamQuestionFn_createServerFn_handler, adminUpdateCourseLearningSettingsFn_createServerFn_handler, examinerMarkAttemptFn_createServerFn_handler, getCertificateFn_createServerFn_handler, getCourseLearningFn_createServerFn_handler, getCourseLearningPublicFn_createServerFn_handler, getCourseNoteFn_createServerFn_handler, getExamAttemptFn_createServerFn_handler, issueCertificateFn_createServerFn_handler, listMyNotificationsFn_createServerFn_handler, listPendingExamReviewsFn_createServerFn_handler, markCoursePaidFn_createServerFn_handler, markNoteCompleteFn_createServerFn_handler, markNotificationReadFn_createServerFn_handler, startExamFn_createServerFn_handler, submitExamFn_createServerFn_handler };

//# sourceMappingURL=course-learning-function-DT2SyuSZ.js.map