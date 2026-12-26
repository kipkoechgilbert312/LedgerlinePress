import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/cv-seeker-employer-earn.server.ts
/**
* CV builder + storage, seeker dashboard, CV boost, top-CV review (no download),
* employer name/logo on public cards, employer engagement earnings (LedgerlinePress toggle).
*/
var listPublicJobsBrandedFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("fe02b6c81cd14e9bfdb5644c86bd9f572333d2684886d4bc7e4d56b0df0f635c"));
var getEmployerEarnSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("66041dab95af7d8fc351b023fd85ae9554a0e0bf07ef8c2da5d555885ce8cdb9"));
var adminSaveEmployerEarnSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a9cd57b254c512b40eeaa9ccdd7121f47b0b01e6e7747d4f49f2a907328d4ba0"));
var creditEmployerEngagementFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("0a5fe5ebd558492855cbbfa4fdaeffa3d4469e48c35115b118ea814acc423f86"));
var listCvTemplatesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("5e21833c885176bc70e07d031834c57009d3b32dae9538d333d6235c6e9c326f"));
var saveUserCvFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f7bbc3938843004586336590b7040ceb4b16deaed1a39d37158d3d80f12d9313"));
var myCvsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c2160c439883e738eef2579e6af4fa02e3cef1b66b904f3873317acbbb162ce1"));
/** Employer resume search — boosted first, non-boosted still listed */
var searchCvsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("a35ef51d72d92b4e1912557b6f08921b02d080a353445ec37c3317871d931239"));
var startCvBoostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("341d0f19b4e0dd993e12bf98cb0d3ddf3e0cdf1b4c14f554989c744a12cb60c9"));
var fulfillCvBoostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("62a3752755912d409c9524ff46f0637467f64949edf537e8fd78647d5eee8ffa"));
var listTopCvReviewsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("f4b440238d04c2c5a831799fec26d876d46514e1f50a75ffae47476bd0806f7c"));
var startTopCvReviewOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c4ece9cca2c455af4bdec1d9cf8353025830fd83ecb07e13e56400cecd3162aa"));
var fulfillTopCvReviewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ea2577080f1ee48b8e8193b8aaa3cd83a369fb69d921f210c17b79ae92936f02"));
var seekerDashboardStatsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b18465441a3c81d2ee2a9dab7a3acf2965ce89a32b3d471f3b15d7de44cf77e0"));
//#endregion
export { adminSaveEmployerEarnSettingsFn, creditEmployerEngagementFn, fulfillCvBoostFn, fulfillTopCvReviewFn, getEmployerEarnSettingsFn, listCvTemplatesFn, listPublicJobsBrandedFn, listTopCvReviewsFn, myCvsFn, saveUserCvFn, searchCvsFn, seekerDashboardStatsFn, startCvBoostFn, startTopCvReviewOrderFn };

//# sourceMappingURL=cv-seeker-employer-earn.server-C9LR505L.js.map