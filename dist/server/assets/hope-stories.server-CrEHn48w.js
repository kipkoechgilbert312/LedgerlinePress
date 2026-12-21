import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/hope-stories.server.ts
/**
* Hope Stories — real assistance / survival stories, help requests, monetization.
*/
var hopeSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("f38ae4340e4e4732859d2ef7e33d3e57ac13e5f56d79f85a64c356e1eb2b0da0"));
var hopeTermsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("f9d8d0d714fcaef239e987368f193a1ad1ba786d4670430c8b9191b20e7a8425"));
var hopePolicyFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("da738f0a658455e755859b3191c3923ab716a061914ec498f40211f22aa16e89"));
var listHopeStoriesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("447ce43705e9141977e8edb158171252beb9e20b062968736af0df9bfda4edcc"));
var getHopeStoryFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("cfa93108601ea9856a4b647e546d2b8b16e5f50cebe4f57b9c9c4023af74e14b"));
var createHopeStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fed9acc0b01182a54c65b1fca3fd039eaa6bb808bf695d48a0a956c37f467687"));
var toggleHopeLikeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("140ffe4b030da2dfb8ab1eb14e1c51445bb54682106f36d3b8bf6976dbe4ba0e"));
var addHopeCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fabb26a0be6bbbebb7511c408e37e40d941589ca26d71f564443de8b6e1cf31b"));
var shareHopeStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2271c8788dbccbb47cb8a6d882c2f682189d3174dfc524abe2670070c191cbe7"));
var reportHopeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0586635510f06c8a5716d8556194ec6a67437bc24699ef43eb42fa7e8ae920e8"));
var pledgeHopeHelpFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("085db5bca0a2df275cea9079cc6df90128d79cb9d8fd1f1015f05ce9cbd88c91"));
var submitHopeVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7f470ef38b0fe200c2736db2a0921d058bfe58196a4bd0bb81b653894607ca34"));
var myHopeDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("2148b05e5a454febbbb8c40a38a6fb9525ba71c4cfe0220aec122463e27748b6"));
var adminSetHopeSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e2f1f0cf085352e23798fddeffa523b9d00a73c73c6143a3eaacb5e87e720f44"));
var adminReviewHopeStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("77af932aabfd12961b25c9744d0ad8c1c8792307e3d60c7e0a44cf71507fcdb0"));
var adminReviewHopeVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e59c3ff3c4c6e9ba338140769ea41caf9b66e1847eb2e9389fc65272ffe919c5"));
var adminHopeBanUserFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("71465b76d5e21afa2435bbe534a9179bc07f03ae595858490d177c0ddb8f291d"));
var adminListHopeModerationFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("dfba2f861de2a09f114f5e087460ffc417cd5403472bd69012a832161d5d9808"));
//#endregion
export { addHopeCommentFn, adminHopeBanUserFn, adminListHopeModerationFn, adminReviewHopeStoryFn, adminReviewHopeVerificationFn, adminSetHopeSettingsFn, createHopeStoryFn, getHopeStoryFn, hopePolicyFn, hopeSettingsFn, hopeTermsFn, listHopeStoriesFn, myHopeDashboardFn, pledgeHopeHelpFn, reportHopeFn, shareHopeStoryFn, submitHopeVerificationFn, toggleHopeLikeFn };

//# sourceMappingURL=hope-stories.server-CrEHn48w.js.map