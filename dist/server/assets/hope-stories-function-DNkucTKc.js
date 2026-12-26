import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DwxJvq-W.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
//#region src/lib/news/hope-stories-function.ts
var hopeSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("9aff57580284859055e21e2e8b6a1646b88ec74ff402bb992212e369c67e75cc"));
createServerFn({ method: "GET" }).handler(createSsrRpc("0bd6cc7a92b897f6616683373c9f6b7546a1892b63de89711b82ccd9c858e9e7"));
var hopePolicyFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("2b556d8d7a73a3c59121e4be3dec7efca2078e634c3a37679101750411cb8339"));
var listHopeStoriesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("14864d1ab38eec161c139ab43e6ad666cfe5e46ab443d3b77cddb249c1957d43"));
var getHopeStoryFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("5a89eaf69d23959c249c3967ec4f0ceea13940e279affc99e081a497b0846be8"));
var createHopeStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("60c40a924b7106a41fba6c3dc2ab28f80a2115d2644da835171ee30fcd96f4d3"));
var toggleHopeLikeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3cf210298798c81c45eba17185f218fe15c914e49ea82a268c6c9855ba502c67"));
var addHopeCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7321cd437e6fd54b0e1e2eb687ae3156f8f6381eacd8296fee39a2635a1f8456"));
/** Public share counter — works signed-out; auth optional for author rewards. */
var shareHopeStoryFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("a0d1d0b1bdc616b1ab797903f34e09607cbc7d9bd825d998419b21b7eca6a511"));
/** Genuine view: call once per browser session from the client. */
var recordHopeViewFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("39d6baa86fc23c652440970aa43a0fd5a87aa05561e26ebefa0e65c2fae97df8"));
var reportHopeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("00e126e1f955ac8ec17c0cfc2331b3741772374936d0d5c5e8c7b940427ac557"));
var pledgeHopeHelpFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("970a399e25ef34615f6ecb366cb5f698cb185b01c86136df19b37db15cf24f14"));
var submitHopeVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c692a16c66ca150e219c0ced674e02091709cb4d6759fb3417bf28ba9885daab"));
var myHopeDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("906a382dacfc212c9d0d4688b80282c90bd31fb77170b53a9de90f73c7f429ba"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4ce8ef920ecef4ba30ea78ee84dce0f6c56fec0da78ae2d32ce3676823a5d832"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f9917130e515af03efb23dbee6c4877bff9753ef54520bed906510a2bd133ace"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("653ab4861c5246be31337cee1030e37011a82b7b0750c15c847a483872052c7f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1de4b21ca6ea8116c0f5caacc75ae801628cca38ca999f28669679a71aa85035"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("03f34f2b4619cd683ee041b38e3cfa1a92c1b9cb780d9819892b9c97fe190347"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("0bbe12375e043cf99da5065a6ad7a3df2096a5aac41c7a439fd260a83c1cfee1"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9b33c9cd3fab6dfc01b7f892afbc4dbc0496c7c23ed3c16aecd89cd2760feef5"));
var reportHopeCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e31086174a0d4dd87178bdc98b6031e7bf6d3cac3cf30a9c13d15af24fa4269b"));
var recordHopeReaderEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d66f4175a7bc863cf274bcd707ef151717ef3ba1480f54e57bac94baf6da8d06"));
var hopeRetentionSummaryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("fe5554d5211b6124e4a7a87cbea65d2d7c2759431a97937eaed37bc14c64e72a"));
var myHopeRetentionFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("97b42d7a5f66e97718fb18c96b203b0f47a3bc8eaa96a794ef0679a6ba6d89fa"));
//#endregion
export { toggleHopeLikeFn as _, hopeRetentionSummaryFn as a, myHopeDashboardFn as c, recordHopeReaderEventFn as d, recordHopeViewFn as f, submitHopeVerificationFn as g, shareHopeStoryFn as h, hopePolicyFn as i, myHopeRetentionFn as l, reportHopeFn as m, createHopeStoryFn as n, hopeSettingsFn as o, reportHopeCommentFn as p, getHopeStoryFn as r, listHopeStoriesFn as s, addHopeCommentFn as t, pledgeHopeHelpFn as u };

//# sourceMappingURL=hope-stories-function-DNkucTKc.js.map