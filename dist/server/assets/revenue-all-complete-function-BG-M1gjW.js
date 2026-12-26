import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b658df005e4acd6bba8d725749f64cef59c0d4df8b24f54221ec16e927af7a49"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("b545a9071822ed281001d1848e4ab6010136169a448d83b943409761379acc64"));
var startHomepageTakeoverFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("909e654553cc08beb0c29fad7acd029dae0e4daf905d0d6315d4b536c84f1868"));
var startNewsletterSponsorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("6130dfceeb79e5110bede14e4140f4102a3bf8506ce15825ed555d2e4440d446"));
var startTenderAlertsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("8e232f985f7f75d52f6238c6f78486c7dc70f4e5b8951ac212228f205c0f7b61"));
var startAuthorMembershipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("ea01a83b189bfc8277fcfce561b1e7f3ca9a0a30452c600a5ee8b1a269106122"));
var startApiLicenseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("3b30aece4dfb59bea820923b3784a1d1ddb47df25ff8efb8d89497828d35af65"));
//#endregion
export { startTenderAlertsFn as a, startNewsletterSponsorFn as i, startAuthorMembershipFn as n, startHomepageTakeoverFn as r, startApiLicenseFn as t };

//# sourceMappingURL=revenue-all-complete-function-BG-M1gjW.js.map