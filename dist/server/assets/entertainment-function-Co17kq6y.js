import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/entertainment-function.ts?tss-serverfn-split
var entertainmentSettingsFn_createServerFn_handler = createServerRpc({
	id: "e6393d20aeffb2e40bbad6c8bba2c2139617726c9a46a27971528230fb3b07c2",
	name: "entertainmentSettingsFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => entertainmentSettingsFn.__executeServer(opts));
var entertainmentSettingsFn = createServerFn({ method: "GET" }).handler(entertainmentSettingsFn_createServerFn_handler, async () => (await import("./entertainment.server-0cH6ga9w.js")).getEntertainmentSettings());
var listEntertainmentPostsFn_createServerFn_handler = createServerRpc({
	id: "4fa31e4590b46fd59cc26245363accac8e6e87c06ef97d0f90da59acbc08b4c9",
	name: "listEntertainmentPostsFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => listEntertainmentPostsFn.__executeServer(opts));
var listEntertainmentPostsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listEntertainmentPostsFn_createServerFn_handler, async ({ data }) => (await import("./entertainment.server-0cH6ga9w.js")).listEntertainmentPosts(data || {}));
var getEntertainmentPostFn_createServerFn_handler = createServerRpc({
	id: "f3784f2d30ba0a0c7e2d6240518e1a32142890076638198b29c725200562118a",
	name: "getEntertainmentPostFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => getEntertainmentPostFn.__executeServer(opts));
var getEntertainmentPostFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getEntertainmentPostFn_createServerFn_handler, async ({ data, context }) => {
	const m = await import("./entertainment.server-0cH6ga9w.js");
	const uid = context?.userId;
	return m.getEntertainmentPost(data.id, uid);
});
var createEntertainmentPostFn_createServerFn_handler = createServerRpc({
	id: "752905b04459c73039915a6e0221f678e33fb33e2e3ea39a1e3f1c93fcdc8a3d",
	name: "createEntertainmentPostFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => createEntertainmentPostFn.__executeServer(opts));
var createEntertainmentPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createEntertainmentPostFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).createEntertainmentPost(data, context));
var toggleEntertainmentLikeFn_createServerFn_handler = createServerRpc({
	id: "9e189c3d88fc8297ba2e8b8fcecac69db5329a9ccbeaef0ccad815369b08dcee",
	name: "toggleEntertainmentLikeFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => toggleEntertainmentLikeFn.__executeServer(opts));
var toggleEntertainmentLikeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(toggleEntertainmentLikeFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).toggleEntertainmentLike(data.postId, context));
var addEntertainmentCommentFn_createServerFn_handler = createServerRpc({
	id: "252ce75df1a163ced9de601cb8027d72a8fc13050c18c3e2ae42695126807f42",
	name: "addEntertainmentCommentFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => addEntertainmentCommentFn.__executeServer(opts));
var addEntertainmentCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(addEntertainmentCommentFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).addEntertainmentComment(data, context));
var shareEntertainmentPostFn_createServerFn_handler = createServerRpc({
	id: "52496a434873b0d3cbc43a85f65627cfe0d9cecae32898af923524b0e2af3f8b",
	name: "shareEntertainmentPostFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => shareEntertainmentPostFn.__executeServer(opts));
var shareEntertainmentPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(shareEntertainmentPostFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).shareEntertainmentPost(data.postId, context));
var saveEntertainmentPostFn_createServerFn_handler = createServerRpc({
	id: "d80fc1991b924c66d11c78c2edca3404ad7e44b909e9bc672bed0d0eeb5e3321",
	name: "saveEntertainmentPostFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => saveEntertainmentPostFn.__executeServer(opts));
var saveEntertainmentPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveEntertainmentPostFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).saveEntertainmentPost(data.postId, context));
var followEntertainmentCreatorFn_createServerFn_handler = createServerRpc({
	id: "01ab6c8eba1a3d13eec08eccf5577d2796d3d1f56b9baadddd2cc2568f644a23",
	name: "followEntertainmentCreatorFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => followEntertainmentCreatorFn.__executeServer(opts));
var followEntertainmentCreatorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(followEntertainmentCreatorFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).followEntertainmentCreator(data.creatorId, context));
var reportEntertainmentFn_createServerFn_handler = createServerRpc({
	id: "e1c52ee3599ef1ad83f9c8b6157d390ed97d9bb08ac5e8fb44f7047a3e55bbdd",
	name: "reportEntertainmentFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => reportEntertainmentFn.__executeServer(opts));
var reportEntertainmentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(reportEntertainmentFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).reportEntertainment(data, context));
var myEntertainmentDashboardFn_createServerFn_handler = createServerRpc({
	id: "354baad424fe7ecc2f270abeec342917f209bdfae87a9a08705cfd833c2056ab",
	name: "myEntertainmentDashboardFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => myEntertainmentDashboardFn.__executeServer(opts));
var myEntertainmentDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myEntertainmentDashboardFn_createServerFn_handler, async ({ context }) => (await import("./entertainment.server-0cH6ga9w.js")).myEntertainmentDashboard(context));
var listEntertainmentCompetitionsFn_createServerFn_handler = createServerRpc({
	id: "cca51b19cd42cb6dab643d481f93e96beedd191cc8aea881ead0ac9361a8bcda",
	name: "listEntertainmentCompetitionsFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => listEntertainmentCompetitionsFn.__executeServer(opts));
var listEntertainmentCompetitionsFn = createServerFn({ method: "GET" }).handler(listEntertainmentCompetitionsFn_createServerFn_handler, async () => (await import("./entertainment.server-0cH6ga9w.js")).listCompetitions());
var adminCreateEntertainmentCompetitionFn_createServerFn_handler = createServerRpc({
	id: "ca8073bb5cf7900cb44c75aadf4683105aa6c07314711562b5f65714b5858363",
	name: "adminCreateEntertainmentCompetitionFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => adminCreateEntertainmentCompetitionFn.__executeServer(opts));
var adminCreateEntertainmentCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminCreateEntertainmentCompetitionFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).adminCreateCompetition(data, context));
var adminModerateEntertainmentPostFn_createServerFn_handler = createServerRpc({
	id: "c04ebaa8bd50f13ab676a6d5c337e9c97f64180d04f6024b2ccd0b66bb37e131",
	name: "adminModerateEntertainmentPostFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => adminModerateEntertainmentPostFn.__executeServer(opts));
var adminModerateEntertainmentPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminModerateEntertainmentPostFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).adminModeratePost(data, context));
var adminListEntertainmentPostsFn_createServerFn_handler = createServerRpc({
	id: "12b2e128eaa77728e9075d00032999c876d15d541b49d40cc1f3dace5339c265",
	name: "adminListEntertainmentPostsFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => adminListEntertainmentPostsFn.__executeServer(opts));
var adminListEntertainmentPostsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListEntertainmentPostsFn_createServerFn_handler, async ({ context }) => (await import("./entertainment.server-0cH6ga9w.js")).adminListEntertainmentPosts(context));
var adminListEntertainmentCreatorsFn_createServerFn_handler = createServerRpc({
	id: "2e72ca70e1d914dde20470ccda8f6fa4a235390d283d1dc75e0c9855613e8787",
	name: "adminListEntertainmentCreatorsFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => adminListEntertainmentCreatorsFn.__executeServer(opts));
var adminListEntertainmentCreatorsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListEntertainmentCreatorsFn_createServerFn_handler, async ({ context }) => (await import("./entertainment.server-0cH6ga9w.js")).adminListEntertainmentCreators(context));
var adminListEntertainmentEarningsFn_createServerFn_handler = createServerRpc({
	id: "79b831174d0c4db462a3bfe509cf7e407e37ca1f6ad76d2b100db38eb1e6fd94",
	name: "adminListEntertainmentEarningsFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => adminListEntertainmentEarningsFn.__executeServer(opts));
var adminListEntertainmentEarningsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListEntertainmentEarningsFn_createServerFn_handler, async ({ context }) => (await import("./entertainment.server-0cH6ga9w.js")).adminListEntertainmentEarnings(context));
var adminSetEntertainmentCreatorStatusFn_createServerFn_handler = createServerRpc({
	id: "e45e22dbe1d93e509f74bc00a985b2a6f80196808e2d6b7725af43618d232690",
	name: "adminSetEntertainmentCreatorStatusFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => adminSetEntertainmentCreatorStatusFn.__executeServer(opts));
var adminSetEntertainmentCreatorStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetEntertainmentCreatorStatusFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).adminSetEntertainmentCreatorStatus(data, context));
var adminCreditEntertainmentEarningsFn_createServerFn_handler = createServerRpc({
	id: "36768e69c5baeb5e67481ee5c7a2a2aede975ce33ba5b6e727debe5eef8bff76",
	name: "adminCreditEntertainmentEarningsFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => adminCreditEntertainmentEarningsFn.__executeServer(opts));
var adminCreditEntertainmentEarningsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminCreditEntertainmentEarningsFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).adminCreditEntertainmentEarnings(data, context));
var adminSaveEntertainmentSettingsFn_createServerFn_handler = createServerRpc({
	id: "3206b7ec27393c4243cd04429841e7410472a236d63edfd9f2d15e384b9b2464",
	name: "adminSaveEntertainmentSettingsFn",
	filename: "src/lib/news/entertainment-function.ts"
}, (opts) => adminSaveEntertainmentSettingsFn.__executeServer(opts));
var adminSaveEntertainmentSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveEntertainmentSettingsFn_createServerFn_handler, async ({ data, context }) => (await import("./entertainment.server-0cH6ga9w.js")).adminSaveEntertainmentSettings(data, context));
//#endregion
export { addEntertainmentCommentFn_createServerFn_handler, adminCreateEntertainmentCompetitionFn_createServerFn_handler, adminCreditEntertainmentEarningsFn_createServerFn_handler, adminListEntertainmentCreatorsFn_createServerFn_handler, adminListEntertainmentEarningsFn_createServerFn_handler, adminListEntertainmentPostsFn_createServerFn_handler, adminModerateEntertainmentPostFn_createServerFn_handler, adminSaveEntertainmentSettingsFn_createServerFn_handler, adminSetEntertainmentCreatorStatusFn_createServerFn_handler, createEntertainmentPostFn_createServerFn_handler, entertainmentSettingsFn_createServerFn_handler, followEntertainmentCreatorFn_createServerFn_handler, getEntertainmentPostFn_createServerFn_handler, listEntertainmentCompetitionsFn_createServerFn_handler, listEntertainmentPostsFn_createServerFn_handler, myEntertainmentDashboardFn_createServerFn_handler, reportEntertainmentFn_createServerFn_handler, saveEntertainmentPostFn_createServerFn_handler, shareEntertainmentPostFn_createServerFn_handler, toggleEntertainmentLikeFn_createServerFn_handler };

//# sourceMappingURL=entertainment-function-Co17kq6y.js.map