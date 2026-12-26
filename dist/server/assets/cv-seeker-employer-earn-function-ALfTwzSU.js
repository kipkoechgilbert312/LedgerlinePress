import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/cv-seeker-employer-earn-function.ts?tss-serverfn-split
var listPublicJobsBrandedFn_createServerFn_handler = createServerRpc({
	id: "7ed7dd77c40cb285d79144f61ca01b44f1def12b40f454e08552dcf1031adf78",
	name: "listPublicJobsBrandedFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => listPublicJobsBrandedFn.__executeServer(opts));
var listPublicJobsBrandedFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(listPublicJobsBrandedFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).listPublicJobsBrandedFn({ data }));
var getEmployerEarnSettingsFn_createServerFn_handler = createServerRpc({
	id: "aba5d86849fbe909e499f0d89a8c1fedcadc43aa95e3599c9728c7d353eeed78",
	name: "getEmployerEarnSettingsFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => getEmployerEarnSettingsFn.__executeServer(opts));
var getEmployerEarnSettingsFn = createServerFn({ method: "GET" }).handler(getEmployerEarnSettingsFn_createServerFn_handler, async () => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).getEmployerEarnSettingsFn());
var adminSaveEmployerEarnSettingsFn_createServerFn_handler = createServerRpc({
	id: "6bcc3cbd79fa67a402f9e1856e78694403f0d30b72c90911d552c24dbc43b44a",
	name: "adminSaveEmployerEarnSettingsFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => adminSaveEmployerEarnSettingsFn.__executeServer(opts));
var adminSaveEmployerEarnSettingsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSaveEmployerEarnSettingsFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).adminSaveEmployerEarnSettingsFn({ data }));
var creditEmployerEngagementFn_createServerFn_handler = createServerRpc({
	id: "a8bb075ce4b1d42277042ca791a6823dd52704910e85714024580db0c503947f",
	name: "creditEmployerEngagementFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => creditEmployerEngagementFn.__executeServer(opts));
var creditEmployerEngagementFn = createServerFn({ method: "POST" }).validator((data) => data).handler(creditEmployerEngagementFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).creditEmployerEngagementFn({ data }));
var listCvTemplatesFn_createServerFn_handler = createServerRpc({
	id: "afd38f6f4c1eeb18e240a3d31b0f5cc324ff6fd00902b5bf83cc80b1804418ab",
	name: "listCvTemplatesFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => listCvTemplatesFn.__executeServer(opts));
var listCvTemplatesFn = createServerFn({ method: "GET" }).handler(listCvTemplatesFn_createServerFn_handler, async () => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).listCvTemplatesFn());
var saveUserCvFn_createServerFn_handler = createServerRpc({
	id: "2898cbf0ece5a82089304b3bd516c530492078b597cd31e12e428c3d84665caf",
	name: "saveUserCvFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => saveUserCvFn.__executeServer(opts));
var saveUserCvFn = createServerFn({ method: "POST" }).validator((data) => data).handler(saveUserCvFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).saveUserCvFn({ data }));
var myCvsFn_createServerFn_handler = createServerRpc({
	id: "86c5ee12c37aa3fb6a30804a0f514319faa0460d3bcfacd29fda1e6dfb4e2279",
	name: "myCvsFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => myCvsFn.__executeServer(opts));
var myCvsFn = createServerFn({ method: "GET" }).handler(myCvsFn_createServerFn_handler, async () => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).myCvsFn());
var searchCvsFn_createServerFn_handler = createServerRpc({
	id: "c804b705d013239f128162ca7eed1cf99740d96bda098c91aea508e149b77543",
	name: "searchCvsFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => searchCvsFn.__executeServer(opts));
var searchCvsFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(searchCvsFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).searchCvsFn({ data }));
var startCvBoostFn_createServerFn_handler = createServerRpc({
	id: "3c9850bed953bd5ae6612133a7dbb8f746da9a49a19008e4ac745e416f3a64d0",
	name: "startCvBoostFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => startCvBoostFn.__executeServer(opts));
var startCvBoostFn = createServerFn({ method: "POST" }).validator((data) => data).handler(startCvBoostFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).startCvBoostFn({ data }));
var fulfillCvBoostFn_createServerFn_handler = createServerRpc({
	id: "01b10328677ffcad8c3aacd4043e1a2acb20429b65432a78db9d31b5ccbf1c87",
	name: "fulfillCvBoostFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => fulfillCvBoostFn.__executeServer(opts));
var fulfillCvBoostFn = createServerFn({ method: "POST" }).validator((data) => data).handler(fulfillCvBoostFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).fulfillCvBoostFn({ data }));
var listTopCvReviewsFn_createServerFn_handler = createServerRpc({
	id: "c441baa78ff41cff28824df822c9e5bcf461ac3abe61d1a1fa63cd3a04d3eaa4",
	name: "listTopCvReviewsFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => listTopCvReviewsFn.__executeServer(opts));
var listTopCvReviewsFn = createServerFn({ method: "GET" }).handler(listTopCvReviewsFn_createServerFn_handler, async () => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).listTopCvReviewsFn());
var startTopCvReviewOrderFn_createServerFn_handler = createServerRpc({
	id: "68eabb9e7dc16ff343b8219724ab21205118bec04d7fd6db10300a945ce67030",
	name: "startTopCvReviewOrderFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => startTopCvReviewOrderFn.__executeServer(opts));
var startTopCvReviewOrderFn = createServerFn({ method: "POST" }).validator((data) => data).handler(startTopCvReviewOrderFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).startTopCvReviewOrderFn({ data }));
var fulfillTopCvReviewFn_createServerFn_handler = createServerRpc({
	id: "2316f707afd4259f469d5ebf2326de8cc3ccfa1e5fd10997a15bddf1737c16c6",
	name: "fulfillTopCvReviewFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => fulfillTopCvReviewFn.__executeServer(opts));
var fulfillTopCvReviewFn = createServerFn({ method: "POST" }).validator((data) => data).handler(fulfillTopCvReviewFn_createServerFn_handler, async ({ data }) => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).fulfillTopCvReviewFn({ data }));
var seekerDashboardStatsFn_createServerFn_handler = createServerRpc({
	id: "5b2525a1010d1ce058f06e06206ed20431e3c27e82e5fc98ab942e05278a688a",
	name: "seekerDashboardStatsFn",
	filename: "src/lib/news/cv-seeker-employer-earn-function.ts"
}, (opts) => seekerDashboardStatsFn.__executeServer(opts));
var seekerDashboardStatsFn = createServerFn({ method: "GET" }).handler(seekerDashboardStatsFn_createServerFn_handler, async () => (await import("./cv-seeker-employer-earn.server-BA99-smt.js")).seekerDashboardStatsFn());
//#endregion
export { adminSaveEmployerEarnSettingsFn_createServerFn_handler, creditEmployerEngagementFn_createServerFn_handler, fulfillCvBoostFn_createServerFn_handler, fulfillTopCvReviewFn_createServerFn_handler, getEmployerEarnSettingsFn_createServerFn_handler, listCvTemplatesFn_createServerFn_handler, listPublicJobsBrandedFn_createServerFn_handler, listTopCvReviewsFn_createServerFn_handler, myCvsFn_createServerFn_handler, saveUserCvFn_createServerFn_handler, searchCvsFn_createServerFn_handler, seekerDashboardStatsFn_createServerFn_handler, startCvBoostFn_createServerFn_handler, startTopCvReviewOrderFn_createServerFn_handler };

//# sourceMappingURL=cv-seeker-employer-earn-function-ALfTwzSU.js.map