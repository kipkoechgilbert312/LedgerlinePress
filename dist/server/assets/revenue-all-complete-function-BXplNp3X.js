import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/revenue-all-complete-function.ts?tss-serverfn-split
var server = () => import("./revenue-all-complete.server-BCAujgm-.js");
var adminGetRevenueAutomationFn_createServerFn_handler = createServerRpc({
	id: "b658df005e4acd6bba8d725749f64cef59c0d4df8b24f54221ec16e927af7a49",
	name: "adminGetRevenueAutomationFn",
	filename: "src/lib/news/revenue-all-complete-function.ts"
}, (opts) => adminGetRevenueAutomationFn.__executeServer(opts));
var adminGetRevenueAutomationFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminGetRevenueAutomationFn_createServerFn_handler, async () => (await server()).adminGetRevenueAutomationFn());
var adminSetRevenueAutomationFn_createServerFn_handler = createServerRpc({
	id: "b545a9071822ed281001d1848e4ab6010136169a448d83b943409761379acc64",
	name: "adminSetRevenueAutomationFn",
	filename: "src/lib/news/revenue-all-complete-function.ts"
}, (opts) => adminSetRevenueAutomationFn.__executeServer(opts));
var adminSetRevenueAutomationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSetRevenueAutomationFn_createServerFn_handler, async ({ data }) => (await server()).adminSetRevenueAutomationFn({ data }));
var startHomepageTakeoverFn_createServerFn_handler = createServerRpc({
	id: "909e654553cc08beb0c29fad7acd029dae0e4daf905d0d6315d4b536c84f1868",
	name: "startHomepageTakeoverFn",
	filename: "src/lib/news/revenue-all-complete-function.ts"
}, (opts) => startHomepageTakeoverFn.__executeServer(opts));
var startHomepageTakeoverFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(startHomepageTakeoverFn_createServerFn_handler, async ({ data }) => (await server()).startHomepageTakeoverFn({ data }));
var startNewsletterSponsorFn_createServerFn_handler = createServerRpc({
	id: "6130dfceeb79e5110bede14e4140f4102a3bf8506ce15825ed555d2e4440d446",
	name: "startNewsletterSponsorFn",
	filename: "src/lib/news/revenue-all-complete-function.ts"
}, (opts) => startNewsletterSponsorFn.__executeServer(opts));
var startNewsletterSponsorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(startNewsletterSponsorFn_createServerFn_handler, async ({ data }) => (await server()).startNewsletterSponsorFn({ data }));
var startTenderAlertsFn_createServerFn_handler = createServerRpc({
	id: "8e232f985f7f75d52f6238c6f78486c7dc70f4e5b8951ac212228f205c0f7b61",
	name: "startTenderAlertsFn",
	filename: "src/lib/news/revenue-all-complete-function.ts"
}, (opts) => startTenderAlertsFn.__executeServer(opts));
var startTenderAlertsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(startTenderAlertsFn_createServerFn_handler, async ({ data }) => (await server()).startTenderAlertsFn({ data }));
var startAuthorMembershipFn_createServerFn_handler = createServerRpc({
	id: "ea01a83b189bfc8277fcfce561b1e7f3ca9a0a30452c600a5ee8b1a269106122",
	name: "startAuthorMembershipFn",
	filename: "src/lib/news/revenue-all-complete-function.ts"
}, (opts) => startAuthorMembershipFn.__executeServer(opts));
var startAuthorMembershipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(startAuthorMembershipFn_createServerFn_handler, async ({ data }) => (await server()).startAuthorMembershipFn({ data }));
var startApiLicenseFn_createServerFn_handler = createServerRpc({
	id: "3b30aece4dfb59bea820923b3784a1d1ddb47df25ff8efb8d89497828d35af65",
	name: "startApiLicenseFn",
	filename: "src/lib/news/revenue-all-complete-function.ts"
}, (opts) => startApiLicenseFn.__executeServer(opts));
var startApiLicenseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(startApiLicenseFn_createServerFn_handler, async ({ data }) => (await server()).startApiLicenseFn({ data }));
//#endregion
export { adminGetRevenueAutomationFn_createServerFn_handler, adminSetRevenueAutomationFn_createServerFn_handler, startApiLicenseFn_createServerFn_handler, startAuthorMembershipFn_createServerFn_handler, startHomepageTakeoverFn_createServerFn_handler, startNewsletterSponsorFn_createServerFn_handler, startTenderAlertsFn_createServerFn_handler };

//# sourceMappingURL=revenue-all-complete-function-BXplNp3X.js.map