import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-Bu5UYf1G.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/course-learning-function.ts
var getCourseLearningFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("8f2ed0a850a10b7975b825edd3dda019b58844640b0fbc8147f240ffe927431f"));
var getCourseLearningPublicFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("a0cb022665696a8f3e0cc6602c44cf6d037976967bb4b1f4187f0a2daf30e138"));
var getCourseNoteFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("da78c48477caf983ba8bd6d72039620748d00f885cdb84b44e2dca2b9404aafb"));
var markNoteCompleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bbee8ade3471d5a76a4617ea224c6661385055df4798216ad1f788e2374c8be8"));
var startExamFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a5a31c78d59dbd8877864f9a6dd62367a736146c9bfa6288359a02013ee5dd8f"));
var submitExamFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6fb3c8ee4dfabb6687bed837e11d4011c2b26e2f34380b7f016b36772479e64e"));
var getExamAttemptFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("ef91d449c03cf30b7a2cfdd1e784acf8ac48d4af03ccfd49d071a4024cf6e6f3"));
var issueCertificateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("22f9d68887a19d2b37a0d8b326dca2cd1510931b5297baa1fbb2d00c5ba228c8"));
var getCertificateFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("02d84a295cb483de71cb996392e9264f946711ff673d0126cdf8b54a65fd9670"));
var markCoursePaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("22980e68f80a919f9e740c2e55c34d2527184bda3bd26618f2133526ea84d894"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("65497c0fb15cb844ae441e73c5bad42a7f6a5e449154137de998fa26cf48dfd5"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a01c0197c405244bd9f704fa0f59b27f50e37a8968c4a5a1dcd99cefd2da9db4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("835456275987302d357d5ab4ba31ad12d975b7721a98fe92562722c456bf3ac9"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f0984122af79038a5983fbc0d997d7a19daa0fbf3d2ee9d81f617d717a0d8cb6"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("201cbdd7257451025e29296f0b2527ce7794b11d46ef0b77e93cd35f203fd48a"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("340e8f5759963a7cc14e3e96b63f3648128bcfc2c24668ddb3aff660aac05def"));
var listMyNotificationsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("41aaeb06561355fa259fbe933f377cdfc8fb69b5cb00d1e4bb777a78c32b5d14"));
var markNotificationReadFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e1447e7fb84000174584704f258f9b6523093248b65540bcd64ce7a67ad2ee43"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0cb8f590ae86066ef3a25bb3288689158728299ef99e726ff43689f570711a3b"));
createServerFn({ method: "GET" }).handler(createSsrRpc("c673a0e5a35b3e58fa5749cbb921daca8ee69a3a835f879c9c36e7edaf61473c"));
//#endregion
export { getExamAttemptFn as a, markCoursePaidFn as c, startExamFn as d, submitExamFn as f, getCourseNoteFn as i, markNoteCompleteFn as l, getCourseLearningFn as n, issueCertificateFn as o, getCourseLearningPublicFn as r, listMyNotificationsFn as s, getCertificateFn as t, markNotificationReadFn as u };

//# sourceMappingURL=course-learning-function-BykPNZCu.js.map