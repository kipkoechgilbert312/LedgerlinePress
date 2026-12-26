import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/publisher-finance-function.ts?tss-serverfn-split
var server = () => import("./publisher-finance.server-CqqXZSaW.js");
var unifiedUserDashboardFn_createServerFn_handler = createServerRpc({
	id: "c38dde15d3cbc2cca0c107433430a70e484d06d6612fc6c3b4a28cf78aceb9db",
	name: "unifiedUserDashboardFn",
	filename: "src/lib/news/publisher-finance-function.ts"
}, (opts) => unifiedUserDashboardFn.__executeServer(opts));
var unifiedUserDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(unifiedUserDashboardFn_createServerFn_handler, async ({ context }) => {
	const userId = context.userId;
	if (!userId) throw new Error("Authentication required");
	return (await server()).unifiedUserDashboard(userId);
});
var openSupportTicketFn_createServerFn_handler = createServerRpc({
	id: "48e725b59a9dfd056694f18361013629a7e07a4c6f1d52f70ddba096fc90afc7",
	name: "openSupportTicketFn",
	filename: "src/lib/news/publisher-finance-function.ts"
}, (opts) => openSupportTicketFn.__executeServer(opts));
var openSupportTicketFn = createServerFn({ method: "POST" }).validator((data) => data).handler(openSupportTicketFn_createServerFn_handler, async ({ data }) => (await server()).openSupportTicketFn({ data }));
var executiveCommandCentreFn_createServerFn_handler = createServerRpc({
	id: "688b29a99fff5b16e873185e913ac6b9e1ac1881a7e77d92354eb6ee35fb89e0",
	name: "executiveCommandCentreFn",
	filename: "src/lib/news/publisher-finance-function.ts"
}, (opts) => executiveCommandCentreFn.__executeServer(opts));
var executiveCommandCentreFn = createServerFn({ method: "GET" }).handler(executiveCommandCentreFn_createServerFn_handler, async () => (await server()).executiveCommandCentreFn());
var runPublisherReadinessFn_createServerFn_handler = createServerRpc({
	id: "efd1d07f209685dac261c3f20f05c16661f800046bc7c7de0030e8af809e3ab2",
	name: "runPublisherReadinessFn",
	filename: "src/lib/news/publisher-finance-function.ts"
}, (opts) => runPublisherReadinessFn.__executeServer(opts));
var runPublisherReadinessFn = createServerFn({ method: "POST" }).validator((data) => data).handler(runPublisherReadinessFn_createServerFn_handler, async ({ data }) => (await server()).runPublisherReadinessFn({ data }));
var getPublisherReadinessFn_createServerFn_handler = createServerRpc({
	id: "ec60c6beecda64e10de3c610a5c6f883d5c49abbfa500d8330bbc15e220a3e7e",
	name: "getPublisherReadinessFn",
	filename: "src/lib/news/publisher-finance-function.ts"
}, (opts) => getPublisherReadinessFn.__executeServer(opts));
var getPublisherReadinessFn = createServerFn({ method: "GET" }).handler(getPublisherReadinessFn_createServerFn_handler, async () => (await server()).getPublisherReadinessFn());
var setPartnerApplicationStatusFn_createServerFn_handler = createServerRpc({
	id: "fb00edc2322befbb7e8c5ead4a8f81856aaaf03a371d3dc442c5be5fcf72dc1c",
	name: "setPartnerApplicationStatusFn",
	filename: "src/lib/news/publisher-finance-function.ts"
}, (opts) => setPartnerApplicationStatusFn.__executeServer(opts));
var setPartnerApplicationStatusFn = createServerFn({ method: "POST" }).validator((data) => data).handler(setPartnerApplicationStatusFn_createServerFn_handler, async ({ data }) => (await server()).setPartnerApplicationStatusFn({ data }));
//#endregion
export { executiveCommandCentreFn_createServerFn_handler, getPublisherReadinessFn_createServerFn_handler, openSupportTicketFn_createServerFn_handler, runPublisherReadinessFn_createServerFn_handler, setPartnerApplicationStatusFn_createServerFn_handler, unifiedUserDashboardFn_createServerFn_handler };

//# sourceMappingURL=publisher-finance-function-CGtWOl2Q.js.map